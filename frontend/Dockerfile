# Dockerfile front-end VitalSync
# Sert les fichiers statiques via Nginx avec proxy vers le back-end

# On utilise nginx:alpine car l'image officielle Nginx est stable, maintenue
# et la variante alpine est très légère (~25 Mo). Aucun runtime Node.js n'est
# nécessaire ici puisque le frontend est du HTML statique.
FROM nginx:alpine

# Copier la configuration Nginx personnalisée qui gère le proxy /api/ → backend
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copier les fichiers statiques dans le répertoire servi par Nginx
COPY index.html /usr/share/nginx/html/index.html

# Nginx écoute sur le port 80 par défaut
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
