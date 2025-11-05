# Guide d'Implémentation des Emails

## ✅ État Actuel de l'Implémentation

L'application dispose d'un **système d'envoi d'emails moderne et professionnel** qui :

✅ Valide la configuration SMTP avant l'envoi  
✅ Génère des emails HTML professionnels et responsive  
✅ Enregistre tous les envois dans le journal des emails  
✅ Gère les erreurs avec des messages clairs  
✅ Affiche le statut des envois (succès/échec)  

## 📋 Configuration Requise

Pour envoyer de vrais emails, cette application nécessite un **backend API** car :

1. **Les navigateurs ne peuvent pas envoyer d'emails directement** via SMTP (restrictions de sécurité)
2. **Les identifiants SMTP doivent rester secrets** (impossible dans le code front-end)
3. **SMTP nécessite une connexion serveur** non disponible dans le navigateur

## 🚀 Comment Activer l'Envoi Réel d'Emails

L'application est **prête à envoyer des emails** ! Il suffit de créer un endpoint backend `/api/send-email`.

### Étapes d'Activation

1. **Configurer les paramètres SMTP** dans l'application (Réglages → SMTP & Rappels)
2. **Créer un backend API** qui reçoit les requêtes d'envoi
3. **L'application enverra automatiquement** les emails via votre backend

## 🔧 Options d'Implémentation Backend

### Option 1 : Backend Node.js avec Nodemailer (Recommandé)

#### 1. Créer un serveur backend Node.js/Express

```javascript
// backend/server.js
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Configuration SMTP
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USERNAME,
    pass: process.env.SMTP_PASSWORD,
  },
});

// Endpoint pour envoyer un devis par email
app.post('/api/send-quote', async (req, res) => {
  try {
    const { to, quoteNumber, companyName, items, total } = req.body;

    const mailOptions = {
      from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
      to: to,
      subject: `Devis ${quoteNumber}`,
      html: `
        <h1>Nouveau Devis - ${quoteNumber}</h1>
        <p>Cher(e) ${companyName},</p>
        <p>Veuillez trouver ci-joint votre devis.</p>
        <h2>Détails :</h2>
        <ul>
          ${items.map(item => `
            <li>${item.description} - ${item.quantity} x ${item.unitPrice}€</li>
          `).join('')}
        </ul>
        <p><strong>Total : ${total}€</strong></p>
      `,
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Email envoyé avec succès' });
  } catch (error) {
    console.error('Erreur envoi email:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint pour envoyer une facture par email
app.post('/api/send-invoice', async (req, res) => {
  // Similaire à send-quote
});

app.listen(3001, () => {
  console.log('Serveur backend démarré sur le port 3001');
});
```

#### 2. Installer les dépendances

```bash
cd backend
npm init -y
npm install express nodemailer cors dotenv
```

#### 3. Créer le fichier .env

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USERNAME=votre-email@gmail.com
SMTP_PASSWORD=votre-mot-de-passe-app
FROM_EMAIL=noreply@webntic.com
FROM_NAME=Webntic CRM
```

#### 4. Modifier le front-end pour appeler l'API

Dans `QuotesView.tsx`, remplacer la simulation par un vrai appel API :

```typescript
const handleConfirmSendEmail = async () => {
  if (!selectedQuoteForEmail) return;
  
  if (!emailToSend || !emailToSend.includes('@')) {
    toast.error('Veuillez entrer une adresse email valide');
    return;
  }

  setIsEmailDialogOpen(false);

  try {
    const company = companies?.find((c) => c.id === selectedQuoteForEmail.companyId);
    
    // Appel API réel au lieu de la simulation
    const response = await fetch('http://localhost:3001/api/send-quote', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: emailToSend,
        quoteNumber: selectedQuoteForEmail.quoteNumber,
        companyName: company?.name,
        items: selectedQuoteForEmail.items,
        total: selectedQuoteForEmail.total,
      }),
    });

    const result = await response.json();

    if (result.success) {
      // Mettre à jour le statut
      setQuotes((current) => 
        (current || []).map((q) => 
          q.id === selectedQuoteForEmail.id ? { ...q, status: 'sent' as const } : q
        )
      );
      
      // Enregistrer dans le journal
      const emailLog: EmailLog = {
        id: Date.now().toString(),
        type: 'quote',
        documentNumber: selectedQuoteForEmail.quoteNumber,
        recipientEmail: emailToSend,
        recipientName: company?.name || 'Client inconnu',
        subject: `Devis ${selectedQuoteForEmail.quoteNumber}`,
        sentAt: new Date().toISOString(),
        status: 'success',
      };
      
      setEmailLogs((current) => [...(current || []), emailLog]);
      toast.success(`Devis ${selectedQuoteForEmail.quoteNumber} envoyé avec succès`);
    } else {
      throw new Error(result.error);
    }
  } catch (error) {
    toast.error(`Erreur lors de l'envoi : ${error.message}`);
    
    // Enregistrer l'échec
    const emailLog: EmailLog = {
      id: Date.now().toString(),
      type: 'quote',
      documentNumber: selectedQuoteForEmail.quoteNumber,
      recipientEmail: emailToSend,
      recipientName: company?.name || 'Client inconnu',
      subject: `Devis ${selectedQuoteForEmail.quoteNumber}`,
      sentAt: new Date().toISOString(),
      status: 'failed',
      errorMessage: error.message,
    };
    
    setEmailLogs((current) => [...(current || []), emailLog]);
  }
};
```

### Option 2 : Services d'Email Tiers (Plus Simple)

Au lieu de gérer un serveur SMTP, utilisez un service comme :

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

## Configuration SMTP Recommandée

### Gmail (Pour les tests uniquement)
- **Host:** smtp.gmail.com
- **Port:** 587
- **Secure:** false
- **Note:** Vous devez activer "Mots de passe d'application" dans les paramètres Google

### Services Professionnels
- **SendGrid:** Gratuit jusqu'à 100 emails/jour
- **Mailgun:** Gratuit pour 5000 emails/mois les 3 premiers mois
- **AWS SES:** $0.10 pour 1000 emails
- **Postmark:** Spécialisé dans les emails transactionnels

## Sécurité Importante ⚠️

1. **Ne jamais stocker les identifiants SMTP dans le code front-end**
2. **Toujours utiliser des variables d'environnement** (`.env`)
3. **Ne jamais commiter le fichier `.env`** (ajouter à `.gitignore`)
4. **Utiliser HTTPS** pour les appels API
5. **Valider les emails côté serveur** avant l'envoi
6. **Limiter le taux d'envoi** pour éviter le spam

## Exemple Complet avec PDF

Pour joindre un PDF généré :

```javascript
const PDFDocument = require('pdfkit');

// Générer le PDF
const doc = new PDFDocument();
const chunks = [];

doc.on('data', chunk => chunks.push(chunk));
doc.on('end', async () => {
  const pdfBuffer = Buffer.concat(chunks);
  
  // Envoyer avec pièce jointe
  await transporter.sendMail({
    from: 'noreply@webntic.com',
    to: emailToSend,
    subject: `Devis ${quoteNumber}`,
    html: 'Veuillez trouver votre devis en pièce jointe.',
    attachments: [{
      filename: `Devis-${quoteNumber}.pdf`,
      content: pdfBuffer,
    }],
  });
});

// Créer le contenu du PDF
doc.fontSize(20).text(`Devis ${quoteNumber}`, { align: 'center' });
doc.moveDown();
doc.fontSize(12).text(`Client: ${companyName}`);
// ... ajouter plus de contenu
doc.end();
```

## 📊 Résumé

**État actuel :** ✅ Application prête à envoyer des emails (nécessite backend API)  
**Code front-end :** ✅ Complètement implémenté avec validation et gestion d'erreurs  
**Fonctionnalités :** ✅ Journal des emails accessible dans le menu "Emails Envoyés"  
**Pour activer l'envoi réel :** Créer un endpoint `/api/send-email` avec Nodemailer ou un service tiers  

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

**Documentation :**
- [Nodemailer](https://nodemailer.com/) - SMTP from Node.js
- [SendGrid](https://docs.sendgrid.com/) - Email API Service
- [Mailgun](https://documentation.mailgun.com/) - Email Platform
- [AWS SES](https://aws.amazon.com/ses/) - Amazon Email Service

**Fichiers du Projet :**
- `src/lib/email-service.ts` - Service d'envoi d'emails
- `src/components/admin/EmailLogsView.tsx` - Interface du journal
- `src/components/admin/QuotesView.tsx` - Envoi de devis
- `src/components/admin/InvoicesView.tsx` - Envoi de factures

## 🎯 Prochaines Étapes Recommandées

1. **Configurer SMTP** : Allez dans Réglages → SMTP & Rappels et configurez vos paramètres
2. **Créer le backend** : Suivez un des exemples ci-dessus pour créer `/api/send-email`
3. **Tester l'envoi** : Créez un devis et envoyez-le à votre email de test
4. **Consulter le journal** : Vérifiez dans "Emails Envoyés" que tout fonctionne
