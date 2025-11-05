import { useState } from 'react'
import { User } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { SignOut, Buildings, Users, FileText, CurrencyDollar, Package, Gear } from '@phosphor-icons/react'
import CompaniesView from './CompaniesView'
import ContactsView from './ContactsView'
import QuotesView from './QuotesView'
import InvoicesView from './InvoicesView'
import ServicesView from './ServicesView'
import DashboardOverview from './DashboardOverview'
import SettingsView from './SettingsView'

interface AdminDashboardProps {
  user: User
  onLogout: () => void
}

type View = 'dashboard' | 'companies' | 'contacts' | 'quotes' | 'invoices' | 'services' | 'settings'

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [currentView, setCurrentView] = useState<View>('dashboard')

  const navigation = [
    { id: 'dashboard' as View, label: 'Tableau de bord', icon: Buildings },
    { id: 'companies' as View, label: 'Sociétés', icon: Buildings },
    { id: 'contacts' as View, label: 'Contacts', icon: Users },
    { id: 'quotes' as View, label: 'Devis', icon: FileText },
    { id: 'invoices' as View, label: 'Factures', icon: CurrencyDollar },
    { id: 'services' as View, label: 'Services & Offres', icon: Package },
    { id: 'settings' as View, label: 'Réglages', icon: Gear },
  ]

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
              <p className="text-xs text-muted-foreground">Administration</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              Connecté: <span className="font-medium text-foreground">{user.username}</span>
            </span>
            <Button variant="outline" size="sm" onClick={onLogout}>
              <SignOut className="mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 border-r bg-card min-h-[calc(100vh-4rem)] p-4">
          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    currentView === item.id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon size={20} weight={currentView === item.id ? 'fill' : 'regular'} />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </aside>

        <main className="flex-1 p-6 lg:p-8">
          {currentView === 'dashboard' && <DashboardOverview />}
          {currentView === 'companies' && <CompaniesView />}
          {currentView === 'contacts' && <ContactsView />}
          {currentView === 'quotes' && <QuotesView />}
          {currentView === 'invoices' && <InvoicesView />}
          {currentView === 'services' && <ServicesView />}
          {currentView === 'settings' && <SettingsView />}
        </main>
      </div>
    </div>
  )
}
