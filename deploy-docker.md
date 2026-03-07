# 🐳 Déploiement GP Express avec Docker

## Prérequisis
- Docker et Docker Compose installés
- Domaine et SSL configurés
- Base de données (optionnel)

## Étape 1: Build de l'image
```bash
# Build de l'image Docker
docker build -t gp-express:latest .
```

## Étape 2: Configuration des Variables d'Environnement
```bash
# Copier le fichier d'environnement
cp .env.production .env.local

# Remplacer les valeurs de test par les valeurs de production
# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
# STRIPE_SECRET_KEY=sk_live_xxx
# JWT_SECRET=votre_secret_jwt_super_secure
```

## Étape 3: Lancement avec Docker Compose
```bash
# Démarrer en arrière-plan
docker-compose up -d

# Démarrer en premier plan
docker-compose up
```

## Étape 4: Configuration du Reverse Proxy (Nginx)
Créez un fichier `nginx.conf` :
```nginx
server {
    listen 80;
    server_name votre-domaine.com;
    
    location / {
        proxy_pass http://gp-express:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /api/ {
        proxy_pass http://gp-express:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Étape 5: Déploiement
```bash
# Déployer sur votre serveur
docker-compose up -d --build

# Vérifier les logs
docker-compose logs -f gp-express
```

## Étape 6: HTTPS avec Let's Encrypt
```bash
# Installer Certbot
sudo apt install certbot python3-certbot nginx

# Obtenir un certificat SSL
sudo certbot --nginx -d votre-domaine.com

# Configurer le renouvellement automatique
sudo certbot renew --dry-run --nginx
```

## 🎉 Vérification du Déploiement
- ✅ Site accessible sur `https://votre-domaine.com`
- ✅ HTTPS fonctionnel
- ✅ API endpoints accessibles
- ✅ Monitoring avec health checks
- ✅ Logs centralisés

## 🔧 Commandes Docker Utiles
```bash
# Vérifier le statut des conteneurs
docker-compose ps

# Voir les logs en temps réel
docker-compose logs -f gp-express

# Redémarrer les services
docker-compose restart

# Mettre à jour l'application
docker-compose up --build
```

## 📱 Support Docker
- Documentation : https://docs.docker.com/
- Docker Compose : https://docs.docker.com/compose/
- Health Checks : https://docs.docker.com/engine/engine/healthcheck/
```

## 💡 Notes de Production
- Images optimisées pour la production
- Health checks automatiques
- Logs centralisés
- Scalabilité horizontale facile
- Séparation des services (app + nginx)
```
