import { SystemSettings, EmailLog, EmailTemplate } from './types'

interface EmailPayload {
  to: string
  subject: string
  documentNumber: string
  documentType: 'quote' | 'invoice'
  companyName: string
  items: Array<{ description: string; quantity: number; unitPrice: number }>
  subtotal: number
  tax: number
  total: number
  notes?: string
  template?: EmailTemplate
}

interface BulkEmailPayload {
  emails: Array<{
    to: string
    subject: string
    documentNumber: string
    documentType: 'quote' | 'invoice'
    companyName: string
    items: Array<{ description: string; quantity: number; unitPrice: number }>
    subtotal: number
    tax: number
    total: number
    notes?: string
    template?: EmailTemplate
  }>
}

interface EmailHistoryItem {
  timestamp: string
  to: string
  subject: string
  status: 'success' | 'failed'
  error?: string
  messageId?: string
}

interface EmailStats {
  total: number
  last24h: number
  successful: number
  failed: number
  queueSize: number
  rateLimitActive: number
}

const API_BASE_URL = 'http://localhost:3001'

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export async function sendEmail(
  payload: EmailPayload,
  settings: SystemSettings
): Promise<{ success: boolean; error?: string; messageId?: string }> {
  if (!settings.smtp.enabled) {
    return { 
      success: false, 
      error: 'Service SMTP non activé. Activez-le dans les Réglages.' 
    }
  }

  if (!settings.smtp.host || !settings.smtp.username || !settings.smtp.password) {
    return { 
      success: false, 
      error: 'Configuration SMTP incomplète. Vérifiez les paramètres SMTP dans les Réglages.' 
    }
  }

  if (!settings.smtp.fromEmail || !settings.smtp.fromName) {
    return { 
      success: false, 
      error: 'Email expéditeur non configuré dans les Réglages.' 
    }
  }

  if (!validateEmail(payload.to)) {
    return {
      success: false,
      error: 'Adresse email destinataire invalide.'
    }
  }

  if (!validateEmail(settings.smtp.fromEmail)) {
    return {
      success: false,
      error: 'Adresse email expéditeur invalide.'
    }
  }

  try {
    const htmlContent = generateEmailHTML(payload)
    
    const emailData = {
      from: {
        email: settings.smtp.fromEmail,
        name: settings.smtp.fromName,
      },
      to: payload.to,
      subject: payload.subject,
      html: htmlContent,
      smtp: {
        host: settings.smtp.host,
        port: settings.smtp.port,
        secure: settings.smtp.secure,
        username: settings.smtp.username,
        password: settings.smtp.password,
      },
    }

    console.log('📧 Envoi email via SMTP:', {
      to: emailData.to,
      from: `${emailData.from.name} <${emailData.from.email}>`,
      subject: emailData.subject,
      smtp: `${emailData.smtp.host}:${emailData.smtp.port}`,
    })

    const response = await fetch(`${API_BASE_URL}/api/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailData),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || 'Erreur lors de l\'envoi de l\'email')
    }

    const result = await response.json()
    
    if (result.success) {
      console.log('✅ Email envoyé avec succès:', result.messageId)
      return { success: true, messageId: result.messageId }
    } else {
      throw new Error(result.error || 'Erreur inconnue')
    }
  } catch (error) {
    console.error('❌ Erreur envoi email:', error)
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return {
        success: false,
        error: 'API d\'envoi d\'email non disponible. Le serveur backend doit être démarré (cd backend-example && npm start).',
      }
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue lors de l\'envoi',
    }
  }
}

export async function sendBulkEmails(
  payload: BulkEmailPayload,
  settings: SystemSettings
): Promise<{ success: boolean; error?: string; results?: any }> {
  if (!settings.smtp.enabled) {
    return { 
      success: false, 
      error: 'Service SMTP non activé. Activez-le dans les Réglages.' 
    }
  }

  if (!settings.smtp.host || !settings.smtp.username || !settings.smtp.password) {
    return { 
      success: false, 
      error: 'Configuration SMTP incomplète. Vérifiez les paramètres SMTP dans les Réglages.' 
    }
  }

  try {
    const emailsData = payload.emails.map(email => ({
      from: {
        email: settings.smtp.fromEmail,
        name: settings.smtp.fromName,
      },
      to: email.to,
      subject: email.subject,
      html: generateEmailHTML(email),
      smtp: {
        host: settings.smtp.host,
        port: settings.smtp.port,
        secure: settings.smtp.secure,
        username: settings.smtp.username,
        password: settings.smtp.password,
      },
    }))

    console.log(`📧 Envoi bulk de ${emailsData.length} emails...`)

    const response = await fetch(`${API_BASE_URL}/api/send-bulk-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ emails: emailsData }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || 'Erreur lors de l\'envoi des emails')
    }

    const result = await response.json()
    
    if (result.success) {
      console.log(`✅ ${result.successful}/${result.total} emails envoyés`)
      return { success: true, results: result }
    } else {
      throw new Error(result.error || 'Erreur inconnue')
    }
  } catch (error) {
    console.error('❌ Erreur envoi bulk:', error)
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return {
        success: false,
        error: 'API d\'envoi d\'email non disponible. Le serveur backend doit être démarré.',
      }
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue lors de l\'envoi',
    }
  }
}

export async function testSMTPConnection(
  settings: SystemSettings
): Promise<{ success: boolean; error?: string }> {
  if (!settings.smtp.host || !settings.smtp.username || !settings.smtp.password) {
    return { 
      success: false, 
      error: 'Configuration SMTP incomplète.' 
    }
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/test-smtp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        smtp: {
          host: settings.smtp.host,
          port: settings.smtp.port,
          secure: settings.smtp.secure,
          username: settings.smtp.username,
          password: settings.smtp.password,
        }
      }),
    })

    const result = await response.json()
    
    if (result.success) {
      return { success: true }
    } else {
      return { success: false, error: result.error }
    }
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return {
        success: false,
        error: 'Serveur backend non disponible.',
      }
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erreur de connexion',
    }
  }
}

export async function getEmailHistory(limit: number = 100): Promise<EmailHistoryItem[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/email-history?limit=${limit}`)
    
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération de l\'historique')
    }

    const result = await response.json()
    return result.history || []
  } catch (error) {
    console.error('❌ Erreur récupération historique:', error)
    return []
  }
}

export async function getEmailStats(): Promise<EmailStats | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/email-stats`)
    
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des statistiques')
    }

    const result = await response.json()
    return result.stats || null
  } catch (error) {
    console.error('❌ Erreur récupération stats:', error)
    return null
  }
}

function generateEmailHTML(payload: EmailPayload): string {
  const template = payload.template
  
  const gradientStart = template?.headerGradientStart || '#667eea'
  const gradientEnd = template?.headerGradientEnd || '#764ba2'
  const buttonColor = template?.buttonColor || '#667eea'
  const title = template?.title || (payload.documentType === 'quote' ? 'Nouveau Devis' : 'Nouvelle Facture')
  
  const greeting = (template?.greeting || 'Bonjour {COMPANY_NAME},')
    .replace('{COMPANY_NAME}', payload.companyName)
    .replace('{QUOTE_NUMBER}', payload.documentNumber)
    .replace('{INVOICE_NUMBER}', payload.documentNumber)
    .replace('{TOTAL}', payload.total.toFixed(2))
    .replace('{DATE}', new Date().toLocaleDateString('fr-FR'))
  
  const bodyText = (template?.bodyText || (payload.documentType === 'quote' 
    ? 'Veuillez trouver ci-dessous le détail de votre devis :' 
    : 'Veuillez trouver ci-dessous le détail de votre facture :'))
    .replace('{COMPANY_NAME}', payload.companyName)
    .replace('{QUOTE_NUMBER}', payload.documentNumber)
    .replace('{INVOICE_NUMBER}', payload.documentNumber)
    .replace('{TOTAL}', payload.total.toFixed(2))
    .replace('{DATE}', new Date().toLocaleDateString('fr-FR'))
  
  const footerText = (template?.footerText || (payload.documentType === 'quote'
    ? 'Si vous avez des questions concernant ce devis, n\'hésitez pas à nous contacter.\n\nCordialement,\nL\'équipe Webntic'
    : 'Merci pour votre confiance.\n\nCordialement,\nL\'équipe Webntic'))
    .replace('{COMPANY_NAME}', payload.companyName)
    .replace('{QUOTE_NUMBER}', payload.documentNumber)
    .replace('{INVOICE_NUMBER}', payload.documentNumber)
    .replace('{TOTAL}', payload.total.toFixed(2))
    .replace('{DATE}', new Date().toLocaleDateString('fr-FR'))
  
  const showNotes = template?.showNotes !== false
  
  const itemsHTML = payload.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${item.description}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${item.unitPrice.toFixed(2)} €</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: 600;">${(item.quantity * item.unitPrice).toFixed(2)} €</td>
    </tr>
  `
    )
    .join('')

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <div style="background: linear-gradient(135deg, ${gradientStart} 0%, ${gradientEnd} 100%); padding: 40px 20px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700;">
        ${title}
      </h1>
      <p style="color: #e0e7ff; margin: 10px 0 0 0; font-size: 16px;">
        ${payload.documentNumber}
      </p>
    </div>
    
    <div style="padding: 40px 30px;">
      <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0; white-space: pre-line;">
        ${greeting}
      </p>
      
      <p style="color: #6b7280; font-size: 15px; line-height: 1.6; margin: 0 0 30px 0; white-space: pre-line;">
        ${bodyText}
      </p>
      
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
        <thead>
          <tr style="background-color: #f3f4f6;">
            <th style="padding: 12px; text-align: left; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">Description</th>
            <th style="padding: 12px; text-align: center; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">Qté</th>
            <th style="padding: 12px; text-align: right; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">Prix Unit.</th>
            <th style="padding: 12px; text-align: right; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">Total</th>
          </tr>
        </thead>
        <tbody style="color: #6b7280;">
          ${itemsHTML}
        </tbody>
      </table>
      
      <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin-bottom: 30px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
          <span style="color: #6b7280; font-size: 15px;">Sous-total :</span>
          <span style="color: #374151; font-size: 15px; font-weight: 600;">${payload.subtotal.toFixed(2)} €</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
          <span style="color: #6b7280; font-size: 15px;">TVA (20%) :</span>
          <span style="color: #374151; font-size: 15px; font-weight: 600;">${payload.tax.toFixed(2)} €</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding-top: 10px; border-top: 2px solid #e5e7eb;">
          <span style="color: #374151; font-size: 18px; font-weight: 700;">Total TTC :</span>
          <span style="color: ${buttonColor}; font-size: 20px; font-weight: 700;">${payload.total.toFixed(2)} €</span>
        </div>
      </div>
      
      ${
        showNotes && payload.notes
          ? `
      <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin-bottom: 30px; border-radius: 4px;">
        <p style="color: #92400e; font-size: 14px; margin: 0; font-weight: 600;">📝 Notes :</p>
        <p style="color: #78350f; font-size: 14px; margin: 10px 0 0 0; line-height: 1.5;">${payload.notes}</p>
      </div>
      `
          : ''
      }
      
      <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 0; white-space: pre-line;">
        ${footerText}
      </p>
    </div>
    
    <div style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
      <p style="color: #9ca3af; font-size: 13px; margin: 0;">
        Cet email a été envoyé automatiquement par Webntic CRM
      </p>
    </div>
  </div>
</body>
</html>
  `
}

export function createEmailLog(
  documentNumber: string,
  documentType: 'quote' | 'invoice',
  recipientEmail: string,
  recipientName: string,
  status: 'success' | 'failed',
  errorMessage?: string
): EmailLog {
  return {
    id: Date.now().toString(),
    type: documentType,
    documentNumber,
    recipientEmail,
    recipientName,
    subject: `${documentType === 'quote' ? 'Devis' : 'Facture'} ${documentNumber}`,
    sentAt: new Date().toISOString(),
    status,
    errorMessage,
  }
}
