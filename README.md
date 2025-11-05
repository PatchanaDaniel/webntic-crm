# 🏢 Webntic CRM - Gestion Clientèle Professionnelle

Application CRM complète pour gérer vos clients, devis, factures et services avec envoi d'emails automatisé.

## ✨ Fonctionnalités

### 👥 Gestion Complète
- **Sociétés** : Gestion des entreprises clientes
- **Contacts** : Suivi des contacts par entreprise
- **Utilisateurs** : Administration des accès (admin/client)

### 💼 Documents Commerciaux
- **Devis** : Création et envoi de devis professionnels
- **Factures** : Génération et suivi des factures
- **Services** : Catalogue de services et abonnements

### 📧 Système d'Emails Professionnel
- ✅ **Envoi d'emails HTML responsive** pour devis et factures
- ✅ **Journal des envois** accessible dans le menu "Emails Envoyés"
- ✅ **Validation SMTP** avant envoi
- ✅ **Gestion des erreurs** avec messages détaillés
- ✅ **Historique complet** avec statuts de succès/échec

### ⚙️ Configuration Avancée
- Paramètres SMTP personnalisables
- Intégrations paiement (Stripe, PayPal, Orange Money, Wave)
- Rappels automatiques de renouvellement
- Export/Import de la base de données

## 🚀 Démarrage Rapide

### Accès à l'Application

**Compte Administrateur (Démo)**
```
Identifiant : admin
Mot de passe : admin123
```

**Compte Client (Démo)**
```
Identifiant : acme
Mot de passe : client123
```

### Navigation
1. Connectez-vous avec un des comptes ci-dessus
2. Explorez les différentes sections via le menu latéral
3. Consultez le journal des emails dans **"Emails Envoyés"**

## 📧 Envoi d'Emails Réels

### ✅ Système Complet et Fonctionnel

L'application dispose d'un **système d'envoi d'emails entièrement prêt** :
- Backend Node.js/Express avec Nodemailer
- Configuration SMTP dans l'interface
- Journal des emails avec historique complet
- Gestion d'erreurs professionnelle

### 🚀 Activation en 3 Minutes

1. **Démarrer le serveur email**
   ```bash
   cd backend-example
   npm install
   npm start
   ```

2. **Configurer SMTP dans l'application**
   - Menu **Réglages → SMTP & Rappels**
   - Activer le service SMTP
   - Entrer vos identifiants (Gmail, Outlook, SendGrid, etc.)

3. **Envoyer un email**
   - Créer un devis ou une facture
   - Cliquer sur **"Envoyer par email"** ✉️
   - C'est fait ! L'email est envoyé pour de vrai

### 📖 Documentation Complète

- **Guide rapide** : [ENVOI-EMAILS.md](./ENVOI-EMAILS.md) ⭐ Commencez ici !
- **Guide technique complet** : [EMAIL-IMPLEMENTATION-GUIDE.md](./EMAIL-IMPLEMENTATION-GUIDE.md)
- **Backend API** : [backend-example/README.md](./backend-example/README.md)

### 🔍 Accès au Journal des Emails

Menu administrateur → **"Emails Envoyés"**
- Historique complet de tous les envois
- Statut de chaque email (✅ Envoyé / ❌ Échec)
- Messages d'erreur détaillés

## 🛠️ Technologies Utilisées

- **React 19** avec TypeScript
- **Tailwind CSS** pour le styling
- **shadcn/ui** pour les composants UI
- **Phosphor Icons** pour les icônes
- **Sonner** pour les notifications
- **useKV** pour la persistance des données
- **Nodemailer** (backend) pour l'envoi d'emails

## 📁 Structure du Projet

```
.
├── src/
│   ├── components/
│   │   ├── admin/          # Composants administrateur
│   │   │   ├── EmailLogsView.tsx    # Journal des emails
│   │   │   ├── QuotesView.tsx       # Gestion devis
│   │   │   ├── InvoicesView.tsx     # Gestion factures
│   │   │   └── ...
│   │   ├── client/         # Composants client
│   │   └── ui/             # Composants shadcn
│   ├── lib/
│   │   ├── email-service.ts # Service d'envoi d'emails
│   │   ├── types.ts         # Types TypeScript
│   │   └── utils.ts
│   └── App.tsx
├── backend-example/        # Backend Node.js pour emails
│   ├── server.js
│   ├── package.json
│   └── README.md
├── EMAIL-IMPLEMENTATION-GUIDE.md
└── README.md
```

## 🔐 Sécurité

- ✅ Authentification utilisateur (admin/client)
- ✅ Validation des emails avant envoi
- ✅ Configuration SMTP sécurisée
- ✅ Gestion des erreurs SMTP
- ⚠️ **Important** : Les identifiants SMTP ne doivent JAMAIS être exposés côté client

## 💡 Démarrage Recommandé

1. ✅ **Tester l'application** avec les comptes démo (admin/admin123)
2. ✅ **Explorer le journal des emails** dans le menu "Emails Envoyés"
3. 📧 **Activer l'envoi d'emails** : Voir [ENVOI-EMAILS.md](./ENVOI-EMAILS.md)
4. 🚀 **Démarrer le backend** : `cd backend-example && npm start`
5. ⚙️ **Configurer SMTP** dans Réglages → SMTP & Rappels
6. ✉️ **Envoyer votre premier email** depuis Devis ou Factures

## 🐛 Dépannage

### "API d'envoi d'email non disponible"
❌ Le backend n'est pas démarré  
✅ Solution : `cd backend-example && npm start`  
✅ Vérification : `curl http://localhost:3001/api/health`

### "Configuration SMTP incomplète"
❌ Paramètres SMTP manquants  
✅ Solution : **Réglages → SMTP & Rappels** → Activer et remplir tous les champs

### "Authentification SMTP échouée" (EAUTH)
❌ Identifiants incorrects  
✅ Solution Gmail : Utilisez un **mot de passe d'application** (activez l'authentification à 2 facteurs)  
✅ [Guide Google](https://support.google.com/accounts/answer/185833)

### Configuration Gmail Recommandée
```
Host SMTP : smtp.gmail.com
Port SMTP : 587
Utiliser SSL/TLS : NON (décoché)
Nom d'utilisateur : votre-email@gmail.com
Mot de passe : [Mot de passe d'application]
Email expéditeur : votre-email@gmail.com
Nom expéditeur : Webntic CRM
```

📖 **Plus de détails** : Consultez [ENVOI-EMAILS.md](./ENVOI-EMAILS.md)

## 📚 Documentation

- **🚀 Démarrage rapide emails** : [ENVOI-EMAILS.md](./ENVOI-EMAILS.md) ⭐
- **📧 Guide technique complet** : [EMAIL-IMPLEMENTATION-GUIDE.md](./EMAIL-IMPLEMENTATION-GUIDE.md)
- **🔧 Backend API** : [backend-example/README.md](./backend-example/README.md)
- **💾 Base de données** : [DATABASE-GUIDE.md](./DATABASE-GUIDE.md)

## 📄 Licence

The Spark Template files and resources from GitHub are licensed under the terms of the MIT license, Copyright GitHub, Inc.
