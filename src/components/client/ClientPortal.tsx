import { useKV } from '@github/spark/hooks'
import { User, Company, Invoice, Quote, Subscription, Service } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { SignOut, Package, FileText, CurrencyDollar, CheckCircle } from '@phosphor-icons/react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useState } from 'react'

interface ClientPortalProps {
  user: User
  onLogout: () => void
}

export default function ClientPortal({ user, onLogout }: ClientPortalProps) {
  const [companies] = useKV<Company[]>('companies', [])
  const [invoices, setInvoices] = useKV<Invoice[]>('invoices', [])
  const [quotes] = useKV<Quote[]>('quotes', [])
  const [subscriptions] = useKV<Subscription[]>('subscriptions', [])
  const [services] = useKV<Service[]>('services', [])
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<string>('')

  const company = companies?.find((c) => c.id === user.companyId)
  const clientInvoices = invoices?.filter((inv) => inv.companyId === user.companyId) || []
  const clientQuotes = quotes?.filter((q) => q.companyId === user.companyId) || []
  const clientSubscriptions = subscriptions?.filter((s) => s.companyId === user.companyId) || []

  const handlePaymentSubmit = () => {
    if (!selectedInvoice || !paymentMethod) {
      toast.error('Veuillez sélectionner un moyen de paiement')
      return
    }

    setInvoices((current) => {
      return (current || []).map((inv) =>
        inv.id === selectedInvoice.id
          ? {
              ...inv,
              status: 'paid' as const,
              paidDate: new Date().toISOString().split('T')[0],
              paymentMethod,
            }
          : inv
      )
    })

    toast.success('Paiement effectué avec succès')
    setPaymentDialogOpen(false)
    setSelectedInvoice(null)
    setPaymentMethod('')
  }

  const openPaymentDialog = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setPaymentDialogOpen(true)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-card shadow-sm">
        <div className="flex h-16 items-center gap-4 px-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-lg font-bold text-primary-foreground">W</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Webntic CRM</h1>
              <p className="text-xs text-muted-foreground">Portail Client</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">{company?.name || 'Client'}</p>
              <p className="text-xs text-muted-foreground">{user.username}</p>
            </div>
            <Button variant="outline" size="sm" onClick={onLogout}>
              <SignOut className="mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="container max-w-7xl mx-auto p-6 lg:p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight mb-1">Bienvenue</h2>
          <p className="text-muted-foreground">
            Consultez vos services, factures et devis
          </p>
        </div>

        <Tabs defaultValue="services" className="space-y-6">
          <TabsList>
            <TabsTrigger value="services">
              <Package className="mr-2" size={18} />
              Mes Services
            </TabsTrigger>
            <TabsTrigger value="invoices">
              <CurrencyDollar className="mr-2" size={18} />
              Factures
            </TabsTrigger>
            <TabsTrigger value="quotes">
              <FileText className="mr-2" size={18} />
              Devis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="services" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Services Souscrits</CardTitle>
              </CardHeader>
              <CardContent>
                {clientSubscriptions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Aucun service souscrit
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {clientSubscriptions.map((subscription) => {
                      const service = services?.find((s) => s.id === subscription.serviceId)
                      return (
                        <Card key={subscription.id} className="border-2">
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Package size={24} className="text-primary" weight="fill" />
                                <CardTitle className="text-lg">{service?.name || 'N/A'}</CardTitle>
                              </div>
                              <SubscriptionStatusBadge status={subscription.status} />
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground">
                              {service?.description || 'Aucune description'}
                            </p>
                            <div className="pt-3 border-t space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Prix:</span>
                                <span className="font-medium">{service?.price.toFixed(2)} €</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Cycle:</span>
                                <span className="font-medium">
                                  {service?.billingCycle === 'monthly' && 'Mensuel'}
                                  {service?.billingCycle === 'quarterly' && 'Trimestriel'}
                                  {service?.billingCycle === 'yearly' && 'Annuel'}
                                  {service?.billingCycle === 'one-time' && 'Unique'}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Début:</span>
                                <span className="font-medium">
                                  {new Date(subscription.startDate).toLocaleDateString('fr-FR')}
                                </span>
                              </div>
                              {subscription.endDate && (
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">Fin:</span>
                                  <span className="font-medium">
                                    {new Date(subscription.endDate).toLocaleDateString('fr-FR')}
                                  </span>
                                </div>
                              )}
                              {subscription.autoRenew && (
                                <div className="flex items-center gap-2 text-sm text-green-600 pt-2">
                                  <CheckCircle size={16} weight="fill" />
                                  <span>Renouvellement automatique</span>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="invoices" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Mes Factures</CardTitle>
              </CardHeader>
              <CardContent>
                {clientInvoices.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Aucune facture
                  </p>
                ) : (
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>N° Facture</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Échéance</TableHead>
                          <TableHead>Montant</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {clientInvoices.map((invoice) => (
                          <TableRow key={invoice.id}>
                            <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                            <TableCell>{new Date(invoice.date).toLocaleDateString('fr-FR')}</TableCell>
                            <TableCell>{new Date(invoice.dueDate).toLocaleDateString('fr-FR')}</TableCell>
                            <TableCell className="font-medium">{invoice.total.toFixed(2)} €</TableCell>
                            <TableCell>
                              <InvoiceStatusBadge status={invoice.status} />
                            </TableCell>
                            <TableCell className="text-right">
                              {(invoice.status === 'sent' || invoice.status === 'overdue') && (
                                <Button
                                  size="sm"
                                  className="bg-accent hover:bg-accent/90"
                                  onClick={() => openPaymentDialog(invoice)}
                                >
                                  Payer
                                </Button>
                              )}
                              {invoice.status === 'paid' && (
                                <span className="text-sm text-muted-foreground">Payée</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="quotes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Mes Devis</CardTitle>
              </CardHeader>
              <CardContent>
                {clientQuotes.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Aucun devis
                  </p>
                ) : (
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>N° Devis</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Valide jusqu'au</TableHead>
                          <TableHead>Montant</TableHead>
                          <TableHead>Statut</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {clientQuotes.map((quote) => (
                          <TableRow key={quote.id}>
                            <TableCell className="font-medium">{quote.quoteNumber}</TableCell>
                            <TableCell>{new Date(quote.date).toLocaleDateString('fr-FR')}</TableCell>
                            <TableCell>{new Date(quote.validUntil).toLocaleDateString('fr-FR')}</TableCell>
                            <TableCell className="font-medium">{quote.total.toFixed(2)} €</TableCell>
                            <TableCell>
                              <QuoteStatusBadge status={quote.status} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Effectuer un Paiement</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedInvoice && (
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Facture:</span>
                  <span className="font-medium">{selectedInvoice.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Montant à payer:</span>
                  <span className="text-xl font-bold">{selectedInvoice.total.toFixed(2)} €</span>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Méthode de paiement</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger id="paymentMethod">
                  <SelectValue placeholder="Sélectionner un moyen de paiement" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit_card">Carte bancaire</SelectItem>
                  <SelectItem value="bank_transfer">Virement bancaire</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="check">Chèque</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handlePaymentSubmit} className="bg-accent hover:bg-accent/90">
                Confirmer le paiement
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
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

function InvoiceStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    sent: 'bg-blue-100 text-blue-700',
    paid: 'bg-green-100 text-green-700',
    overdue: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-700',
  }

  const labels: Record<string, string> = {
    draft: 'Brouillon',
    sent: 'Envoyée',
    paid: 'Payée',
    overdue: 'En retard',
    cancelled: 'Annulée',
  }

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.draft}`}>
      {labels[status] || status}
    </span>
  )
}

function QuoteStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    sent: 'bg-blue-100 text-blue-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  }

  const labels: Record<string, string> = {
    draft: 'Brouillon',
    sent: 'Envoyé',
    accepted: 'Accepté',
    rejected: 'Refusé',
  }

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.draft}`}>
      {labels[status] || status}
    </span>
  )
}
