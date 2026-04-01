# Multi-stage build pour le back-end Node.js VitalSync
#
# Pourquoi le multi-stage build ?
# - Sécurité : le stage final ne contient pas les devDependencies (jest, supertest),
#   réduisant la surface d'attaque (moins de packages = moins de vulnérabilités).
# - Taille d'image : l'image alpine est ~5x plus légère qu'une image node standard,
#   ce qui accélère les pulls/push dans le registry et réduit les coûts de stockage.
# - Séparation des responsabilités : les outils de build/test restent dans le stage
#   de build et ne polluent jamais l'image de production.

# ───────────────────────────────────────────
# Stage 1 : build & tests
# ───────────────────────────────────────────
FROM node:20-alpine AS builder

# On choisit node:20-alpine plutôt que node:20 car alpine est minimal (~50 Mo vs ~350 Mo),
# ce qui réduit la taille finale et la surface d'attaque.
WORKDIR /app

# Copier uniquement les fichiers de dépendances en premier pour profiter du cache Docker.
# Si package.json ne change pas, cette couche est réutilisée.
COPY package*.json ./
RUN npm ci

# Copier le reste des sources et exécuter les tests
COPY . .
RUN npm test

# ───────────────────────────────────────────
# Stage 2 : image de production légère
# ───────────────────────────────────────────
FROM node:20-alpine AS production

WORKDIR /app

# Installer uniquement les dépendances de production (sans devDependencies)
COPY package*.json ./
RUN npm ci --omit=dev

# Copier uniquement le code source (pas les tests)
COPY server.js ./

# Exposer le port de l'API
EXPOSE 3000

# Lancer le serveur en tant qu'utilisateur non-root pour limiter les privilèges
USER node

CMD ["node", "server.js"]
