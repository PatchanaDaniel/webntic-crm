export interface Company {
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

export interface Contact {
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

export interface QuoteItem {
  description: string
  quantity: number
  unitPrice: number
}

export interface Quote {
  id: string
  companyId: string
  quoteNumber: string
  date: string
  validUntil: string
  items: QuoteItem[]
  subtotal: number
  tax: number
  total: number
  status: 'draft' | 'sent' | 'accepted' | 'rejected'
  notes?: string
  createdAt: string
}

export interface InvoiceItem {
  description: string
  quantity: number
  unitPrice: number
}

export interface Invoice {
  id: string
  companyId: string
  invoiceNumber: string
  date: string
  dueDate: string
  items: InvoiceItem[]
  subtotal: number
  tax: number
  total: number
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
  paidDate?: string
  paymentMethod?: string
  notes?: string
  createdAt: string
}

export interface Service {
  id: string
  name: string
  description: string
  price: number
  billingCycle: 'monthly' | 'quarterly' | 'yearly' | 'one-time'
  status: 'active' | 'inactive'
  createdAt: string
}

export interface Subscription {
  id: string
  companyId: string
  serviceId: string
  startDate: string
  endDate?: string
  status: 'active' | 'suspended' | 'cancelled'
  autoRenew: boolean
  createdAt: string
}

export interface Payment {
  id: string
  invoiceId: string
  amount: number
  date: string
  method: 'credit_card' | 'bank_transfer' | 'paypal' | 'check' | 'cash'
  reference?: string
  notes?: string
  createdAt: string
}

export type UserRole = 'admin' | 'client'

export interface User {
  id: string
  username: string
  password: string
  role: UserRole
  companyId?: string
  createdAt: string
}

export interface CompanySettings {
  name: string
  legalName: string
  address: string
  city: string
  postalCode: string
  country: string
  phone: string
  email: string
  website: string
  taxId: string
  logo?: string
}

export interface SMTPSettings {
  enabled: boolean
  host: string
  port: number
  secure: boolean
  username: string
  password: string
  fromEmail: string
  fromName: string
  renewalReminderDays: number[]
}

export interface StripeSettings {
  enabled: boolean
  publicKey: string
  secretKey: string
  webhookSecret: string
}

export interface PayPalSettings {
  enabled: boolean
  clientId: string
  clientSecret: string
  mode: 'sandbox' | 'live'
}

export interface OrangeMoneySettings {
  enabled: boolean
  merchantId: string
  apiKey: string
  apiSecret: string
}

export interface WaveSettings {
  enabled: boolean
  apiKey: string
  apiSecret: string
}

export interface SystemSettings {
  company: CompanySettings
  smtp: SMTPSettings
  stripe: StripeSettings
  paypal: PayPalSettings
  orangeMoney: OrangeMoneySettings
  wave: WaveSettings
}

export interface EmailLog {
  id: string
  type: 'quote' | 'invoice'
  documentNumber: string
  recipientEmail: string
  recipientName: string
  subject: string
  sentAt: string
  status: 'success' | 'failed'
  errorMessage?: string
}

export interface EmailTemplate {
  id: string
  name: string
  type: 'quote' | 'invoice'
  subject: string
  headerColor: string
  headerGradientStart: string
  headerGradientEnd: string
  title: string
  greeting: string
  bodyText: string
  footerText: string
  showNotes: boolean
  showCompanyInfo: boolean
  buttonColor: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}
