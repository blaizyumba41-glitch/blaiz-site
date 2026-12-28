# Site vitrine Blaiz The Designer : fichiers statiques servis par Caddy
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY site/ /srv/
EXPOSE 80
