# Étape 1: Build de l'image de production
FROM node:18-alpine AS base

# Étape 2: Installation des dépendances
WORKDIR /app
COPY package*.json ./
COPY package-lock.json ./
RUN npm ci --only

# Étape 3: Build de l'application
RUN npm run build:production

# Étape 4: Configuration de l'environnement
COPY .env.production .env.local
RUN npm install -g pm2

# Étape 5: Exposition du port
EXPOSE 3000

# Étape 6: Démarrage de l'application
CMD ["npm", "run", "start:production"]

# Étape 7: Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 http://localhost:3000/api/health

# Étape 8: Labels
LABEL maintainer="GP Express Team"
LABEL version="1.0.0"
LABEL description="Plateforme de transport de colis Sénégal-France"
