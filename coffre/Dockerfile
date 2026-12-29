# Coffre de l'espace client : garde les fichiers des clients sur le VPS (dossier /data)
FROM python:3.12-alpine
RUN adduser -D -u 10001 coffre
WORKDIR /app
COPY serveur.py ./
COPY admin ./admin
USER coffre
EXPOSE 8080
CMD ["python", "-u", "serveur.py"]
