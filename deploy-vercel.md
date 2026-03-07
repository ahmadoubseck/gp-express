# 🚀 Déploiement GP Express sur Vercel

## Prérequis
- Compte Vercel (créé gratuitement)
- Compte Stripe (test ou production)
- Domaine personnalisé (optionnel)

## Étape 1: Installation Vercel CLI
```bash
npm i -g vercel
```

## Étape 2: Connexion Vercel
```bash
vercel login
```

## Étape 3: Configuration des Variables d'Environnement
1. Dans le dashboard Vercel, allez dans Settings → Environment Variables
2. Ajoutez les variables suivantes :

```
NEXT_PUBLIC_BASE_URL=https://votre-domaine.vercel.app
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
JWT_SECRET=votre_secret_jwt_super_secure
```

## Étape 4: Déploiement
```bash
# Déployer sur Vercel
vercel --prod

# Ou utiliser le fichier vercel.json
vercel deploy --prod
```

## Étape 5: Configuration Post-Déploiement
1. **Domaine personnalisé** : Configurez votre domaine dans les settings Vercel
2. **SSL** : Vercel fournit automatiquement un certificat SSL
3. **Analytics** : Configurez Google Analytics si souhaité
4. **Monitoring** : Configurez les alertes et monitoring

## 🎉 Vérification du Déploiement
- ✅ Site accessible sur `https://votre-domaine.vercel.app`
- ✅ Pages responsive sur mobile
- ✅ Formulaires fonctionnels
- ✅ Paiement Stripe testé
- ✅ Notifications push activées

## 🔧 Commandes Utiles
```bash
# Vérifier le statut du déploiement
vercel status

# Voir les logs
vercel logs

# Redéployer avec les dernières modifications
vercel --prod
```

## 📱 Support Vercel
- Documentation : https://vercel.com/docs
- Support : https://vercel.com/help
- Status : https://www.vercel-status.com/
```

## 💡 Notes de Production
- Les données sont stockées en mémoire pour la démo
- En production, utilisez une vraie base de données
- Configurez les webhooks Stripe pour les paiements
- Activez la surveillance et les alertes
```
