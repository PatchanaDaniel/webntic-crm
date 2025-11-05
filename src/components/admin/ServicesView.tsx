import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Service, Subscription, Company } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Pencil, Trash, Package } from '@phosphor-icons/react'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from 'sonner'

export default function ServicesView() {
  const [services, setServices] = useKV<Service[]>('services', [])
  const [subscriptions, setSubscriptions] = useKV<Subscription[]>('subscriptions', [])
  const [companies] = useKV<Company[]>('companies', [])
  const [isServiceDialogOpen, setIsServiceDialogOpen] = useState(false)
  const [isSubscriptionDialogOpen, setIsSubscriptionDialogOpen] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null)

  const [serviceFormData, setServiceFormData] = useState<Omit<Service, 'id' | 'createdAt'>>({
    name: '',
    description: '',
    price: 0,
    billingCycle: 'monthly',
    status: 'active',
  })

  const [subscriptionFormData, setSubscriptionFormData] = useState<Omit<Subscription, 'id' | 'createdAt'>>({
    companyId: '',
    serviceId: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: undefined,
    status: 'active',
    autoRenew: true,
  })

  const handleOpenServiceDialog = (service?: Service) => {
    if (service) {
      setEditingService(service)
      setServiceFormData(service)
    } else {
      setEditingService(null)
      setServiceFormData({
        name: '',
        description: '',
        price: 0,
        billingCycle: 'monthly',
        status: 'active',
      })
    }
    setIsServiceDialogOpen(true)
  }

  const handleOpenSubscriptionDialog = (subscription?: Subscription) => {
    if (subscription) {
      setEditingSubscription(subscription)
      setSubscriptionFormData(subscription)
    } else {
      setEditingSubscription(null)
      setSubscriptionFormData({
        companyId: '',
        serviceId: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: undefined,
        status: 'active',
        autoRenew: true,
      })
    }
    setIsSubscriptionDialogOpen(true)
  }

  const handleServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    setServices((current) => {
      const updated = current || []
      if (editingService) {
        return updated.map((s) =>
          s.id === editingService.id ? { ...serviceFormData, id: s.id, createdAt: s.createdAt } : s
        )
      } else {
        return [
          ...updated,
          {
            ...serviceFormData,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
          },
        ]
      }
    })

    toast.success(editingService ? 'Service mis à jour' : 'Service créé')
    setIsServiceDialogOpen(false)
  }

  const handleSubscriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    setSubscriptions((current) => {
      const updated = current || []
      if (editingSubscription) {
        return updated.map((s) =>
          s.id === editingSubscription.id ? { ...subscriptionFormData, id: s.id, createdAt: s.createdAt } : s
        )
      } else {
        return [
          ...updated,
          {
            ...subscriptionFormData,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
          },
        ]
      }
    })

    toast.success(editingSubscription ? 'Abonnement mis à jour' : 'Abonnement créé')
    setIsSubscriptionDialogOpen(false)
  }

  const handleDeleteService = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce service ?')) {
      setServices((current) => (current || []).filter((s) => s.id !== id))
      toast.success('Service supprimé')
    }
  }

  const handleDeleteSubscription = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet abonnement ?')) {
      setSubscriptions((current) => (current || []).filter((s) => s.id !== id))
      toast.success('Abonnement supprimé')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-1">Gestion des Services & Offres</h2>
        <p className="text-muted-foreground">Gérez votre catalogue de services et les abonnements clients</p>
      </div>

      <Tabs defaultValue="services" className="space-y-6">
        <TabsList>
          <TabsTrigger value="services">Catalogue de Services</TabsTrigger>
          <TabsTrigger value="subscriptions">Abonnements Clients</TabsTrigger>
        </TabsList>

        <TabsContent value="services" className="space-y-6">
          <div className="flex justify-end">
            <Dialog open={isServiceDialogOpen} onOpenChange={setIsServiceDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenServiceDialog()}>
                  <Plus className="mr-2" />
                  Nouveau Service
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingService ? 'Modifier le Service' : 'Nouveau Service'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleServiceSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom du service *</Label>
                    <Input
                      id="name"
                      value={serviceFormData.name}
                      onChange={(e) => setServiceFormData({ ...serviceFormData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={serviceFormData.description}
                      onChange={(e) => setServiceFormData({ ...serviceFormData, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Prix *</Label>
                      <Input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={serviceFormData.price}
                        onChange={(e) => setServiceFormData({ ...serviceFormData, price: parseFloat(e.target.value) })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="billingCycle">Cycle de facturation</Label>
                      <Select
                        value={serviceFormData.billingCycle}
                        onValueChange={(value: Service['billingCycle']) => setServiceFormData({ ...serviceFormData, billingCycle: value })}
                      >
                        <SelectTrigger id="billingCycle">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monthly">Mensuel</SelectItem>
                          <SelectItem value="quarterly">Trimestriel</SelectItem>
                          <SelectItem value="yearly">Annuel</SelectItem>
                          <SelectItem value="one-time">Unique</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="serviceStatus">Statut</Label>
                      <Select
                        value={serviceFormData.status}
                        onValueChange={(value: 'active' | 'inactive') => setServiceFormData({ ...serviceFormData, status: value })}
                      >
                        <SelectTrigger id="serviceStatus">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Actif</SelectItem>
                          <SelectItem value="inactive">Inactif</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsServiceDialogOpen(false)}>
                      Annuler
                    </Button>
                    <Button type="submit">
                      {editingService ? 'Mettre à jour' : 'Créer'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services && services.length > 0 ? (
              services.map((service) => (
                <Card key={service.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Package size={24} className="text-primary" weight="fill" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{service.name}</CardTitle>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                              service.status === 'active'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {service.status === 'active' ? 'Actif' : 'Inactif'}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenServiceDialog(service)}
                        >
                          <Pencil size={16} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteService(service.id)}
                        >
                          <Trash size={16} />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{service.description}</p>
                    <div className="pt-3 border-t">
                      <p className="text-2xl font-bold text-primary">{service.price.toFixed(2)} €</p>
                      <p className="text-xs text-muted-foreground">
                        {service.billingCycle === 'monthly' && 'Par mois'}
                        {service.billingCycle === 'quarterly' && 'Par trimestre'}
                        {service.billingCycle === 'yearly' && 'Par an'}
                        {service.billingCycle === 'one-time' && 'Paiement unique'}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-full">
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">Aucun service. Créez-en un pour commencer.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="subscriptions" className="space-y-6">
          <div className="flex justify-end">
            <Dialog open={isSubscriptionDialogOpen} onOpenChange={setIsSubscriptionDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenSubscriptionDialog()}>
                  <Plus className="mr-2" />
                  Nouvel Abonnement
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingSubscription ? 'Modifier l\'Abonnement' : 'Nouvel Abonnement'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubscriptionSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="subCompanyId">Client *</Label>
                      <Select
                        value={subscriptionFormData.companyId}
                        onValueChange={(value) => setSubscriptionFormData({ ...subscriptionFormData, companyId: value })}
                        required
                      >
                        <SelectTrigger id="subCompanyId">
                          <SelectValue placeholder="Sélectionner un client" />
                        </SelectTrigger>
                        <SelectContent>
                          {companies?.map((company) => (
                            <SelectItem key={company.id} value={company.id}>
                              {company.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="serviceId">Service *</Label>
                      <Select
                        value={subscriptionFormData.serviceId}
                        onValueChange={(value) => setSubscriptionFormData({ ...subscriptionFormData, serviceId: value })}
                        required
                      >
                        <SelectTrigger id="serviceId">
                          <SelectValue placeholder="Sélectionner un service" />
                        </SelectTrigger>
                        <SelectContent>
                          {services?.map((service) => (
                            <SelectItem key={service.id} value={service.id}>
                              {service.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="startDate">Date de début</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={subscriptionFormData.startDate}
                        onChange={(e) => setSubscriptionFormData({ ...subscriptionFormData, startDate: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endDate">Date de fin</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={subscriptionFormData.endDate || ''}
                        onChange={(e) => setSubscriptionFormData({ ...subscriptionFormData, endDate: e.target.value || undefined })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subStatus">Statut</Label>
                      <Select
                        value={subscriptionFormData.status}
                        onValueChange={(value: Subscription['status']) => setSubscriptionFormData({ ...subscriptionFormData, status: value })}
                      >
                        <SelectTrigger id="subStatus">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Actif</SelectItem>
                          <SelectItem value="suspended">Suspendu</SelectItem>
                          <SelectItem value="cancelled">Annulé</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center space-x-2 pt-8">
                      <Checkbox
                        id="autoRenew"
                        checked={subscriptionFormData.autoRenew}
                        onCheckedChange={(checked) =>
                          setSubscriptionFormData({ ...subscriptionFormData, autoRenew: checked as boolean })
                        }
                      />
                      <Label htmlFor="autoRenew" className="cursor-pointer">
                        Renouvellement automatique
                      </Label>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsSubscriptionDialogOpen(false)}>
                      Annuler
                    </Button>
                    <Button type="submit">
                      {editingSubscription ? 'Mettre à jour' : 'Créer'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Date de début</TableHead>
                  <TableHead>Date de fin</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Renouvellement</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptions && subscriptions.length > 0 ? (
                  subscriptions.map((subscription) => {
                    const company = companies?.find((c) => c.id === subscription.companyId)
                    const service = services?.find((s) => s.id === subscription.serviceId)
                    return (
                      <TableRow key={subscription.id}>
                        <TableCell className="font-medium">{company?.name || 'N/A'}</TableCell>
                        <TableCell>{service?.name || 'N/A'}</TableCell>
                        <TableCell>{new Date(subscription.startDate).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell>
                          {subscription.endDate ? new Date(subscription.endDate).toLocaleDateString('fr-FR') : '-'}
                        </TableCell>
                        <TableCell>
                          <SubscriptionStatusBadge status={subscription.status} />
                        </TableCell>
                        <TableCell>
                          {subscription.autoRenew ? (
                            <span className="text-green-600">Oui</span>
                          ) : (
                            <span className="text-gray-600">Non</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleOpenSubscriptionDialog(subscription)}
                            >
                              <Pencil size={16} />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteSubscription(subscription.id)}
                            >
                              <Trash size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      Aucun abonnement. Créez-en un pour commencer.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function SubscriptionStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    suspended: 'bg-yellow-100 text-yellow-700',
    cancelled: 'bg-gray-100 text-gray-700',
  }

  const labels: Record<string, string> = {
    active: 'Actif',
    suspended: 'Suspendu',
    cancelled: 'Annulé',
  }

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.active}`}>
      {labels[status] || status}
    </span>
  )
}
