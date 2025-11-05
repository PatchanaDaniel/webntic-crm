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

## 📧 Configuration des Emails

### Accès au Journal des Emails
Le journal est accessible depuis le **menu administrateur** :
1. Connectez-vous en tant qu'administrateur
2. Cliquez sur **"Emails Envoyés"** dans la barre latérale
3. Consultez l'historique de tous les envois

### Activer l'Envoi Réel d'Emails

L'application est **prête à envoyer des emails** ! Il suffit de :

1. **Configurer SMTP dans l'application**
   - Allez dans **Réglages → SMTP & Rappels**
   - Renseignez vos paramètres SMTP (Gmail, Outlook, SendGrid, etc.)
   - Activez le service SMTP

2. **Déployer le backend API** (nécessaire pour la sécurité)
   ```bash
   cd backend-example
   npm install
   npm start
   ```
   
   Le backend sera accessible sur `http://localhost:3001`

3. **Tester l'envoi**
   - Créez un devis ou une facture
   - Cliquez sur "Envoyer par email"
   - Vérifiez le statut dans "Emails Envoyés"

📖 **Guide Complet** : Consultez [EMAIL-IMPLEMENTATION-GUIDE.md](./EMAIL-IMPLEMENTATION-GUIDE.md) pour les instructions détaillées.

📦 **Backend Exemple** : Voir [backend-example/README.md](./backend-example/README.md) pour l'installation du serveur d'emails.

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

## 💡 Prochaines Étapes Recommandées

1. ✅ **Tester l'application** avec les comptes démo
2. ✅ **Explorer le journal des emails** dans le menu admin
3. 📧 **Configurer SMTP** dans les Réglages
4. 🚀 **Déployer le backend** pour activer l'envoi réel
5. 📊 **Personnaliser** les templates d'emails dans `email-service.ts`

## 🐛 Dépannage

### Les emails ne s'envoient pas
1. Vérifiez que le backend est démarré (`http://localhost:3001/api/health`)
2. Vérifiez la configuration SMTP dans Réglages
3. Consultez le journal des emails pour voir les erreurs
4. Consultez la console du navigateur et les logs du backend

### Erreur "API d'envoi d'email non disponible"
Le backend n'est pas démarré ou n'est pas accessible. Démarrez-le avec :
```bash
cd backend-example
npm start
```

### Configuration SMTP incorrecte
Pour Gmail, utilisez :
- Host: `smtp.gmail.com`
- Port: `587`
- Activez l'authentification à 2 facteurs
- Créez un "mot de passe d'application"

## 📚 Documentation Supplémentaire

- [Guide d'Implémentation des Emails](./EMAIL-IMPLEMENTATION-GUIDE.md)
- [Backend API Documentation](./backend-example/README.md)
- [Guide Base de Données](./DATABASE-GUIDE.md)

## 📄 Licence

The Spark Template files and resources from GitHub are licensed under the terms of the MIT license, Copyright GitHub, Inc.
