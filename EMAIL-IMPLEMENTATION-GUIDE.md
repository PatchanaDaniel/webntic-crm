# Guide d'Envoi d'Emails - Webntic CRM

## ✅ TOUT EST PRÊT ! 

L'application dispose d'un **système d'envoi d'emails complet et fonctionnel** avec backend avancé :

✅ Backend API Node.js/Express avec fonctionnalités avancées (dans `/backend-example`)  
✅ Service SMTP avec Nodemailer et retry automatique  
✅ Système de queue et rate limiting  
✅ Envoi bulk (jusqu'à 100 emails)  
✅ Validation de configuration SMTP avant envoi  
✅ Génère des emails HTML professionnels et responsive  
✅ Historique complet des envois (stocké en mémoire)  
✅ Statistiques en temps réel  
✅ Gestion d'erreurs robuste avec messages clairs  
✅ Test de connexion SMTP intégré  

## 🚀 Activation en 3 Étapes

### 1. Démarrer le Backend

```bash
cd backend-example
npm install
npm start
```

Le serveur démarre sur `http://localhost:3001`

**Console :**
```
🚀 Serveur backend démarré sur le port 3001
📧 Endpoints disponibles:
   POST http://localhost:3001/api/send-email
   POST http://localhost:3001/api/send-bulk-email
   POST http://localhost:3001/api/test-smtp
   GET  http://localhost:3001/api/email-history
   GET  http://localhost:3001/api/email-stats
   GET  http://localhost:3001/api/health
💚 Serveur prêt à envoyer des emails!
```

### 2. Configurer SMTP dans l'Application

Dans l'interface web : **Réglages → SMTP & Rappels**

- Activez le service SMTP
- Entrez vos identifiants SMTP (Gmail, Outlook, SendGrid, etc.)
- Configurez l'email expéditeur
- **Nouveau** : Testez la connexion avec le bouton "Tester la connexion"

### 3. Envoyez des Emails !

C'est tout ! L'application envoie maintenant de **vrais emails** via votre serveur SMTP.

**Nouveauté** : Consultez les statistiques backend en temps réel dans **Stats Backend** !

## 📝 Configuration SMTP Populaires

### Gmail
```
Host: smtp.gmail.com
Port: 587
Secure: NON (STARTTLS)
Username: votre-email@gmail.com
Password: Mot de passe d'application
```
⚠️ **Important** : Activez l'authentification à 2 facteurs et créez un [mot de passe d'application](https://support.google.com/accounts/answer/185833)

### Outlook / Office 365
```
Host: smtp.office365.com
Port: 587
Secure: NON
Username: votre-email@outlook.com
Password: Votre mot de passe
```

### Mailgun (5000 emails/mois gratuits)
```
Host: smtp.mailgun.org
Port: 587
Secure: NON
Username: Votre username Mailgun
Password: Votre password Mailgun
```

### SendGrid (100 emails/jour gratuits)
```
Host: smtp.sendgrid.net
Port: 587
Secure: NON
Username: apikey
Password: Votre clé API SendGrid
```

## 🆕 Nouvelles Fonctionnalités Backend

### 1. Retry Automatique

Le backend réessaie automatiquement en cas d'échec :
- **3 tentatives** pour envoi simple
- **2 tentatives** pour envoi bulk
- **Backoff exponentiel** : délais croissants entre tentatives (1s, 2s, 5s max)

### 2. Rate Limiting

Protection contre l'envoi excessif :
- **Limite** : 50 emails par minute par compte SMTP
- **Réponse** : HTTP 429 si dépassé
- Nettoyage automatique toutes les minutes

### 3. Envoi Bulk

Envoyez jusqu'à 100 emails en une seule requête :
- Délai de 100ms entre chaque email
- Retry individuel par email
- Rapport détaillé (succès/échecs)

### 4. Historique & Statistiques

**Historique** (max 1000 emails en mémoire) :
- Date/heure d'envoi
- Destinataire
- Sujet
- Statut (succès/échec)
- Message ID SMTP

**Statistiques en temps réel** :
- Total emails envoyés
- Emails dernières 24h
- Taux de succès/échec
- Taille de la queue
- Rate limits actifs

### 5. Test de Connexion SMTP

Testez votre configuration avant d'envoyer :
- Vérification complète de connexion
- Validation des identifiants
- Messages d'erreur détaillés

## 🔧 Configuration Alternative : Services d'Email Tiers

Si vous préférez ne pas utiliser le backend Node.js fourni, vous pouvez utiliser un service d'email API.

Modifiez `src/lib/email-service.ts` pour appeler directement l'API du service :

#### **SendGrid**
```javascript
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const msg = {
  to: emailToSend,
  from: 'noreply@webntic.com',
  subject: `Devis ${quoteNumber}`,
  html: '<strong>Votre devis...</strong>',
};

await sgMail.send(msg);
```

#### **Mailgun**
```javascript
const mailgun = require('mailgun-js')({
  apiKey: process.env.MAILGUN_API_KEY,
  domain: process.env.MAILGUN_DOMAIN,
});

const data = {
  from: 'Webntic CRM <noreply@webntic.com>',
  to: emailToSend,
  subject: `Devis ${quoteNumber}`,
  html: '<strong>Votre devis...</strong>',
};

await mailgun.messages().send(data);
```

#### **AWS SES (Simple Email Service)**
```javascript
const AWS = require('aws-sdk');
const ses = new AWS.SES({ region: 'us-east-1' });

const params = {
  Source: 'noreply@webntic.com',
  Destination: {
    ToAddresses: [emailToSend],
  },
  Message: {
    Subject: {
      Data: `Devis ${quoteNumber}`,
    },
    Body: {
      Html: {
        Data: '<strong>Votre devis...</strong>',
      },
    },
  },
};

await ses.sendEmail(params).promise();
```

## 🎯 Architecture de l'Application

### Frontend (React)
- Interface utilisateur dans `src/components/admin/QuotesView.tsx` et `InvoicesView.tsx`
- Service d'email dans `src/lib/email-service.ts`
- Journal des emails dans `src/components/admin/EmailLogsView.tsx`

### Backend (Node.js)
- Serveur Express dans `backend-example/server.js`
- Gère l'envoi SMTP avec Nodemailer
- Reçoit la configuration SMTP depuis le frontend (paramètres chiffrés en transit via HTTPS en production)

### Flux d'Envoi
1. **Utilisateur clique "Envoyer"** dans l'interface
2. **Frontend prépare l'email** (HTML, destinataire, contenu)
3. **Frontend envoie à `/api/send-email`** avec configuration SMTP
4. **Backend connecte au serveur SMTP** et envoie l'email
5. **Backend retourne le résultat** (succès ou erreur)
6. **Frontend enregistre dans le journal** et affiche notification

## 🔒 Sécurité et Production

### Recommandations de Sécurité

1. **Ne jamais stocker les identifiants SMTP en clair dans le code**
2. **Utiliser HTTPS en production** pour chiffrer les communications
3. **Configurer CORS correctement** dans `server.js` pour autoriser uniquement votre domaine :
   ```javascript
   app.use(cors({
     origin: 'https://votre-domaine.com'
   }));
   ```
4. **Valider les emails côté serveur** avant l'envoi
5. **Limiter le taux d'envoi** pour éviter le spam
6. **Utiliser des variables d'environnement** pour les secrets
7. **Ne jamais commiter le fichier `.env`** (ajouter à `.gitignore`)

### Déploiement en Production

Pour héberger le backend en production, voir les options dans `backend-example/README.md` :
- VPS/Serveur Dédié
- Heroku
- Docker
- Serverless (AWS Lambda, Vercel)

## 🧪 Test et Vérification

### Vérifier que le Backend Fonctionne

```bash
# Tester le health check
curl http://localhost:3001/api/health

# Réponse attendue :
# {"status":"OK","message":"API d'envoi d'emails opérationnelle"}
```

### Tester l'Envoi d'un Email

1. **Configurer SMTP** dans l'interface : Réglages → SMTP & Rappels
2. **Créer un devis** dans Devis
3. **Cliquer "Envoyer par email"** sur un devis
4. **Vérifier la réception** dans votre boîte email
5. **Consulter le journal** dans "Emails Envoyés"

## 🐛 Dépannage

### "API d'envoi d'email non disponible"
❌ Le frontend ne peut pas contacter le backend  
✅ Vérifiez que le serveur tourne : `http://localhost:3001/api/health`  
✅ Vérifiez que l'URL est correcte dans `src/lib/email-service.ts`

### "Configuration SMTP incomplète"
❌ Paramètres SMTP manquants ou invalides  
✅ Allez dans **Réglages → SMTP & Rappels**  
✅ Activez le service SMTP  
✅ Remplissez tous les champs obligatoires

### "Authentification SMTP échouée" (EAUTH)
❌ Identifiants SMTP incorrects  
✅ Vérifiez username et password  
✅ Pour Gmail, utilisez un **mot de passe d'application** (pas votre mot de passe Gmail)  
✅ Activez l'authentification à 2 facteurs sur Gmail

### "Impossible de se connecter au serveur SMTP" (ECONNECTION)
❌ Le serveur SMTP est inaccessible  
✅ Vérifiez le host et le port  
✅ Vérifiez votre connexion internet  
✅ Vérifiez le pare-feu

### "CORS error"
❌ Le navigateur bloque la requête cross-origin  
✅ Vérifiez que CORS est activé dans `backend-example/server.js`  
✅ Redémarrez le serveur backend

## 📊 Résumé

**État actuel :** ✅ Application 100% prête pour l'envoi d'emails réels  
**Backend :** ✅ Serveur Node.js/Express fonctionnel dans `/backend-example`  
**Configuration :** ✅ Interface de configuration SMTP dans l'application  
**Journal :** ✅ Tous les envois sont enregistrés et consultables  
**Pour activer :** Démarrer le backend (`cd backend-example && npm start`)

## 🔍 Accès au Journal des Emails

Le journal des emails est accessible depuis le **menu administrateur** :

1. Connectez-vous en tant qu'administrateur
2. Cliquez sur **"Emails Envoyés"** dans la barre latérale
3. Consultez l'historique complet de tous les envois (succès et échecs)

Le journal affiche :
- ✅ Date et heure d'envoi
- ✅ Type de document (Devis/Facture)
- ✅ Numéro du document
- ✅ Destinataire et email
- ✅ Sujet de l'email
- ✅ Statut (Envoyé/Échec)
- ✅ Message d'erreur (si échec)

## 📚 Ressources Utiles

**Documentation Backend :**
- `backend-example/README.md` - Guide complet du backend
- `backend-example/server.js` - Code source du serveur
- [Documentation Nodemailer](https://nodemailer.com/)

**Documentation Services SMTP :**
- [Gmail SMTP](https://support.google.com/a/answer/176600)
- [SendGrid](https://docs.sendgrid.com/)
- [Mailgun](https://documentation.mailgun.com/)
- [AWS SES](https://aws.amazon.com/ses/)

**Fichiers de l'Application :**
- `src/lib/email-service.ts` - Service d'envoi d'emails
- `src/components/admin/EmailLogsView.tsx` - Interface du journal
- `src/components/admin/QuotesView.tsx` - Envoi de devis
- `src/components/admin/InvoicesView.tsx` - Envoi de factures
- `src/components/admin/SettingsView.tsx` - Configuration SMTP

## 🎯 Checklist de Démarrage

- [ ] Installer les dépendances du backend : `cd backend-example && npm install`
- [ ] Démarrer le serveur backend : `npm start`
- [ ] Vérifier que le backend répond : `http://localhost:3001/api/health`
- [ ] Configurer SMTP dans l'application : **Réglages → SMTP & Rappels**
- [ ] Activer le service SMTP dans l'interface
- [ ] Entrer les identifiants SMTP (Gmail, SendGrid, etc.)
- [ ] Créer un devis de test
- [ ] Envoyer le devis par email à votre adresse
- [ ] Vérifier la réception de l'email
- [ ] Consulter le journal dans **Emails Envoyés**

✅ C'est tout ! Votre CRM envoie maintenant de vrais emails professionnels.

## 💡 Prochaines Améliorations Possibles

- **Pièces jointes PDF** : Générer et joindre des PDF aux emails
- **Templates personnalisables** : Permettre la personnalisation du design des emails
- **Envoi groupé** : Envoyer plusieurs emails en une fois
- **Planification d'envoi** : Programmer l'envoi à une date/heure précise
- **Tracking d'ouverture** : Savoir quand les emails sont ouverts
- **Rappels automatiques** : Emails de rappel pour factures impayées
