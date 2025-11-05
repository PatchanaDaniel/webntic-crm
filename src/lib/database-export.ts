import { 
  User, 
  Company, 
  Contact, 
  Quote, 
  Invoice, 
  Service, 
  Subscription, 
  Payment, 
  SystemSettings 
} from './types'

export interface DatabaseExport {
  version: string
  exportDate: string
  data: {
    users: User[]
    companies: Company[]
    contacts: Contact[]
    quotes: Quote[]
    invoices: Invoice[]
    services: Service[]
    subscriptions: Subscription[]
    payments: Payment[]
    systemSettings: SystemSettings | null
  }
}

export async function exportDatabase(): Promise<DatabaseExport> {
  const keys = await window.spark.kv.keys()
  
  const data: DatabaseExport = {
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    data: {
      users: [],
      companies: [],
      contacts: [],
      quotes: [],
      invoices: [],
      services: [],
      subscriptions: [],
      payments: [],
      systemSettings: null
    }
  }

  for (const key of keys) {
    const value = await window.spark.kv.get(key)
    
    if (key === 'users') {
      data.data.users = value as User[] || []
    } else if (key === 'companies') {
      data.data.companies = value as Company[] || []
    } else if (key === 'contacts') {
      data.data.contacts = value as Contact[] || []
    } else if (key === 'quotes') {
      data.data.quotes = value as Quote[] || []
    } else if (key === 'invoices') {
      data.data.invoices = value as Invoice[] || []
    } else if (key === 'services') {
      data.data.services = value as Service[] || []
    } else if (key === 'subscriptions') {
      data.data.subscriptions = value as Subscription[] || []
    } else if (key === 'payments') {
      data.data.payments = value as Payment[] || []
    } else if (key === 'system-settings') {
      data.data.systemSettings = value as SystemSettings || null
    }
  }

  return data
}

export async function importDatabase(data: DatabaseExport): Promise<void> {
  await window.spark.kv.set('users', data.data.users)
  await window.spark.kv.set('companies', data.data.companies)
  await window.spark.kv.set('contacts', data.data.contacts)
  await window.spark.kv.set('quotes', data.data.quotes)
  await window.spark.kv.set('invoices', data.data.invoices)
  await window.spark.kv.set('services', data.data.services)
  await window.spark.kv.set('subscriptions', data.data.subscriptions)
  await window.spark.kv.set('payments', data.data.payments)
  
  if (data.data.systemSettings) {
    await window.spark.kv.set('system-settings', data.data.systemSettings)
  }
}

export function downloadDatabaseExport(data: DatabaseExport, filename?: string): void {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  
  const a = document.createElement('a')
  a.href = url
  a.download = filename || `webntic-crm-export-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function clearDatabase(): Promise<void> {
  const keys = await window.spark.kv.keys()
  for (const key of keys) {
    await window.spark.kv.delete(key)
  }
}
