# Guide de gestion de la base de données - Webntic CRM

## Vue d'ensemble

Le CRM Webntic utilise un système de stockage clé-valeur (KV) pour persister les données. Ce guide explique comment exporter, importer et gérer votre base de données.

## Structure de la base de données

La base de données contient les entités suivantes :

### Collections principales

| Collection | Description | Clé KV |
|------------|-------------|---------|
| **Users** | Utilisateurs et authentification | `users` |
| **Companies** | Sociétés clientes | `companies` |
| **Contacts** | Contacts associés aux sociétés | `contacts` |
| **Quotes** | Devis | `quotes` |
| **Invoices** | Factures | `invoices` |
| **Services** | Services et offres | `services` |
| **Subscriptions** | Abonnements | `subscriptions` |
| **Payments** | Paiements | `payments` |
| **System Settings** | Configuration système | `system-settings` |

## Export de la base de données

### Via l'interface d'administration

1. Connectez-vous en tant qu'administrateur
2. Accédez à **Base de données** dans le menu
3. Cliquez sur **Exporter maintenant**
4. Un fichier JSON sera téléchargé avec le format : `webntic-crm-export-YYYY-MM-DD.json`

### Structure du fichier d'export

```json
{
  "version": "1.0.0",
  "exportDate": "2024-01-15T10:30:00.000Z",
  "data": {
    "users": [...],
    "companies": [...],
    "contacts": [...],
    "quotes": [...],
    "invoices": [...],
    "services": [...],
    "subscriptions": [...],
    "payments": [...],
    "systemSettings": {...}
  }
}
```

## Import de la base de données

### Via l'interface d'administration

1. Connectez-vous en tant qu'administrateur
2. Accédez à **Base de données** dans le menu
3. Cliquez sur **Sélectionner un fichier**
4. Choisissez votre fichier JSON d'export
5. L'application importera les données et se rechargera automatiquement

⚠️ **Important** : L'import remplace toutes les données existantes. Exportez vos données actuelles avant d'importer.

## Installation locale depuis zéro

### Méthode 1 : Utiliser le template

1. Localisez le fichier `database-template.json` à la racine du projet
2. Démarrez l'application CRM
3. Connectez-vous avec : `admin` / `admin123`
4. Importez le fichier template via le menu **Base de données**
5. Changez les mots de passe par défaut

### Méthode 2 : Utiliser un export existant

1. Obtenez un fichier d'export d'une installation existante
2. Démarrez l'application CRM
3. Au premier démarrage, des utilisateurs de démonstration sont créés
4. Connectez-vous avec : `admin` / `admin123`
5. Importez votre fichier d'export
6. L'application se rechargera avec vos données

## Schéma des données

### User (Utilisateur)

```typescript
{
  id: string
  username: string
  password: string              // ⚠️ Stocké en clair (dev only)
  role: 'admin' | 'client'
  companyId?: string            // Pour les utilisateurs clients
  createdAt: string
}
```

### Company (Société)

```typescript
{
  id: string
  name: string
  address: string
  city: string
  postalCode: string
  country: string
  phone: string
  email: string
  website?: string
  status: 'active' | 'inactive'
  createdAt: string
}
```

### Contact

```typescript
{
  id: string
  companyId: string
  firstName: string
  lastName: string
  email: string
  phone: string
  role: string
  isPrimary: boolean
  createdAt: string
}
```

### Quote (Devis)

```typescript
{
  id: string
  companyId: string
  quoteNumber: string
  date: string
  validUntil: string
  items: Array<{
    description: string
    quantity: number
    unitPrice: number
  }>
  subtotal: number
  tax: number
  total: number
  status: 'draft' | 'sent' | 'accepted' | 'rejected'
  notes?: string
  createdAt: string
}
```

### Invoice (Facture)

```typescript
{
  id: string
  companyId: string
  invoiceNumber: string
  date: string
  dueDate: string
  items: Array<{
    description: string
    quantity: number
    unitPrice: number
  }>
  subtotal: number
  tax: number
  total: number
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
  paidDate?: string
  paymentMethod?: string
  notes?: string
  createdAt: string
}
```

### Service

```typescript
{
  id: string
  name: string
  description: string
  price: number
  billingCycle: 'monthly' | 'quarterly' | 'yearly' | 'one-time'
  status: 'active' | 'inactive'
  createdAt: string
}
```

### Subscription (Abonnement)

```typescript
{
  id: string
  companyId: string
  serviceId: string
  startDate: string
  endDate?: string
  status: 'active' | 'suspended' | 'cancelled'
  autoRenew: boolean
  createdAt: string
}
```

### Payment (Paiement)

```typescript
{
  id: string
  invoiceId: string
  amount: number
  date: string
  method: 'credit_card' | 'bank_transfer' | 'paypal' | 'check' | 'cash'
  reference?: string
  notes?: string
  createdAt: string
}
```

## Sauvegarde et restauration

### Stratégie de sauvegarde recommandée

1. **Quotidienne** : Exportez automatiquement via un script
2. **Avant modifications majeures** : Export manuel
3. **Stockage externe** : Conservez les exports hors de l'application

### Script d'export automatique (exemple)

Vous pouvez créer un script qui automatise l'export via l'API :

```javascript
// Script à exécuter dans la console du navigateur (dev only)
async function autoExport() {
  const { exportDatabase, downloadDatabaseExport } = await import('./lib/database-export')
  const data = await exportDatabase()
  downloadDatabaseExport(data)
}

autoExport()
```

## Réinitialisation de la base de données

⚠️ **DANGER** : Cette action est irréversible !

1. Exportez d'abord vos données (sauvegarde)
2. Accédez à **Base de données** > **Zone dangereuse**
3. Cliquez sur **Effacer toute la base de données**
4. Confirmez l'action
5. L'application se rechargera avec des données vierges

## Migration entre environnements

### Développement → Production

1. Exportez depuis l'environnement de développement
2. Vérifiez les données sensibles (mots de passe, clés API)
3. Nettoyez les données de test si nécessaire
4. Importez dans l'environnement de production
5. Vérifiez les paramètres système

### Production → Développement

1. Exportez depuis la production
2. Anonymisez les données sensibles si requis
3. Importez dans le développement
4. Testez avec des données réelles

## Sécurité

### ⚠️ Avertissements importants

- Les mots de passe sont stockés **en clair** dans cette version de développement
- Ne pas utiliser en production sans chiffrement approprié
- Les fichiers d'export contiennent toutes les données sensibles
- Protégez vos fichiers d'export
- Ne partagez jamais les fichiers d'export publiquement

### Recommandations

1. Changez tous les mots de passe par défaut
2. Utilisez des mots de passe forts
3. Conservez les exports dans un lieu sécurisé
4. Chiffrez les exports si possible
5. Limitez l'accès à la fonction d'export

## Dépannage

### L'import échoue

- Vérifiez que le fichier JSON est valide
- Assurez-vous que la version du fichier est compatible
- Vérifiez la console du navigateur pour les erreurs

### Les données n'apparaissent pas après l'import

- Rafraîchissez la page (Ctrl+F5)
- Vérifiez que l'import s'est terminé sans erreur
- Consultez les logs dans la console

### L'export est vide

- Vérifiez qu'il y a des données dans l'application
- Vérifiez les permissions du navigateur
- Essayez depuis un autre navigateur

## Support

Pour toute question ou problème :

1. Consultez ce guide
2. Vérifiez la console du navigateur pour les erreurs
3. Contactez le support technique

---

**Version du guide** : 1.0.0  
**Dernière mise à jour** : 2024-01-15
