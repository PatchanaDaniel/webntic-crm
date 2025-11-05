import { useKV } from '@github/spark/hooks'
import { Company, Invoice, Quote, Subscription } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Buildings, Users, FileText, CurrencyDollar, Package, TrendUp } from '@phosphor-icons/react'

export default function DashboardOverview() {
  const [companies] = useKV<Company[]>('companies', [])
  const [invoices] = useKV<Invoice[]>('invoices', [])
  const [quotes] = useKV<Quote[]>('quotes', [])
  const [subscriptions] = useKV<Subscription[]>('subscriptions', [])

  const activeCompanies = companies?.filter((c) => c.status === 'active').length || 0
  const pendingInvoices = invoices?.filter((i) => i.status === 'sent' || i.status === 'overdue').length || 0
  const totalRevenue = invoices?.filter((i) => i.status === 'paid').reduce((sum, inv) => sum + inv.total, 0) || 0
  const activeQuotes = quotes?.filter((q) => q.status === 'sent').length || 0
  const activeSubscriptions = subscriptions?.filter((s) => s.status === 'active').length || 0

  const stats = [
    {
      title: 'Sociétés Actives',
      value: activeCompanies,
      icon: Buildings,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Factures en Attente',
      value: pendingInvoices,
      icon: CurrencyDollar,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Chiffre d\'Affaires',
      value: `${totalRevenue.toFixed(2)} €`,
      icon: TrendUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Devis Actifs',
      value: activeQuotes,
      icon: FileText,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Abonnements',
      value: activeSubscriptions,
      icon: Package,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
    },
  ]

  const recentInvoices = invoices?.slice(-5).reverse() || []
  const recentQuotes = quotes?.slice(-5).reverse() || []

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-1">Tableau de Bord</h2>
        <p className="text-muted-foreground">Vue d'ensemble de votre activité</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={stat.color} size={20} weight="fill" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Factures Récentes</CardTitle>
          </CardHeader>
          <CardContent>
            {recentInvoices.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune facture</p>
            ) : (
              <div className="space-y-3">
                {recentInvoices.map((invoice) => {
                  const company = companies?.find((c) => c.id === invoice.companyId)
                  return (
                    <div key={invoice.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                      <div>
                        <p className="font-medium">{invoice.invoiceNumber}</p>
                        <p className="text-sm text-muted-foreground">{company?.name || 'N/A'}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{invoice.total.toFixed(2)} €</p>
                        <StatusBadge status={invoice.status} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Devis Récents</CardTitle>
          </CardHeader>
          <CardContent>
            {recentQuotes.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun devis</p>
            ) : (
              <div className="space-y-3">
                {recentQuotes.map((quote) => {
                  const company = companies?.find((c) => c.id === quote.companyId)
                  return (
                    <div key={quote.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                      <div>
                        <p className="font-medium">{quote.quoteNumber}</p>
                        <p className="text-sm text-muted-foreground">{company?.name || 'N/A'}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{quote.total.toFixed(2)} €</p>
                        <StatusBadge status={quote.status} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700',
    sent: 'bg-blue-100 text-blue-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    paid: 'bg-green-100 text-green-700',
    overdue: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-700',
  }

  const labels: Record<string, string> = {
    draft: 'Brouillon',
    sent: 'Envoyé',
    accepted: 'Accepté',
    rejected: 'Refusé',
    paid: 'Payé',
    overdue: 'En retard',
    cancelled: 'Annulé',
  }

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.draft}`}>
      {labels[status] || status}
    </span>
  )
}
