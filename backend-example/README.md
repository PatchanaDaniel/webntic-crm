# 📧 Backend API d'Envoi d'Emails - Webntic CRM

Ce dossier contient un exemple de serveur backend Node.js/Express pour activer l'envoi réel d'emails depuis l'application Webntic CRM.

## 🚀 Installation Rapide

1. **Installer les dépendances**
   ```bash
   cd backend-example
   npm install
   ```

2. **Configurer l'environnement** (optionnel)
   ```bash
   cp .env.example .env
   # Éditez .env si besoin (le port par défaut est 3001)
   ```

3. **Démarrer le serveur**
   ```bash
   npm start
   # Ou en mode développement avec auto-reload :
   npm run dev
   ```

4. **Vérifier le fonctionnement**
   ```bash
   curl http://localhost:3001/api/health
   # Devrait répondre : {"status":"OK","message":"API d'envoi d'emails opérationnelle"}
   ```

## ⚙️ Configuration SMTP

Vous avez **deux options** pour configurer le SMTP :

### Option 1 : Configuration via l'Interface Web (Recommandé)
✅ Plus flexible et facile à modifier
✅ Pas besoin de redémarrer le serveur
✅ Configuré dans : **Réglages → SMTP & Rappels**

L'application envoie automatiquement les paramètres SMTP avec chaque requête d'envoi.

### Option 2 : Configuration Serveur (Avancé)
Si vous voulez forcer certains paramètres côté serveur, modifiez `server.js` :

```javascript
// Remplacer les paramètres SMTP reçus par des valeurs fixes
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USERNAME,
    pass: process.env.SMTP_PASSWORD,
  },
});
```

## 📝 Configuration SMTP Populaires

### Gmail
```
Host: smtp.gmail.com
Port: 587
Secure: false (STARTTLS)
Username: votre-email@gmail.com
Password: Mot de passe d'application (pas votre mot de passe Gmail)
```
⚠️ **Important** : Activez l'authentification à 2 facteurs et créez un [mot de passe d'application](https://support.google.com/accounts/answer/185833)

### Outlook / Office 365
```
Host: smtp.office365.com
Port: 587
Secure: false
Username: votre-email@outlook.com
Password: Votre mot de passe
```

### Mailgun
```
Host: smtp.mailgun.org
Port: 587
Secure: false
Username: Votre username Mailgun
Password: Votre password Mailgun
```

### SendGrid
```
Host: smtp.sendgrid.net
Port: 587
Secure: false
Username: apikey
Password: Votre clé API SendGrid
```

## 🔒 Sécurité

- ✅ Le serveur valide les paramètres SMTP avant envoi
- ✅ Les erreurs d'authentification sont détectées et signalées
- ✅ CORS activé pour permettre les requêtes depuis l'application
- ⚠️ En production, configurez CORS pour autoriser uniquement votre domaine :
  ```javascript
  app.use(cors({
    origin: 'https://votre-domaine.com'
  }));
  ```

## 🧪 Test Manuel de l'API

Vous pouvez tester l'API avec curl ou Postman :

```bash
curl -X POST http://localhost:3001/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "from": {
      "email": "noreply@webntic.com",
      "name": "Webntic CRM"
    },
    "to": "destinataire@example.com",
    "subject": "Test Email",
    "html": "<h1>Test</h1><p>Email de test</p>",
    "smtp": {
      "host": "smtp.gmail.com",
      "port": 587,
      "secure": false,
      "username": "votre-email@gmail.com",
      "password": "votre-mot-de-passe-app"
    }
  }'
```

## 📦 Déploiement en Production

### Option 1 : VPS/Serveur Dédié
```bash
# Sur votre serveur
git clone <votre-repo>
cd backend-example
npm install --production
npm start
```

### Option 2 : Heroku
```bash
heroku create webntic-crm-email-api
git subtree push --prefix backend-example heroku main
```

### Option 3 : Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

### Option 4 : Serverless (AWS Lambda, Vercel, etc.)
Adaptez le code pour fonctionner en serverless function.

## 🐛 Dépannage

### "EAUTH - Authentication failed"
❌ Identifiants SMTP incorrects
✅ Vérifiez username et password
✅ Pour Gmail, utilisez un mot de passe d'application

### "ECONNECTION - Cannot connect"
❌ Impossible de se connecter au serveur SMTP
✅ Vérifiez le host et le port
✅ Vérifiez votre pare-feu

### "CORS error"
❌ Le navigateur bloque la requête
✅ Vérifiez que CORS est activé dans server.js
✅ Vérifiez que le serveur est bien démarré

### "API d'envoi d'email non disponible"
❌ Le frontend ne peut pas joindre le backend
✅ Vérifiez que le serveur tourne sur le port 3001
✅ Vérifiez l'URL dans `src/lib/email-service.ts`

## 📚 En Savoir Plus

- [Documentation Nodemailer](https://nodemailer.com/)
- [Guide Gmail SMTP](https://support.google.com/a/answer/176600)
- [Configuration Express.js](https://expressjs.com/)

## 💡 Alternative Sans Backend

Si vous ne pouvez pas héberger un backend, utilisez un service d'email API comme :
- **SendGrid** avec leur API REST (pas besoin de SMTP)
- **Mailgun** avec leur API REST
- **EmailJS** (service front-end, mais moins sécurisé)

Ces services peuvent être appelés directement depuis le navigateur (modifiez `src/lib/email-service.ts` en conséquence).
