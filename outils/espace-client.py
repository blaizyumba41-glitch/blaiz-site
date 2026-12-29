#!/usr/bin/env python3
"""Espace client de blaiz.optimark.site : ajoute ou retire le dossier d'un client.

Les fichiers sont chiffrés (AES-256-GCM) avec une clé tirée du code du client
(PBKDF2-SHA256, 600 000 tours). Le dépôt GitHub étant public, seuls les fichiers
chiffrés y entrent : sans le code, personne ne peut les lire.
Le code n'est écrit nulle part : il est affiché une seule fois, à envoyer au client.

  python3 outils/espace-client.py ajouter --client "Hôtel Mota" --jours 30 flyer.pdf logo.zip
  python3 outils/espace-client.py retirer --code 7KQ2-M9XA-3FHD
  python3 outils/espace-client.py nettoyer          (retire les dossiers dont la date est passée)
  python3 outils/espace-client.py liste             (identifiants et dates de fin)

Doit rester identique à site/fichiers/fichiers.js (sel, tours, découpage de la clé).
"""
import argparse, datetime as dt, hashlib, json, mimetypes, os, secrets, shutil, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site", "c")
SITE = "https://blaiz.optimark.site/fichiers/"
ALPHA = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"
SEL, TOURS = b"blaiz-espace-client-v1", 600000
LIMITE = 45 * 1024 * 1024  # GitHub refuse les fichiers de plus de 100 Mo ; on garde de la marge


def propre(code):
    code = code.upper().replace("O", "0").replace("I", "1").replace("L", "1")
    return "".join(c for c in code if c in ALPHA)[:12]


def joli(code):
    return "-".join(code[i:i + 4] for i in range(0, 12, 4))


def deriver(code):
    bits = hashlib.pbkdf2_hmac("sha256", code.encode(), SEL, TOURS, 64)
    return bits[:16].hex(), bits[32:64]


def boite(cle, donnees):
    iv = secrets.token_bytes(12)
    return iv + AESGCM(cle).encrypt(iv, donnees, None)


def ajouter(a):
    fichiers = [os.path.abspath(f) for f in a.fichiers]
    for f in fichiers:
        if not os.path.isfile(f):
            sys.exit(f"Fichier introuvable : {f}")
        if os.path.getsize(f) > LIMITE:
            sys.exit(f"Trop lourd pour le site (plus de 45 Mo) : {os.path.basename(f)}")
    fin = a.jusqu_au or (dt.date.today() + dt.timedelta(days=a.jours)).isoformat()
    dt.date.fromisoformat(fin)
    code = "".join(secrets.choice(ALPHA) for _ in range(12))
    ident, cle = deriver(code)
    dossier = os.path.join(RACINE, ident)
    os.makedirs(dossier)
    liste = []
    for i, f in enumerate(fichiers, 1):
        with open(f, "rb") as h:
            data = h.read()
        with open(os.path.join(dossier, str(i)), "wb") as h:
            h.write(boite(cle, data))
        nom = os.path.basename(f)
        liste.append({"n": nom, "t": mimetypes.guess_type(nom)[0] or "application/octet-stream", "s": len(data), "f": str(i)})
    manifeste = {"client": a.client, "expire": fin, "files": liste}
    with open(os.path.join(dossier, "m"), "wb") as h:
        h.write(boite(cle, json.dumps(manifeste, ensure_ascii=False).encode()))
    with open(os.path.join(dossier, "fin"), "w") as h:
        h.write(fin + "\n")
    print(f"Client : {a.client}\nFichiers : {len(liste)}\nDisponible jusqu'au : {fin}\nIdentifiant du dossier : {ident}")
    print(f"Code (à envoyer au client, il n'est gardé nulle part) : {joli(code)}")
    print(f"Lien direct : {SITE}#{joli(code)}")


def retirer(a):
    ident = a.id or deriver(propre(a.code))[0]
    dossier = os.path.join(RACINE, ident)
    if not os.path.isdir(dossier):
        sys.exit("Aucun dossier pour ce code.")
    shutil.rmtree(dossier)
    print(f"Dossier {ident} retiré.")


def dossiers():
    if not os.path.isdir(RACINE):
        return []
    out = []
    for d in sorted(os.listdir(RACINE)):
        p = os.path.join(RACINE, d, "fin")
        if os.path.isfile(p):
            out.append((d, open(p).read().strip()))
    return out


def nettoyer(a):
    jour = dt.date.today().isoformat()
    n = 0
    for ident, fin in dossiers():
        if fin < jour:
            shutil.rmtree(os.path.join(RACINE, ident)); n += 1
            print(f"Retiré : {ident} (fin {fin})")
    print(f"{n} dossier(s) retiré(s).")


def liste(a):
    for ident, fin in dossiers():
        print(ident, fin)


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
s = p.add_subparsers(dest="cmd", required=True)
x = s.add_parser("ajouter"); x.add_argument("--client", required=True); x.add_argument("--jours", type=int, default=30)
x.add_argument("--jusqu-au", dest="jusqu_au"); x.add_argument("fichiers", nargs="+"); x.set_defaults(f=ajouter)
x = s.add_parser("retirer"); g = x.add_mutually_exclusive_group(required=True); g.add_argument("--code"); g.add_argument("--id"); x.set_defaults(f=retirer)
s.add_parser("nettoyer").set_defaults(f=nettoyer)
s.add_parser("liste").set_defaults(f=liste)
a = p.parse_args(); a.f(a)
