import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Invoice, InvoiceItem, Company, EmailLog, SystemSettings, EmailTemplate } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Pencil, Trash, MagnifyingGlass, X, PaperPlaneTilt } from '@phosphor-icons/react'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { sendEmail, createEmailLog } from '@/lib/email-service'

export default function InvoicesView() {
  const [invoices, setInvoices] = useKV<Invoice[]>('invoices', [])
  const [companies, setCompanies] = useKV<Company[]>('companies', [])
  const [emailLogs, setEmailLogs] = useKV<EmailLog[]>('email-logs', [])
  const [settings] = useKV<SystemSettings>('system-settings', {} as SystemSettings)
  const [templates] = useKV<EmailTemplate[]>('email-templates', [])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false)
  const [selectedInvoiceForEmail, setSelectedInvoiceForEmail] = useState<Invoice | null>(null)
  const [emailToSend, setEmailToSend] = useState('')
  const [selectedTemplateId, setSelectedTemplateId] = useState('')

  const [formData, setFormData] = useState<Omit<Invoice, 'id' | 'createdAt' | 'invoiceNumber' | 'subtotal' | 'tax' | 'total'>>({
    companyId: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [{ description: '', quantity: 1, unitPrice: 0 }],
    status: 'draft',
    notes: '',
    paidDate: undefined,
    paymentMethod: undefined,
  })

  const filteredInvoices = invoices?.filter((invoice) => {
    const company = companies?.find((c) => c.id === invoice.companyId)
    return (
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company?.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }) || []

  const calculateTotals = (items: InvoiceItem[]) => {
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
    const tax = subtotal * 0.2
    const total = subtotal + tax
    return { subtotal, tax, total }
  }

  const handleOpenDialog = (invoice?: Invoice) => {
    if (invoice) {
      setEditingInvoice(invoice)
      setFormData({
        companyId: invoice.companyId,
        date: invoice.date,
        dueDate: invoice.dueDate,
        items: invoice.items,
        status: invoice.status,
        notes: invoice.notes || '',
        paidDate: invoice.paidDate,
        paymentMethod: invoice.paymentMethod,
      })
    } else {
      setEditingInvoice(null)
      setFormData({
        companyId: '',
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        items: [{ description: '', quantity: 1, unitPrice: 0 }],
        status: 'draft',
        notes: '',
        paidDate: undefined,
        paymentMethod: undefined,
      })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const { subtotal, tax, total } = calculateTotals(formData.items)
    
    setInvoices((current) => {
      const updated = current || []
      if (editingInvoice) {
        return updated.map((inv) =>
          inv.id === editingInvoice.id
            ? { ...formData, id: inv.id, invoiceNumber: inv.invoiceNumber, subtotal, tax, total, createdAt: inv.createdAt }
            : inv
        )
      } else {
        const invoiceNumber = `FAC-${Date.now().toString().slice(-8)}`
        return [
          ...updated,
          {
            ...formData,
            id: Date.now().toString(),
            invoiceNumber,
            subtotal,
            tax,
            total,
            createdAt: new Date().toISOString(),
          },
        ]
      }
    })

    toast.success(editingInvoice ? 'Facture mise à jour' : 'Facture créée')
    setIsDialogOpen(false)
  }

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette facture ?')) {
      setInvoices((current) => (current || []).filter((inv) => inv.id !== id))
      toast.success('Facture supprimée')
    }
  }

  const handleOpenEmailDialog = (invoice: Invoice) => {
    const company = companies?.find((c) => c.id === invoice.companyId)
    if (!company) {
      toast.error('Client introuvable')
      return
    }
    
    const invoiceTemplates = templates?.filter((t) => t.type === 'invoice') || []
    const defaultTemplate = invoiceTemplates.find((t) => t.isDefault)
    
    setSelectedInvoiceForEmail(invoice)
    setEmailToSend(company.email)
    setSelectedTemplateId(defaultTemplate?.id || '')
    setIsEmailDialogOpen(true)
  }

  const handleConfirmSendEmail = async () => {
    if (!selectedInvoiceForEmail) return
    
    if (!emailToSend || !emailToSend.includes('@')) {
      toast.error('Veuillez entrer une adresse email valide')
      return
    }

    if (!settings) {
      toast.error('Les paramètres système ne sont pas disponibles')
      return
    }

    const company = companies?.find((c) => c.id === selectedInvoiceForEmail.companyId)
    if (company && company.email !== emailToSend) {
      setCompanies((current) =>
        (current || []).map((c) =>
          c.id === company.id ? { ...c, email: emailToSend } : c
        )
      )
    }
    
    const selectedTemplate = templates?.find((t) => t.id === selectedTemplateId)

    setIsEmailDialogOpen(false)

    const toastId = toast.loading(`Envoi de la facture en PDF à ${emailToSend}...`)

    try {
      const subject = selectedTemplate 
        ? selectedTemplate.subject
            .replace('{INVOICE_NUMBER}', selectedInvoiceForEmail.invoiceNumber)
            .replace('{COMPANY_NAME}', company?.name || 'Client')
            .replace('{TOTAL}', selectedInvoiceForEmail.total.toFixed(2))
            .replace('{DATE}', new Date().toLocaleDateString('fr-FR'))
        : `Facture ${selectedInvoiceForEmail.invoiceNumber}`
      
      const result = await sendEmail(
        {
          to: emailToSend,
          subject,
          documentNumber: selectedInvoiceForEmail.invoiceNumber,
          documentType: 'invoice',
          companyName: company?.name || 'Client',
          items: selectedInvoiceForEmail.items,
          subtotal: selectedInvoiceForEmail.subtotal,
          tax: selectedInvoiceForEmail.tax,
          total: selectedInvoiceForEmail.total,
          notes: selectedInvoiceForEmail.notes,
          template: selectedTemplate,
        },
        settings
      )

      if (result.success) {
        setInvoices((current) => 
          (current || []).map((inv) => 
            inv.id === selectedInvoiceForEmail.id ? { ...inv, status: 'sent' as const } : inv
          )
        )
        
        const emailLog = createEmailLog(
          selectedInvoiceForEmail.invoiceNumber,
          'invoice',
          emailToSend,
          company?.name || 'Client inconnu',
          'success'
        )
        
        setEmailLogs((current) => [...(current || []), emailLog])
        
        toast.success(`Facture ${selectedInvoiceForEmail.invoiceNumber} envoyée avec succès par email`, { id: toastId })
      } else {
        throw new Error(result.error || 'Erreur inconnue')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de l\'envoi'
      
      const emailLog = createEmailLog(
        selectedInvoiceForEmail.invoiceNumber,
        'invoice',
        emailToSend,
        company?.name || 'Client inconnu',
        'failed',
        errorMessage
      )
      
      setEmailLogs((current) => [...(current || []), emailLog])
      
      toast.error(errorMessage, { id: toastId })
    }
  }

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { description: '', quantity: 1, unitPrice: 0 }],
    })
  }

  const removeItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    })
  }

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const newItems = [...formData.items]
    newItems[index] = { ...newItems[index], [field]: value }
    setFormData({ ...formData, items: newItems })
  }

  const { subtotal, tax, total } = calculateTotals(formData.items)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-1">Gestion des Factures</h2>
          <p className="text-muted-foreground">Créez et gérez vos factures clients</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2" />
              Nouvelle Facture
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingInvoice ? 'Modifier la Facture' : 'Nouvelle Facture'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="companyId">Client *</Label>
                  <Select value={formData.companyId} onValueChange={(value) => setFormData({ ...formData, companyId: value })} required>
                    <SelectTrigger id="companyId">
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
                  <Label htmlFor="status">Statut</Label>
                  <Select value={formData.status} onValueChange={(value: Invoice['status']) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Brouillon</SelectItem>
                      <SelectItem value="sent">Envoyée</SelectItem>
                      <SelectItem value="paid">Payée</SelectItem>
                      <SelectItem value="overdue">En retard</SelectItem>
                      <SelectItem value="cancelled">Annulée</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Date d'émission</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Date d'échéance</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    required
                  />
                </div>
                {formData.status === 'paid' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="paidDate">Date de paiement</Label>
                      <Input
                        id="paidDate"
                        type="date"
                        value={formData.paidDate || ''}
                        onChange={(e) => setFormData({ ...formData, paidDate: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paymentMethod">Méthode de paiement</Label>
                      <Select value={formData.paymentMethod || ''} onValueChange={(value) => setFormData({ ...formData, paymentMethod: value })}>
                        <SelectTrigger id="paymentMethod">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="credit_card">Carte bancaire</SelectItem>
                          <SelectItem value="bank_transfer">Virement bancaire</SelectItem>
                          <SelectItem value="paypal">PayPal</SelectItem>
                          <SelectItem value="check">Chèque</SelectItem>
                          <SelectItem value="cash">Espèces</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Lignes de la facture</Label>
                  <Button type="button" size="sm" variant="outline" onClick={addItem}>
                    <Plus className="mr-2" size={16} />
                    Ajouter une ligne
                  </Button>
                </div>
                <div className="border rounded-lg p-4 space-y-3">
                  {formData.items.map((item, index) => (
                    <div key={index} className="flex gap-2 items-start">
                      <div className="flex-1">
                        <Input
                          placeholder="Description"
                          value={item.description}
                          onChange={(e) => updateItem(index, 'description', e.target.value)}
                          required
                        />
                      </div>
                      <div className="w-24">
                        <Input
                          type="number"
                          min="1"
                          placeholder="Qté"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value))}
                          required
                        />
                      </div>
                      <div className="w-32">
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="Prix unitaire"
                          value={item.unitPrice}
                          onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value))}
                          required
                        />
                      </div>
                      <div className="w-24 flex items-center justify-end font-medium">
                        {(item.quantity * item.unitPrice).toFixed(2)} €
                      </div>
                      {formData.items.length > 1 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => removeItem(index)}
                        >
                          <X size={16} />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Sous-total:</span>
                    <span className="font-medium">{subtotal.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>TVA (20%):</span>
                    <span className="font-medium">{tax.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total:</span>
                    <span>{total.toFixed(2)} €</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit">
                  {editingInvoice ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <MagnifyingGlass className="absolute left-3 top-3 text-muted-foreground" size={20} />
        <Input
          placeholder="Rechercher une facture..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° Facture</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Échéance</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInvoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  {searchTerm ? 'Aucune facture trouvée' : 'Aucune facture. Créez-en une pour commencer.'}
                </TableCell>
              </TableRow>
            ) : (
              filteredInvoices.map((invoice) => {
                const company = companies?.find((c) => c.id === invoice.companyId)
                return (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                    <TableCell>{company?.name || 'N/A'}</TableCell>
                    <TableCell>{new Date(invoice.date).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell>{new Date(invoice.dueDate).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell className="font-medium">{invoice.total.toFixed(2)} €</TableCell>
                    <TableCell>
                      <StatusBadge status={invoice.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenEmailDialog(invoice)}
                          title="Envoyer par email"
                        >
                          <PaperPlaneTilt size={16} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenDialog(invoice)}
                        >
                          <Pencil size={16} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(invoice.id)}
                        >
                          <Trash size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isEmailDialogOpen} onOpenChange={setIsEmailDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer l'envoi par email</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-sm text-amber-900 font-medium">
                ⚠️ Mode Simulation
              </p>
              <p className="text-xs text-amber-800 mt-1">
                L'email ne sera pas réellement envoyé. Il sera enregistré dans le journal des emails uniquement à des fins de démonstration.
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              Vérifiez l'adresse email du client et choisissez un template avant de simuler l'envoi de la facture en PDF.
            </p>
            <div className="space-y-2">
              <Label htmlFor="email-to-send">Adresse email du client</Label>
              <Input
                id="email-to-send"
                type="email"
                value={emailToSend}
                onChange={(e) => setEmailToSend(e.target.value)}
                placeholder="email@exemple.com"
              />
              <p className="text-xs text-muted-foreground">
                Si vous modifiez l'email, il sera également mis à jour dans la fiche client.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email-template">Template d'email</Label>
              <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
                <SelectTrigger id="email-template">
                  <SelectValue placeholder="Sélectionner un template" />
                </SelectTrigger>
                <SelectContent>
                  {templates?.filter((t) => t.type === 'invoice').map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name} {template.isDefault && '(Défaut)'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Le template personnalise l'apparence et le contenu de l'email envoyé.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEmailDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleConfirmSendEmail}>
              <PaperPlaneTilt className="mr-2" size={16} />
              Envoyer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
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
