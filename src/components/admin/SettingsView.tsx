import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { SystemSettings } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Buildings, Envelope, CreditCard, CheckCircle, XCircle } from '@phosphor-icons/react'
import { testSMTPConnection } from '@/lib/email-service'

const defaultSettings: SystemSettings = {
  company: {
    name: 'Webntic',
    legalName: 'Webntic SARL',
    address: '',
    city: '',
    postalCode: '',
    country: 'Sénégal',
    phone: '',
    email: '',
    website: '',
    taxId: '',
  },
  smtp: {
    enabled: false,
    host: '',
    port: 587,
    secure: true,
    username: '',
    password: '',
    fromEmail: '',
    fromName: 'Webntic CRM',
    renewalReminderDays: [30, 15, 7, 1],
  },
  stripe: {
    enabled: false,
    publicKey: '',
    secretKey: '',
    webhookSecret: '',
  },
  paypal: {
    enabled: false,
    clientId: '',
    clientSecret: '',
    mode: 'sandbox',
  },
  orangeMoney: {
    enabled: false,
    merchantId: '',
    apiKey: '',
    apiSecret: '',
  },
  wave: {
    enabled: false,
    apiKey: '',
    apiSecret: '',
  },
}

export default function SettingsView() {
  const [settings, setSettings] = useKV<SystemSettings>('system-settings', defaultSettings)
  const [isSaving, setIsSaving] = useState(false)
  const [isTestingSMTP, setIsTestingSMTP] = useState(false)

  const currentSettings = settings || defaultSettings

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      toast.success('Paramètres enregistrés avec succès')
      setIsSaving(false)
    }, 500)
  }

  const handleTestSMTP = async () => {
    setIsTestingSMTP(true)
    try {
      const result = await testSMTPConnection(currentSettings)
      if (result.success) {
        toast.success('Connexion SMTP réussie ! Le serveur est prêt à envoyer des emails.')
      } else {
        toast.error(`Test SMTP échoué : ${result.error}`)
      }
    } catch (error) {
      toast.error('Erreur lors du test SMTP')
    } finally {
      setIsTestingSMTP(false)
    }
  }

  const updateCompanySettings = (field: keyof SystemSettings['company'], value: string) => {
    setSettings((current = defaultSettings) => ({
      ...current,
      company: {
        ...current.company,
        [field]: value,
      },
    }))
  }

  const updateSMTPSettings = (field: keyof SystemSettings['smtp'], value: any) => {
    setSettings((current = defaultSettings) => ({
      ...current,
      smtp: {
        ...current.smtp,
        [field]: value,
      },
    }))
  }

  const updateStripeSettings = (field: keyof SystemSettings['stripe'], value: any) => {
    setSettings((current = defaultSettings) => ({
      ...current,
      stripe: {
        ...current.stripe,
        [field]: value,
      },
    }))
  }

  const updatePayPalSettings = (field: keyof SystemSettings['paypal'], value: any) => {
    setSettings((current = defaultSettings) => ({
      ...current,
      paypal: {
        ...current.paypal,
        [field]: value,
      },
    }))
  }

  const updateOrangeMoneySettings = (field: keyof SystemSettings['orangeMoney'], value: any) => {
    setSettings((current = defaultSettings) => ({
      ...current,
      orangeMoney: {
        ...current.orangeMoney,
        [field]: value,
      },
    }))
  }

  const updateWaveSettings = (field: keyof SystemSettings['wave'], value: any) => {
    setSettings((current = defaultSettings) => ({
      ...current,
      wave: {
        ...current.wave,
        [field]: value,
      },
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Réglages</h2>
          <p className="text-muted-foreground mt-1">Gérez les paramètres de votre système</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? 'Enregistrement...' : 'Enregistrer les modifications'}
        </Button>
      </div>

      <Tabs defaultValue="company" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="company">
            <Buildings className="mr-2" size={16} />
            Société
          </TabsTrigger>
          <TabsTrigger value="smtp">
            <Envelope className="mr-2" size={16} />
            SMTP & Rappels
          </TabsTrigger>
          <TabsTrigger value="payments">
            <CreditCard className="mr-2" size={16} />
            Paiements
          </TabsTrigger>
        </TabsList>

        <TabsContent value="company" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations de la société</CardTitle>
              <CardDescription>
                Configurez les informations de votre société qui apparaîtront sur les documents
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company-name">Nom commercial</Label>
                  <Input
                    id="company-name"
                    value={currentSettings.company.name}
                    onChange={(e) => updateCompanySettings('name', e.target.value)}
                    placeholder="Webntic"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-legal-name">Raison sociale</Label>
                  <Input
                    id="company-legal-name"
                    value={currentSettings.company.legalName}
                    onChange={(e) => updateCompanySettings('legalName', e.target.value)}
                    placeholder="Webntic SARL"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="company-address">Adresse</Label>
                <Input
                  id="company-address"
                  value={currentSettings.company.address}
                  onChange={(e) => updateCompanySettings('address', e.target.value)}
                  placeholder="Adresse complète"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company-city">Ville</Label>
                  <Input
                    id="company-city"
                    value={currentSettings.company.city}
                    onChange={(e) => updateCompanySettings('city', e.target.value)}
                    placeholder="Dakar"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-postal">Code postal</Label>
                  <Input
                    id="company-postal"
                    value={currentSettings.company.postalCode}
                    onChange={(e) => updateCompanySettings('postalCode', e.target.value)}
                    placeholder="12345"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-country">Pays</Label>
                  <Input
                    id="company-country"
                    value={currentSettings.company.country}
                    onChange={(e) => updateCompanySettings('country', e.target.value)}
                    placeholder="Sénégal"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company-phone">Téléphone</Label>
                  <Input
                    id="company-phone"
                    value={currentSettings.company.phone}
                    onChange={(e) => updateCompanySettings('phone', e.target.value)}
                    placeholder="+221 XX XXX XX XX"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-email">Email</Label>
                  <Input
                    id="company-email"
                    type="email"
                    value={currentSettings.company.email}
                    onChange={(e) => updateCompanySettings('email', e.target.value)}
                    placeholder="contact@webntic.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company-website">Site web</Label>
                  <Input
                    id="company-website"
                    value={currentSettings.company.website}
                    onChange={(e) => updateCompanySettings('website', e.target.value)}
                    placeholder="https://webntic.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-tax-id">Numéro fiscal / NINEA</Label>
                  <Input
                    id="company-tax-id"
                    value={currentSettings.company.taxId}
                    onChange={(e) => updateCompanySettings('taxId', e.target.value)}
                    placeholder="NINEA"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="smtp" className="space-y-6">
          <Card className="border-blue-300 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-900">✅ Backend Email System Implementé</CardTitle>
              <CardDescription className="text-blue-800">
                Le système d'envoi d'emails est maintenant entièrement fonctionnel ! Configurez vos paramètres SMTP ci-dessous et démarrez le serveur backend (cd backend-example && npm start) pour envoyer de vrais emails.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Configuration SMTP</CardTitle>
                  <CardDescription>
                    Configurez votre serveur SMTP pour l'envoi d'emails automatiques
                  </CardDescription>
                </div>
                {currentSettings.smtp.enabled && (
                  <Button 
                    variant="outline" 
                    onClick={handleTestSMTP}
                    disabled={isTestingSMTP || !currentSettings.smtp.host}
                  >
                    {isTestingSMTP ? 'Test en cours...' : 'Tester la connexion'}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="smtp-enabled">Activer SMTP</Label>
                  <p className="text-sm text-muted-foreground">
                    Activer l'envoi automatique d'emails
                  </p>
                </div>
                <Switch
                  id="smtp-enabled"
                  checked={currentSettings.smtp.enabled}
                  onCheckedChange={(checked) => updateSMTPSettings('enabled', checked)}
                />
              </div>

              {currentSettings.smtp.enabled && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="smtp-host">Hôte SMTP</Label>
                      <Input
                        id="smtp-host"
                        value={currentSettings.smtp.host}
                        onChange={(e) => updateSMTPSettings('host', e.target.value)}
                        placeholder="smtp.example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="smtp-port">Port</Label>
                      <Input
                        id="smtp-port"
                        type="number"
                        value={currentSettings.smtp.port}
                        onChange={(e) => updateSMTPSettings('port', parseInt(e.target.value))}
                        placeholder="587"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="smtp-secure"
                      checked={currentSettings.smtp.secure}
                      onCheckedChange={(checked) => updateSMTPSettings('secure', checked)}
                    />
                    <Label htmlFor="smtp-secure">Connexion sécurisée (TLS/SSL)</Label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="smtp-username">Nom d'utilisateur</Label>
                      <Input
                        id="smtp-username"
                        value={currentSettings.smtp.username}
                        onChange={(e) => updateSMTPSettings('username', e.target.value)}
                        placeholder="user@example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="smtp-password">Mot de passe</Label>
                      <Input
                        id="smtp-password"
                        type="password"
                        value={currentSettings.smtp.password}
                        onChange={(e) => updateSMTPSettings('password', e.target.value)}
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="smtp-from-email">Email expéditeur</Label>
                      <Input
                        id="smtp-from-email"
                        type="email"
                        value={currentSettings.smtp.fromEmail}
                        onChange={(e) => updateSMTPSettings('fromEmail', e.target.value)}
                        placeholder="noreply@webntic.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="smtp-from-name">Nom expéditeur</Label>
                      <Input
                        id="smtp-from-name"
                        value={currentSettings.smtp.fromName}
                        onChange={(e) => updateSMTPSettings('fromName', e.target.value)}
                        placeholder="Webntic CRM"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="smtp-reminder-days">Jours de rappel avant renouvellement</Label>
                    <Input
                      id="smtp-reminder-days"
                      value={currentSettings.smtp.renewalReminderDays.join(', ')}
                      onChange={(e) =>
                        updateSMTPSettings(
                          'renewalReminderDays',
                          e.target.value.split(',').map((n) => parseInt(n.trim())).filter((n) => !isNaN(n))
                        )
                      }
                      placeholder="30, 15, 7, 1"
                    />
                    <p className="text-sm text-muted-foreground">
                      Séparez les jours par des virgules (ex: 30, 15, 7, 1)
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Stripe</CardTitle>
              <CardDescription>
                Configurez votre compte Stripe pour accepter les paiements par carte bancaire
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="stripe-enabled">Activer Stripe</Label>
                  <p className="text-sm text-muted-foreground">
                    Activer les paiements par carte bancaire
                  </p>
                </div>
                <Switch
                  id="stripe-enabled"
                  checked={currentSettings.stripe.enabled}
                  onCheckedChange={(checked) => updateStripeSettings('enabled', checked)}
                />
              </div>

              {currentSettings.stripe.enabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="stripe-public-key">Clé publique</Label>
                    <Input
                      id="stripe-public-key"
                      value={currentSettings.stripe.publicKey}
                      onChange={(e) => updateStripeSettings('publicKey', e.target.value)}
                      placeholder="pk_test_..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stripe-secret-key">Clé secrète</Label>
                    <Input
                      id="stripe-secret-key"
                      type="password"
                      value={currentSettings.stripe.secretKey}
                      onChange={(e) => updateStripeSettings('secretKey', e.target.value)}
                      placeholder="sk_test_..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stripe-webhook-secret">Secret webhook</Label>
                    <Input
                      id="stripe-webhook-secret"
                      type="password"
                      value={currentSettings.stripe.webhookSecret}
                      onChange={(e) => updateStripeSettings('webhookSecret', e.target.value)}
                      placeholder="whsec_..."
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>PayPal</CardTitle>
              <CardDescription>
                Configurez votre compte PayPal pour accepter les paiements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="paypal-enabled">Activer PayPal</Label>
                  <p className="text-sm text-muted-foreground">
                    Activer les paiements PayPal
                  </p>
                </div>
                <Switch
                  id="paypal-enabled"
                  checked={currentSettings.paypal.enabled}
                  onCheckedChange={(checked) => updatePayPalSettings('enabled', checked)}
                />
              </div>

              {currentSettings.paypal.enabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="paypal-mode">Mode</Label>
                    <Select
                      value={currentSettings.paypal.mode}
                      onValueChange={(value: 'sandbox' | 'live') =>
                        updatePayPalSettings('mode', value)
                      }
                    >
                      <SelectTrigger id="paypal-mode">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sandbox">Sandbox (Test)</SelectItem>
                        <SelectItem value="live">Live (Production)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paypal-client-id">Client ID</Label>
                    <Input
                      id="paypal-client-id"
                      value={currentSettings.paypal.clientId}
                      onChange={(e) => updatePayPalSettings('clientId', e.target.value)}
                      placeholder="AXxxx..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paypal-client-secret">Client Secret</Label>
                    <Input
                      id="paypal-client-secret"
                      type="password"
                      value={currentSettings.paypal.clientSecret}
                      onChange={(e) => updatePayPalSettings('clientSecret', e.target.value)}
                      placeholder="EXxxx..."
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Orange Money Sénégal</CardTitle>
              <CardDescription>
                Configurez Orange Money pour accepter les paiements mobiles au Sénégal
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="orangemoney-enabled">Activer Orange Money</Label>
                  <p className="text-sm text-muted-foreground">
                    Activer les paiements Orange Money
                  </p>
                </div>
                <Switch
                  id="orangemoney-enabled"
                  checked={currentSettings.orangeMoney.enabled}
                  onCheckedChange={(checked) => updateOrangeMoneySettings('enabled', checked)}
                />
              </div>

              {currentSettings.orangeMoney.enabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="orangemoney-merchant-id">Merchant ID</Label>
                    <Input
                      id="orangemoney-merchant-id"
                      value={currentSettings.orangeMoney.merchantId}
                      onChange={(e) => updateOrangeMoneySettings('merchantId', e.target.value)}
                      placeholder="Votre Merchant ID"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orangemoney-api-key">Clé API</Label>
                    <Input
                      id="orangemoney-api-key"
                      type="password"
                      value={currentSettings.orangeMoney.apiKey}
                      onChange={(e) => updateOrangeMoneySettings('apiKey', e.target.value)}
                      placeholder="Votre clé API"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orangemoney-api-secret">Secret API</Label>
                    <Input
                      id="orangemoney-api-secret"
                      type="password"
                      value={currentSettings.orangeMoney.apiSecret}
                      onChange={(e) => updateOrangeMoneySettings('apiSecret', e.target.value)}
                      placeholder="Votre secret API"
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Wave</CardTitle>
              <CardDescription>
                Configurez Wave pour accepter les paiements mobiles
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="wave-enabled">Activer Wave</Label>
                  <p className="text-sm text-muted-foreground">
                    Activer les paiements Wave
                  </p>
                </div>
                <Switch
                  id="wave-enabled"
                  checked={currentSettings.wave.enabled}
                  onCheckedChange={(checked) => updateWaveSettings('enabled', checked)}
                />
              </div>

              {currentSettings.wave.enabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="wave-api-key">Clé API</Label>
                    <Input
                      id="wave-api-key"
                      type="password"
                      value={currentSettings.wave.apiKey}
                      onChange={(e) => updateWaveSettings('apiKey', e.target.value)}
                      placeholder="Votre clé API Wave"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wave-api-secret">Secret API</Label>
                    <Input
                      id="wave-api-secret"
                      type="password"
                      value={currentSettings.wave.apiSecret}
                      onChange={(e) => updateWaveSettings('apiSecret', e.target.value)}
                      placeholder="Votre secret API Wave"
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
