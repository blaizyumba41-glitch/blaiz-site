#!/usr/bin/env python3
"""Coffre de l'espace client de blaiz.optimark.site.

Petit serveur sans dépendance (bibliothèque standard Python) qui garde les fichiers
des clients sur le VPS, dans /data (dossier /opt/blaiz-clients du VPS), jamais dans
le dépôt GitHub.

Côté client  : POST /api/ouvrir {code}          -> liste des fichiers + jeton de 15 min
               GET  /api/telecharger?j=…&f=…     -> le fichier
Côté Blaise  : /api/admin/ (page protégée par mot de passe) pour créer un dossier,
               envoyer les fichiers, voir et retirer les dossiers.

Sécurité (voir aussi LISEZ-MOI.md) :
- le code du client n'est jamais gardé : le dossier porte un HMAC du code ;
- essais de code limités par appareil (adresse IP) et pour tout le site ;
- connexion admin limitée par appareil et pour le compte ;
- fichiers vérifiés par leur vrai type (signature), taille limitée ;
- les dossiers expirés sont supprimés automatiquement.
"""
import base64, hashlib, hmac, json, os, re, secrets, shutil, sys, threading, time, datetime as dt
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

DATA = os.environ.get("COFFRE_DATA", "/data")
PORT = int(os.environ.get("COFFRE_PORT", "8080"))
MAX_FICHIER = int(os.environ.get("COFFRE_MAX_MO", "150")) * 1024 * 1024
MAX_FICHIERS = 30
ICI = os.path.dirname(os.path.abspath(__file__))
ALPHA = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"
ORIGINE = os.environ.get("COFFRE_ORIGINE", "https://blaiz.optimark.site")
verrou = threading.Lock()

# ---------- secrets du serveur (créés au premier démarrage, gardés dans /data) ----------
os.makedirs(os.path.join(DATA, "dossiers"), exist_ok=True)

def lire_ou_creer(nom, fabrique):
    p = os.path.join(DATA, nom)
    if not os.path.exists(p):
        with open(p, "w") as h:
            h.write(fabrique())
        os.chmod(p, 0o600)
    return open(p).read().strip()

SECRET = bytes.fromhex(lire_ou_creer(".secret", lambda: secrets.token_hex(32)))
ADMIN = os.path.join(DATA, ".admin")

def code_installation():
    """Code à usage unique, affiché dans les journaux, pour que Blaise choisisse son mot de passe."""
    if os.path.exists(ADMIN):
        return None
    p = os.path.join(DATA, ".installation")
    if not os.path.exists(p):
        c = "".join(secrets.choice(ALPHA) for _ in range(10))
        with open(p, "w") as h:
            h.write(json.dumps({"c": c, "fin": time.time() + 86400 * 3}))
        os.chmod(p, 0o600)
    return json.load(open(p))

# ---------- outils ----------
def propre(code):
    code = str(code).upper().replace("O", "0").replace("I", "1").replace("L", "1")
    return "".join(c for c in code if c in ALPHA)[:12]

def ident(code):
    return hmac.new(SECRET, b"dossier:" + code.encode(), hashlib.sha256).hexdigest()[:32]

def signe(texte):
    s = hmac.new(SECRET, texte.encode(), hashlib.sha256).digest()[:18]
    return base64.urlsafe_b64encode(texte.encode()).decode().rstrip("=") + "." + base64.urlsafe_b64encode(s).decode()

def verifie(jeton):
    try:
        a, b = jeton.split(".")
        texte = base64.urlsafe_b64decode(a + "=" * (-len(a) % 4)).decode()
        if hmac.compare_digest(signe(texte), jeton):
            return texte
    except Exception:
        pass
    return None

def hache_mdp(mdp, sel=None):
    sel = sel or secrets.token_bytes(16)
    return "pbkdf2$600000$" + sel.hex() + "$" + hashlib.pbkdf2_hmac("sha256", mdp.encode(), sel, 600000).hex()

def mdp_ok(mdp, stocke):
    try:
        _, n, sel, h = stocke.split("$")
        return hmac.compare_digest(hashlib.pbkdf2_hmac("sha256", mdp.encode(), bytes.fromhex(sel), int(n)).hex(), h)
    except Exception:
        return False

def aujourdhui():
    return dt.date.today().isoformat()

def dossier(i):
    if not re.fullmatch(r"[0-9a-f]{32}", i or ""):
        return None
    return os.path.join(DATA, "dossiers", i)

def manifeste(i):
    d = dossier(i)
    try:
        return json.load(open(os.path.join(d, "m.json")))
    except Exception:
        return None

def ecrit_manifeste(i, m):
    p = os.path.join(dossier(i), "m.json")
    with open(p + ".tmp", "w") as h:
        json.dump(m, h, ensure_ascii=False)
    os.replace(p + ".tmp", p)

# ---------- vrai type des fichiers (signature au début du fichier) ----------
TYPES = [
    (b"%PDF-", "application/pdf"),
    (b"\x89PNG\r\n\x1a\n", "image/png"),
    (b"\xff\xd8\xff", "image/jpeg"),
    (b"GIF87a", "image/gif"), (b"GIF89a", "image/gif"),
    (b"PK\x03\x04", "application/zip"),
    (b"8BPS", "image/vnd.adobe.photoshop"),
    (b"%!PS", "application/postscript"),
    (b"\xc5\xd0\xd3\xc6", "application/postscript"),
]
def vrai_type(tete):
    for sig, t in TYPES:
        if tete.startswith(sig):
            return t
    if tete[:4] == b"RIFF" and tete[8:12] == b"WEBP":
        return "image/webp"
    if tete[4:8] == b"ftyp":
        return "video/mp4"
    return None

def nom_sur(nom):
    nom = os.path.basename(str(nom)).strip().replace("\x00", "")
    nom = re.sub(r"[\x00-\x1f\x7f/\\:*?\"<>|]", "_", nom)[:120]
    return nom or "fichier"

# ---------- limites d'essais ----------
class Limites:
    """Échecs comptés par clé ; au-delà de `seuil` en `fenetre` secondes, attente qui double."""
    def __init__(self, seuil, fenetre, attente):
        self.seuil, self.fenetre, self.attente, self.e = seuil, fenetre, attente, {}
    def bloque(self, cle):
        with verrou:
            r = self.e.get(cle)
            if r and r.get("jusqu", 0) > time.time():
                return int(r["jusqu"] - time.time()) + 1
        return 0
    def echec(self, cle):
        with verrou:
            r = self.e.get(cle) or {"n": 0, "debut": time.time(), "fois": 0}
            if time.time() - r["debut"] > self.fenetre:
                r = {"n": 0, "debut": time.time(), "fois": r.get("fois", 0)}
            r["n"] += 1
            if r["n"] >= self.seuil:
                r["fois"] = r.get("fois", 0) + 1
                r["jusqu"] = time.time() + min(self.attente * 2 ** (r["fois"] - 1), 86400)
                r["n"], r["debut"] = 0, time.time()
            self.e[cle] = r
            if len(self.e) > 50000:
                self.e.clear()
    def reussite(self, cle):
        with verrou:
            self.e.pop(cle, None)

CODE_IP = Limites(5, 600, 900)          # 5 codes faux en 10 min par appareil -> 15 min, puis plus
CODE_SITE = Limites(200, 3600, 600)      # 200 codes faux en 1 h sur tout le site -> pause de 10 min
ADMIN_IP = Limites(5, 900, 1800)         # 5 mots de passe faux par appareil -> 30 min, puis plus
ADMIN_COMPTE = Limites(15, 3600, 3600)   # 15 mots de passe faux en tout -> 1 h, puis plus
sessions = {}

# ---------- ménage des dossiers expirés ----------
def menage():
    while True:
        try:
            racine = os.path.join(DATA, "dossiers")
            for i in os.listdir(racine):
                m = manifeste(i)
                vieux_brouillon = m and m.get("etat") == "brouillon" and time.time() - m.get("cree", 0) > 86400
                if m is None or m.get("expire", "9999") < aujourdhui() or vieux_brouillon:
                    shutil.rmtree(os.path.join(racine, i), ignore_errors=True)
        except Exception as e:
            print("ménage :", e, flush=True)
        time.sleep(3600)

# ---------- serveur ----------
class H(BaseHTTPRequestHandler):
    server_version = "coffre"
    sys_version = ""

    def log_message(self, f, *a):
        pass  # pas de journal des adresses ni des codes

    def ip(self):
        xff = self.headers.get("X-Forwarded-For", "")
        return (xff.split(",")[-1].strip() if xff else self.client_address[0])[:64]

    def entetes(self, code, type_="application/json; charset=utf-8", longueur=None, extra=None):
        self.send_response(code)
        self.send_header("Content-Type", type_)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        if longueur is not None:
            self.send_header("Content-Length", str(longueur))
        self.end_headers()

    def json(self, code, obj, extra=None):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.entetes(code, longueur=len(b), extra=extra)
        self.wfile.write(b)

    def corps_json(self, maxi=4096):
        n = int(self.headers.get("Content-Length") or 0)
        if n <= 0 or n > maxi or "application/json" not in self.headers.get("Content-Type", ""):
            return None
        try:
            return json.loads(self.rfile.read(n))
        except Exception:
            return None

    def meme_origine(self):
        o = self.headers.get("Origin")
        return o is None or o == ORIGINE

    # ----- session admin -----
    def session(self):
        c = self.headers.get("Cookie", "")
        m = re.search(r"(?:^|;\s*)coffre=([A-Za-z0-9_-]{30,60})", c)
        if not m:
            return False
        with verrou:
            fin = sessions.get(m.group(1), 0)
        return fin > time.time()

    # ----- routes -----
    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/api/sante":
            return self.json(200, {"ok": True})
        if u.path == "/api/telecharger":
            return self.telecharger(parse_qs(u.query))
        if u.path in ("/api/admin", "/api/admin/"):
            return self.statique("admin.html", "text/html; charset=utf-8")
        if u.path == "/api/admin/admin.js":
            return self.statique("admin.js", "text/javascript; charset=utf-8")
        if u.path == "/api/admin/admin.css":
            return self.statique("admin.css", "text/css; charset=utf-8")
        if u.path == "/api/admin/etat":
            return self.json(200, {"connecte": self.session(), "installe": os.path.exists(ADMIN)})
        if u.path == "/api/admin/dossiers":
            if not self.session():
                return self.json(401, {"erreur": "connexion"})
            return self.liste()
        self.json(404, {"erreur": "introuvable"})

    def do_POST(self):
        u = urlparse(self.path)
        if not self.meme_origine():
            return self.json(403, {"erreur": "origine"})
        if u.path == "/api/ouvrir":
            return self.ouvrir()
        if u.path == "/api/admin/installation":
            return self.installation()
        if u.path == "/api/admin/connexion":
            return self.connexion()
        if u.path == "/api/admin/deconnexion":
            return self.deconnexion()
        if not self.session():
            return self.json(401, {"erreur": "connexion"})
        if u.path == "/api/admin/dossiers":
            return self.creer()
        m = re.fullmatch(r"/api/admin/dossiers/([0-9a-f]{32})/terminer", u.path)
        if m:
            return self.terminer(m.group(1))
        self.json(404, {"erreur": "introuvable"})

    def do_PUT(self):
        try:  # un nom envoyé sans encodage arrive en latin-1 : on le relit en UTF-8
            self.path = self.path.encode("latin-1").decode("utf-8")
        except (UnicodeEncodeError, UnicodeDecodeError):
            pass
        u = urlparse(self.path)
        if not self.meme_origine():
            return self.json(403, {"erreur": "origine"})
        if not self.session():
            return self.json(401, {"erreur": "connexion"})
        m = re.fullmatch(r"/api/admin/dossiers/([0-9a-f]{32})/fichiers", u.path)
        if m:
            return self.envoi(m.group(1), parse_qs(u.query))
        self.json(404, {"erreur": "introuvable"})

    def do_DELETE(self):
        u = urlparse(self.path)
        if not self.meme_origine():
            return self.json(403, {"erreur": "origine"})
        if not self.session():
            return self.json(401, {"erreur": "connexion"})
        m = re.fullmatch(r"/api/admin/dossiers/([0-9a-f]{32})", u.path)
        if m and dossier(m.group(1)) and os.path.isdir(dossier(m.group(1))):
            shutil.rmtree(dossier(m.group(1)), ignore_errors=True)
            return self.json(200, {"ok": True})
        self.json(404, {"erreur": "introuvable"})

    def statique(self, nom, type_):
        b = open(os.path.join(ICI, "admin", nom), "rb").read()
        self.entetes(200, type_, len(b))
        self.wfile.write(b)

    # ----- client -----
    def ouvrir(self):
        ip = self.ip()
        attente = CODE_IP.bloque(ip) or CODE_SITE.bloque("site")
        if attente:
            return self.json(429, {"erreur": "attente", "secondes": attente})
        d = self.corps_json()
        code = propre((d or {}).get("code", ""))
        m = manifeste(ident(code)) if len(code) == 12 else None
        if not m or m.get("etat") != "pret":
            CODE_IP.echec(ip); CODE_SITE.echec("site")
            time.sleep(0.4)
            return self.json(404, {"erreur": "code"})
        CODE_IP.reussite(ip)
        if m.get("expire", "") < aujourdhui():
            return self.json(410, {"erreur": "expire", "expire": m["expire"], "client": m.get("client", "")})
        jeton = signe(ident(code) + "|" + str(int(time.time()) + 900))
        fichiers = [{"n": f["n"], "s": f["s"], "f": f["f"]} for f in m.get("fichiers", [])]
        self.json(200, {"client": m.get("client", ""), "expire": m.get("expire"), "fichiers": fichiers, "jeton": jeton})

    def telecharger(self, q):
        texte = verifie((q.get("j") or [""])[0])
        f = (q.get("f") or [""])[0]
        if not texte or not re.fullmatch(r"\d{1,3}", f):
            return self.json(403, {"erreur": "jeton"})
        i, fin = texte.split("|")
        if int(fin) < time.time():
            return self.json(403, {"erreur": "jeton"})
        m = manifeste(i)
        fi = next((x for x in (m or {}).get("fichiers", []) if x["f"] == f), None)
        if not m or m.get("etat") != "pret" or m.get("expire", "") < aujourdhui() or not fi:
            return self.json(404, {"erreur": "introuvable"})
        p = os.path.join(dossier(i), f)
        taille = os.path.getsize(p)
        nom = fi["n"]
        ascii_ = re.sub(r"[^A-Za-z0-9._-]", "_", nom)
        from urllib.parse import quote
        self.entetes(200, fi["t"], taille, {"Content-Disposition": f"attachment; filename=\"{ascii_}\"; filename*=UTF-8''{quote(nom)}"})
        with open(p, "rb") as h:
            shutil.copyfileobj(h, self.wfile, 1024 * 256)

    # ----- admin -----
    def installation(self):
        ip = self.ip()
        if ADMIN_IP.bloque(ip):
            return self.json(429, {"erreur": "attente", "secondes": ADMIN_IP.bloque(ip)})
        info = code_installation()
        d = self.corps_json() or {}
        if not info or info["fin"] < time.time():
            return self.json(410, {"erreur": "installation"})
        if not hmac.compare_digest(str(d.get("code", "")).upper().strip(), info["c"]):
            ADMIN_IP.echec(ip)
            return self.json(403, {"erreur": "code"})
        mdp = str(d.get("motdepasse", ""))
        if len(mdp) < 10:
            return self.json(400, {"erreur": "court"})
        with open(ADMIN, "w") as h:
            h.write(hache_mdp(mdp))
        os.chmod(ADMIN, 0o600)
        os.remove(os.path.join(DATA, ".installation"))
        self.nouvelle_session()

    def nouvelle_session(self):
        t = secrets.token_urlsafe(32)
        with verrou:
            for k in [k for k, v in sessions.items() if v < time.time()]:
                sessions.pop(k, None)
            sessions[t] = time.time() + 12 * 3600
        self.json(200, {"ok": True}, {"Set-Cookie": f"coffre={t}; Path=/api/; Max-Age=43200; HttpOnly; Secure; SameSite=Strict"})

    def connexion(self):
        ip = self.ip()
        attente = ADMIN_IP.bloque(ip) or ADMIN_COMPTE.bloque("admin")
        if attente:
            return self.json(429, {"erreur": "attente", "secondes": attente})
        d = self.corps_json() or {}
        if not os.path.exists(ADMIN) or not mdp_ok(str(d.get("motdepasse", "")), open(ADMIN).read().strip()):
            ADMIN_IP.echec(ip); ADMIN_COMPTE.echec("admin")
            time.sleep(0.6)
            return self.json(403, {"erreur": "motdepasse"})
        ADMIN_IP.reussite(ip)
        self.nouvelle_session()

    def deconnexion(self):
        c = re.search(r"coffre=([A-Za-z0-9_-]+)", self.headers.get("Cookie", ""))
        if c:
            with verrou:
                sessions.pop(c.group(1), None)
        self.json(200, {"ok": True}, {"Set-Cookie": "coffre=; Path=/api/; Max-Age=0; HttpOnly; Secure; SameSite=Strict"})

    def liste(self):
        out = []
        for i in os.listdir(os.path.join(DATA, "dossiers")):
            m = manifeste(i)
            if m:
                out.append({"id": i, "client": m.get("client", ""), "expire": m.get("expire"), "etat": m.get("etat"),
                            "nb": len(m.get("fichiers", [])), "taille": sum(f["s"] for f in m.get("fichiers", []))})
        out.sort(key=lambda x: x["expire"] or "")
        self.json(200, {"dossiers": out})

    def creer(self):
        d = self.corps_json() or {}
        client = re.sub(r"[\x00-\x1f\x7f]", "", str(d.get("client", ""))).strip()[:80]
        try:
            jours = int(d.get("jours", 30))
        except Exception:
            jours = 0
        if not client:
            return self.json(400, {"erreur": "client"})
        if not 1 <= jours <= 365:
            return self.json(400, {"erreur": "jours"})
        code = "".join(secrets.choice(ALPHA) for _ in range(12))
        i = ident(code)
        os.makedirs(dossier(i))
        ecrit_manifeste(i, {"client": client, "expire": (dt.date.today() + dt.timedelta(days=jours)).isoformat(),
                            "etat": "brouillon", "cree": time.time(), "fichiers": []})
        self.json(200, {"id": i, "code": "-".join(code[k:k + 4] for k in range(0, 12, 4))})

    def envoi(self, i, q):
        m = manifeste(i)
        if not m or m.get("etat") != "brouillon":
            return self.json(404, {"erreur": "dossier"})
        if len(m["fichiers"]) >= MAX_FICHIERS:
            return self.json(400, {"erreur": "nombre"})
        n = int(self.headers.get("Content-Length") or 0)
        if n <= 0:
            return self.json(400, {"erreur": "vide"})
        if n > MAX_FICHIER:
            return self.json(413, {"erreur": "taille", "max_mo": MAX_FICHIER // 1048576})
        nom = nom_sur((q.get("nom") or ["fichier"])[0])
        f = str(len(m["fichiers"]) + 1)
        p = os.path.join(dossier(i), f)
        reste, tete = n, b""
        with open(p, "wb") as h:
            while reste > 0:
                bloc = self.rfile.read(min(reste, 1024 * 256))
                if not bloc:
                    break
                if len(tete) < 16:
                    tete += bloc[:16 - len(tete)]
                h.write(bloc); reste -= len(bloc)
        t = vrai_type(tete)
        if reste > 0 or not t:
            os.remove(p)
            return self.json(415 if not t else 400, {"erreur": "type" if not t else "coupe"})
        with verrou:
            m = manifeste(i)
            m["fichiers"].append({"n": nom, "t": t, "s": n, "f": f})
            ecrit_manifeste(i, m)
        self.json(200, {"ok": True})

    def terminer(self, i):
        with verrou:
            m = manifeste(i)
            if not m or not m.get("fichiers"):
                return self.json(400, {"erreur": "vide"})
            m["etat"] = "pret"
            ecrit_manifeste(i, m)
        self.json(200, {"ok": True})


if __name__ == "__main__":
    info = code_installation()
    if info:
        print(f"Installation : code pour choisir le mot de passe admin (valable 3 jours) : {info['c']}", flush=True)
    threading.Thread(target=menage, daemon=True).start()
    srv = ThreadingHTTPServer(("0.0.0.0", PORT), H)
    srv.daemon_threads = True
    print(f"Coffre prêt sur le port {PORT}", flush=True)
    srv.serve_forever()
