# 📧 Comment Envoyer de Vrais Emails

## ✅ Tout est Prêt !

Votre CRM Webntic dispose d'un système d'envoi d'emails **entièrement fonctionnel**. Plus besoin de simulation !

## 🚀 Démarrage en 3 Minutes

### Étape 1 : Démarrer le Serveur Email

Ouvrez un terminal et lancez :

```bash
cd backend-example
npm install
npm start
```

✅ Vous devriez voir :
```
🚀 Serveur backend démarré sur le port 3001
📧 Endpoint disponible: http://localhost:3001/api/send-email
💚 Health check: http://localhost:3001/api/health
```

### Étape 2 : Configurer Vos Identifiants SMTP

Dans l'application web :

1. Connectez-vous en tant qu'**administrateur**
2. Allez dans **Réglages** (menu latéral)
3. Activez **"Service SMTP activé"**
4. Remplissez vos identifiants SMTP

#### Configuration Gmail (Recommandée pour les Tests)

```
Host SMTP : smtp.gmail.com
Port SMTP : 587
Utiliser SSL/TLS : NON (décoché)
Nom d'utilisateur : votre-email@gmail.com
Mot de passe : [Mot de passe d'application]
Email expéditeur : votre-email@gmail.com
Nom expéditeur : Webntic CRM
```

⚠️ **Important pour Gmail** :
- Vous devez activer l'**authentification à 2 facteurs**
- Créez un **mot de passe d'application** : [Guide Google](https://support.google.com/accounts/answer/185833)

### Étape 3 : Envoyer un Email !

1. Allez dans **Devis** ou **Factures**
2. Cliquez sur le bouton **"Envoyer par email"** ✉️
3. Vérifiez l'adresse email du destinataire
4. Cliquez sur **"Envoyer"**

🎉 **C'est fait !** L'email est envoyé pour de vrai !

## 📊 Consulter le Journal des Emails

Pour voir tous les emails envoyés :

1. Menu latéral → **Emails Envoyés**
2. Vous verrez :
   - Date et heure d'envoi
   - Type (Devis/Facture)
   - Destinataire
   - Statut (Envoyé ✅ / Échec ❌)
   - Message d'erreur (si échec)

## 🔧 Autres Services SMTP

### Outlook / Office 365
```
Host: smtp.office365.com
Port: 587
SSL/TLS: NON
Username: votre-email@outlook.com
Password: Votre mot de passe
```

### SendGrid (100 emails/jour gratuits)
```
Host: smtp.sendgrid.net
Port: 587
SSL/TLS: NON
Username: apikey
Password: [Votre clé API SendGrid]
```

### Mailgun (5000 emails/mois gratuits)
```
Host: smtp.mailgun.org
Port: 587
SSL/TLS: NON
Username: [Votre username Mailgun]
Password: [Votre password Mailgun]
```

## 🐛 Problèmes Courants

### "API d'envoi d'email non disponible"
❌ Le serveur backend n'est pas démarré  
✅ Solution : `cd backend-example && npm start`

### "Configuration SMTP incomplète"
❌ Paramètres SMTP manquants  
✅ Solution : Allez dans **Réglages → SMTP** et remplissez tous les champs

### "Authentification SMTP échouée"
❌ Mauvais identifiants ou mot de passe  
✅ Solution Gmail : Utilisez un **mot de passe d'application** (pas votre mot de passe normal)  
✅ Solution Outlook : Vérifiez username et password

### "Impossible de se connecter"
❌ Host ou port incorrect  
✅ Solution : Vérifiez les paramètres SMTP (voir ci-dessus)

## 📖 Documentation Complète

- **Guide détaillé** : Voir `EMAIL-IMPLEMENTATION-GUIDE.md`
- **Documentation backend** : Voir `backend-example/README.md`
- **Architecture technique** : Voir la section correspondante dans les guides

## 💡 Avantages du Système Actuel

✅ **Emails HTML professionnels** avec votre design  
✅ **Journal complet** de tous les envois  
✅ **Gestion d'erreurs robuste** avec messages clairs  
✅ **Validation de configuration** avant envoi  
✅ **Mise à jour automatique** du statut (Devis/Facture)  
✅ **Aucun code à modifier** - tout est dans l'interface  

## 🎯 Checklist Rapide

- [ ] Backend démarré (`cd backend-example && npm start`)
- [ ] Health check OK (`curl http://localhost:3001/api/health`)
- [ ] SMTP configuré dans **Réglages**
- [ ] Service SMTP **activé** dans l'interface
- [ ] Test d'envoi réussi
- [ ] Email reçu dans la boîte de réception
- [ ] Envoi visible dans **Emails Envoyés**

---

**Besoin d'aide ?** Consultez `EMAIL-IMPLEMENTATION-GUIDE.md` pour plus de détails.
