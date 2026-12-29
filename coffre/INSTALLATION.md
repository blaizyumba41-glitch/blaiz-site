# Installer le coffre de l'espace client (pour Othniel)

Le coffre est un petit serveur, à côté du site, qui garde les fichiers des clients
**uniquement sur le VPS**, dans `/opt/blaiz-clients`. Rien ne passe par GitHub.
Il vérifie le code du client et limite les essais (par appareil et pour tout le site).

Temps : 10 minutes environ. Tout se fait une seule fois.

## 1. Récupérer le code du coffre

```bash
cd /opt/blaiz-site && git pull
```

## 2. Créer le dossier des fichiers clients

```bash
sudo mkdir -p /opt/blaiz-clients
sudo chown 10001:10001 /opt/blaiz-clients
sudo chmod 700 /opt/blaiz-clients
```

## 3. Construire et lancer le coffre

```bash
docker build -t blaiz-coffre /opt/blaiz-site/coffre
docker run -d --name blaiz-coffre --restart unless-stopped \
  -p 127.0.0.1:8082:8080 \
  -v /opt/blaiz-clients:/data \
  --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges \
  blaiz-coffre
```

Vérification : `curl -s http://127.0.0.1:8082/api/sante` doit répondre `{"ok": true}`.

## 4. Brancher le coffre dans le Caddy principal du VPS

Dans le Caddyfile principal (celui qui fait le https), le bloc `blaiz.optimark.site`
envoie aujourd'hui tout vers `127.0.0.1:8081`. Il doit devenir :

```
blaiz.optimark.site {
	handle /api/* {
		request_body {
			max_size 160MB
		}
		reverse_proxy 127.0.0.1:8082
	}
	handle {
		reverse_proxy 127.0.0.1:8081
	}
}
```

Puis recharger Caddy (par exemple `sudo systemctl reload caddy`, ou la commande
habituelle si Caddy tourne autrement).

Vérification : https://blaiz.optimark.site/api/sante doit répondre `{"ok": true}`.

## 5. Donner à Blaise son code d'installation

```bash
docker logs blaiz-coffre 2>&1 | grep Installation
```

La ligne contient un code de 10 caractères, valable 3 jours et utilisable une seule fois.
Envoie-le à Blaise en privé. Il ouvre https://blaiz.optimark.site/api/admin/ sur son
téléphone, tape ce code et choisit **lui-même** son mot de passe : tu n'as pas besoin
de le connaître.

Si le code a expiré : `docker restart blaiz-coffre`, puis refaire l'étape 5.

## Plus tard

- Mise à jour du coffre :
  ```bash
  cd /opt/blaiz-site && git pull
  docker build -t blaiz-coffre coffre
  docker rm -f blaiz-coffre
  # puis relancer la commande « docker run » de l'étape 3
  ```
- Mot de passe oublié : `sudo rm /opt/blaiz-clients/.admin && docker restart blaiz-coffre`,
  puis refaire l'étape 5 (les dossiers clients ne sont pas touchés).
- Les dossiers expirés sont supprimés tout seuls (vérification toutes les heures).
- Sauvegarde : tout est dans `/opt/blaiz-clients` (le fichier `.secret` est nécessaire
  pour que les codes déjà envoyés continuent de marcher).
