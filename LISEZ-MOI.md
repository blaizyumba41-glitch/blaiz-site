# Site Blaiz The Designer

## Ce qu'il y a dedans

- `site/contenu.js` : **le seul fichier à modifier** pour les textes, boutons, affiches, vidéos, services, prix et clients.
- `site/img/` : les affiches. `site/vid/` : les vidéos et leur image d'aperçu.
- `site/index.html`, `style.css`, `app.js` : la structure, le style et les animations. À ne toucher que pour changer le fonctionnement.
- `Dockerfile` et `Caddyfile` : pour faire tourner le site sur le VPS.

## Ajouter une affiche

1. Réduisez l'image à 1000 px de large maximum (par exemple sur https://squoosh.app, format WebP ou JPG).
2. Nommez le fichier sans espace ni accent : `pizza-promo.webp`.
3. Mettez-le dans `site/img/`.
4. Dans `site/contenu.js`, partie AFFICHES, copiez une ligne et changez-la :
   `{ image: "pizza-promo.webp", titre: "Pizza du vendredi", detail: "Promo Chez Mama", dossier: "Restauration" },`
5. Un nouveau nom de dossier crée un nouveau dossier en verre tout seul.

## Ajouter une vidéo

1. Vidéo MP4 (H.264), 720 px de large, 30 Mo maximum.
2. Une image d'aperçu JPG du même nom.
3. Les deux dans `site/vid/`, puis une ligne dans la partie VIDÉOS de `contenu.js`.

## Changer un texte, un bouton ou un prix

Ouvrez `site/contenu.js`, modifiez le texte entre guillemets, enregistrez. Rien d'autre.

## Mettre en ligne sur le VPS (Docker + Caddy)

### Première installation

```bash
# 1. Envoyer le dossier depuis votre ordinateur
scp -r blaiz-site/ utilisateur@IP_DU_VPS:/opt/

# 2. Sur le VPS
cd /opt/blaiz-site
docker build -t blaiz-site .
docker run -d --name blaiz-site --restart unless-stopped \
  -p 127.0.0.1:8081:80 \
  -v /opt/blaiz-site/site:/srv:ro \
  blaiz-site
```

Le `-v ... :/srv:ro` relie le dossier `site/` du VPS au conteneur, en lecture seule :
pour mettre à jour le contenu, il suffit ensuite de remplacer les fichiers, sans reconstruire.

### Brancher le nom de domaine (Caddy principal du VPS)

Dans le Caddyfile principal du VPS (souvent `/etc/caddy/Caddyfile`) :

```
blaiz.optimark.site {
	reverse_proxy 127.0.0.1:8081
}
```

Puis `sudo systemctl reload caddy`. Caddy crée le https tout seul.
Le domaine doit pointer vers l'adresse IP du VPS (enregistrement A chez votre fournisseur de domaine).

### Mettre à jour le site plus tard

```bash
# Depuis votre ordinateur : envoyer seulement ce qui a changé
scp site/contenu.js utilisateur@IP_DU_VPS:/opt/blaiz-site/site/
scp site/img/pizza-promo.webp utilisateur@IP_DU_VPS:/opt/blaiz-site/site/img/
```

C'est en ligne tout de suite (rechargez la page).
Si vous utilisez Git : `cd /opt/blaiz-site && git pull` sur le VPS.
Si vous modifiez le `Dockerfile` ou le `Caddyfile` du conteneur : refaites `docker build` puis `docker rm -f blaiz-site` et le `docker run` ci-dessus.

## Sécurité (déjà en place)

- Site statique : pas de base de données, pas de mot de passe, aucune clé secrète dans le code.
- Tous les textes de `contenu.js` et du formulaire sont affichés comme du texte, jamais exécutés comme du code.
- Les noms de fichiers d'images et de vidéos sont filtrés (lettres, chiffres, tirets, points seulement).
- Le formulaire vérifie le nom et le budget (nombres négatifs ou lettres refusés) et n'envoie rien à un serveur : il prépare un message WhatsApp.
- En-têtes de sécurité dans le `Caddyfile` : CSP stricte (aucun script extérieur), anti-iframe, anti-sniff.
- Conteneur en lecture seule, port ouvert seulement en local (127.0.0.1), https par le Caddy principal.

## Espace client (fichiers à récupérer)

Page client : https://blaiz.optimark.site/fichiers/ (lien « Espace client » en bas du site).
Page de Blaise : https://blaiz.optimark.site/api/admin/ (mot de passe).

- Les fichiers des clients restent **uniquement sur le VPS** (`/opt/blaiz-clients`), jamais dans ce dépôt public.
  Ils sont servis par le coffre (`coffre/`, un petit serveur à côté du site). Installation : `coffre/INSTALLATION.md`.
- Blaise crée un dossier depuis son téléphone : nom du client, durée, fichiers (choisis aussi dans Google Drive).
  Le coffre donne un code de 12 caractères et un message WhatsApp prêt à copier. Le code n'est gardé nulle part.
- Essais de code limités : 5 codes faux en 10 minutes sur un appareil, puis attente de 15 minutes qui double ;
  pause pour tout le site au-delà de 200 codes faux en une heure. Connexion admin limitée de la même façon.
- Fichiers vérifiés par leur vrai type (PDF, PNG, JPG, WEBP, GIF, ZIP, MP4, PSD, AI/EPS), 150 Mo au plus chacun.
- Les dossiers expirés sont supprimés automatiquement.
