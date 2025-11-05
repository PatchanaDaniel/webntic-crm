# 📧 Backend Email Server - Webntic CRM

Serveur Node.js/Express pour l'envoi d'emails via SMTP avec fonctionnalités avancées.

## 🚀 Démarrage Rapide

### 1. Installation

```bash
cd backend-example
npm install
```

### 2. Configuration (Optionnel)

Créez un fichier `.env` pour personnaliser le port :

```env
PORT=3001
```

### 3. Lancement

```bash
npm start
```

Le serveur démarre sur `http://localhost:3001`

## 📡 Endpoints API

### `POST /api/send-email`

Envoie un email unique via SMTP.

**Requête :**
```json
{
  "from": {
    "email": "noreply@example.com",
    "name": "Webntic CRM"
  },
  "to": "client@example.com",
  "subject": "Nouveau devis",
  "html": "<html>...</html>",
  "smtp": {
    "host": "smtp.gmail.com",
    "port": 587,
    "secure": false,
    "username": "your-email@gmail.com",
    "password": "your-app-password"
  }
}
```

**Réponse :**
```json
{
  "success": true,
  "messageId": "<abc123@gmail.com>",
  "message": "Email envoyé avec succès",
  "attempt": 1
}
```

**Fonctionnalités :**
- ✅ Validation des emails
- ✅ Retry automatique (3 tentatives max)
- ✅ Backoff exponentiel entre tentatives
- ✅ Timeouts configurables
- ✅ Messages d'erreur détaillés

### `POST /api/send-bulk-email`

Envoie plusieurs emails en lot (max 100).

**Requête :**
```json
{
  "emails": [
    {
      "from": { "email": "...", "name": "..." },
      "to": "client1@example.com",
      "subject": "...",
      "html": "...",
      "smtp": { ... }
    },
    {
      "from": { "email": "...", "name": "..." },
      "to": "client2@example.com",
      "subject": "...",
      "html": "...",
      "smtp": { ... }
    }
  ]
}
```

**Réponse :**
```json
{
  "success": true,
  "total": 2,
  "successful": 2,
  "failed": 0,
  "results": [
    { "to": "client1@example.com", "success": true, "messageId": "..." },
    { "to": "client2@example.com", "success": true, "messageId": "..." }
  ]
}
```

**Fonctionnalités :**
- ✅ Max 100 emails par requête
- ✅ Délai de 100ms entre envois
- ✅ Retry individuel par email (2 tentatives)
- ✅ Rapport détaillé par email

### `POST /api/test-smtp`

Teste la connexion SMTP sans envoyer d'email.

**Requête :**
```json
{
  "smtp": {
    "host": "smtp.gmail.com",
    "port": 587,
    "secure": false,
    "username": "your-email@gmail.com",
    "password": "your-app-password"
  }
}
```

**Réponse :**
```json
{
  "success": true,
  "message": "Connexion SMTP réussie"
}
```

### `GET /api/email-history?limit=100`

Récupère l'historique des emails envoyés.

**Réponse :**
```json
{
  "success": true,
  "history": [
    {
      "timestamp": "2024-01-15T10:30:00.000Z",
      "to": "client@example.com",
      "subject": "Nouveau devis",
      "status": "success",
      "messageId": "<abc123@gmail.com>"
    }
  ],
  "total": 42
}
```

**Paramètres :**
- `limit` : Nombre max d'éléments (défaut: 100)

### `GET /api/email-stats`

Récupère les statistiques d'envoi.

**Réponse :**
```json
{
  "success": true,
  "stats": {
    "total": 156,
    "last24h": 23,
    "successful": 148,
    "failed": 8,
    "queueSize": 0,
    "rateLimitActive": 2
  }
}
```

### `GET /api/health`

Vérifie l'état du serveur.

**Réponse :**
```json
{
  "status": "OK",
  "message": "API d'envoi d'emails opérationnelle",
  "uptime": 3600.5,
  "memory": {
    "rss": 45678912,
    "heapTotal": 12345678,
    "heapUsed": 9876543
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## 🔒 Sécurité & Limites

### Rate Limiting

- **Limite** : 50 emails par minute par compte SMTP
- **Fenêtre** : 60 secondes glissantes
- **Réponse** : HTTP 429 si dépassé

### Validation

- ✅ Format email (regex)
- ✅ Paramètres requis
- ✅ Taille des requêtes (max 10MB)
- ✅ Limite bulk (100 emails max)

### Gestion d'Erreurs

Codes d'erreur SMTP détectés :

- `EAUTH` : Authentification échouée
- `ECONNECTION` / `ECONNREFUSED` : Connexion impossible
- `ETIMEDOUT` / `ESOCKET` : Timeout
- `EENVELOPE` : Email invalide
- `550` : Email refusé

## 📊 Monitoring

### Historique

- Stocké en mémoire (max 1000 emails)
- Réinitialisé au redémarrage
- Inclut succès et échecs

### Statistiques

- Total emails envoyés
- Emails dernières 24h
- Taux de succès/échec
- File d'attente actuelle
- Rate limits actifs

## ⚙️ Configuration SMTP

### Gmail

```javascript
{
  "host": "smtp.gmail.com",
  "port": 587,
  "secure": false,
  "username": "your-email@gmail.com",
  "password": "app-password" // Pas votre mot de passe normal !
}
```

**Important Gmail :**
1. Activez l'authentification à 2 facteurs
2. Créez un [mot de passe d'application](https://support.google.com/accounts/answer/185833)
3. Utilisez ce mot de passe d'app (pas votre mot de passe Gmail)

### Outlook / Office 365

```javascript
{
  "host": "smtp.office365.com",
  "port": 587,
  "secure": false,
  "username": "your-email@outlook.com",
  "password": "your-password"
}
```

### SendGrid

```javascript
{
  "host": "smtp.sendgrid.net",
  "port": 587,
  "secure": false,
  "username": "apikey",
  "password": "SG.your-api-key"
}
```

**Avantages SendGrid :**
- 100 emails/jour gratuits
- Excellente délivrabilité
- Pas de configuration 2FA

### Mailgun

```javascript
{
  "host": "smtp.mailgun.org",
  "port": 587,
  "secure": false,
  "username": "postmaster@your-domain.mailgun.org",
  "password": "your-smtp-password"
}
```

**Avantages Mailgun :**
- 5000 emails/mois gratuits
- Analytics intégrés
- API REST disponible

## 🔧 Timeouts & Retry

### Timeouts SMTP

```javascript
{
  connectionTimeout: 10000,  // 10 secondes
  greetingTimeout: 5000,     // 5 secondes
  socketTimeout: 20000       // 20 secondes
}
```

### Stratégie de Retry

- **Tentatives** : 3 max (endpoint simple), 2 max (bulk)
- **Délai** : Backoff exponentiel
  - Tentative 2 : 1 seconde
  - Tentative 3 : 2 secondes
  - Max : 5 secondes

## 🛠️ Développement

### Mode Dev avec Auto-Reload

```bash
npm install -g nodemon  # Installation globale
npm run dev             # Démarre avec nodemon
```

### Tests Manuel

```bash
# Test de santé
curl http://localhost:3001/api/health

# Test SMTP
curl -X POST http://localhost:3001/api/test-smtp \
  -H "Content-Type: application/json" \
  -d '{
    "smtp": {
      "host": "smtp.gmail.com",
      "port": 587,
      "secure": false,
      "username": "your-email@gmail.com",
      "password": "your-app-password"
    }
  }'

# Historique
curl http://localhost:3001/api/email-history?limit=10

# Stats
curl http://localhost:3001/api/email-stats
```

## 📝 Logs

Le serveur affiche des logs détaillés :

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

📧 Tentative 1/3: Envoi email vers client@example.com
✅ Email envoyé avec succès (tentative 1): <abc123@gmail.com>

❌ Tentative 1/3 échouée: Authentication failed
⏳ Nouvelle tentative dans 1000ms...
```

## 🚨 Dépannage

### "EAUTH" - Authentification échouée

- Vérifiez username et password
- Gmail : utilisez un mot de passe d'application
- Outlook : vérifiez que le compte n'est pas bloqué

### "ECONNECTION" - Connexion impossible

- Vérifiez host et port
- Vérifiez votre pare-feu
- Certains FAI bloquent le port 25

### "ETIMEDOUT" - Timeout

- Serveur SMTP surchargé ou lent
- Augmentez les timeouts si nécessaire
- Vérifiez votre connexion Internet

### Rate Limit Dépassé

- Attendez 1 minute
- Réduisez la fréquence d'envoi
- Utilisez l'endpoint bulk pour optimiser

## 📚 Dépendances

```json
{
  "express": "^4.18.2",      // Framework web
  "nodemailer": "^6.9.7",    // Client SMTP
  "cors": "^2.8.5",          // Cross-Origin Resource Sharing
  "dotenv": "^16.3.1"        // Variables d'environnement
}
```

## 🔗 Ressources

- [Documentation Nodemailer](https://nodemailer.com/)
- [Configuration Gmail SMTP](https://support.google.com/mail/answer/7126229)
- [SendGrid SMTP](https://docs.sendgrid.com/for-developers/sending-email/integrating-with-the-smtp-api)
- [Mailgun SMTP](https://documentation.mailgun.com/en/latest/user_manual.html#smtp-relay)

## 📄 Licence

Voir LICENSE dans le répertoire racine.
