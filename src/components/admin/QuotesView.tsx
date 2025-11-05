import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Quote, QuoteItem, Company, EmailLog, SystemSettings, EmailTemplate } from '@/lib/types'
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

export default function QuotesView() {
  const [quotes, setQuotes] = useKV<Quote[]>('quotes', [])
  const [companies, setCompanies] = useKV<Company[]>('companies', [])
  const [emailLogs, setEmailLogs] = useKV<EmailLog[]>('email-logs', [])
  const [settings] = useKV<SystemSettings>('system-settings', {} as SystemSettings)
  const [templates] = useKV<EmailTemplate[]>('email-templates', [])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false)
  const [selectedQuoteForEmail, setSelectedQuoteForEmail] = useState<Quote | null>(null)
  const [emailToSend, setEmailToSend] = useState('')
  const [selectedTemplateId, setSelectedTemplateId] = useState('')

  const [formData, setFormData] = useState<Omit<Quote, 'id' | 'createdAt' | 'quoteNumber' | 'subtotal' | 'tax' | 'total'>>({
    companyId: '',
    date: new Date().toISOString().split('T')[0],
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [{ description: '', quantity: 1, unitPrice: 0 }],
    status: 'draft',
    notes: '',
  })

  const filteredQuotes = quotes?.filter((quote) => {
    const company = companies?.find((c) => c.id === quote.companyId)
    return (
      quote.quoteNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company?.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }) || []

  const calculateTotals = (items: QuoteItem[]) => {
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
    const tax = subtotal * 0.2
    const total = subtotal + tax
    return { subtotal, tax, total }
  }

  const handleOpenDialog = (quote?: Quote) => {
    if (quote) {
      setEditingQuote(quote)
      setFormData({
        companyId: quote.companyId,
        date: quote.date,
        validUntil: quote.validUntil,
        items: quote.items,
        status: quote.status,
        notes: quote.notes || '',
      })
    } else {
      setEditingQuote(null)
      setFormData({
        companyId: '',
        date: new Date().toISOString().split('T')[0],
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        items: [{ description: '', quantity: 1, unitPrice: 0 }],
        status: 'draft',
        notes: '',
      })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const { subtotal, tax, total } = calculateTotals(formData.items)
    
    setQuotes((current) => {
      const updated = current || []
      if (editingQuote) {
        return updated.map((q) =>
          q.id === editingQuote.id
            ? { ...formData, id: q.id, quoteNumber: q.quoteNumber, subtotal, tax, total, createdAt: q.createdAt }
            : q
        )
      } else {
        const quoteNumber = `DEV-${Date.now().toString().slice(-8)}`
        return [
          ...updated,
          {
            ...formData,
            id: Date.now().toString(),
            quoteNumber,
            subtotal,
            tax,
            total,
            createdAt: new Date().toISOString(),
          },
        ]
      }
    })

    toast.success(editingQuote ? 'Devis mis à jour' : 'Devis créé')
    setIsDialogOpen(false)
  }

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce devis ?')) {
      setQuotes((current) => (current || []).filter((q) => q.id !== id))
      toast.success('Devis supprimé')
    }
  }

  const handleOpenEmailDialog = (quote: Quote) => {
    const company = companies?.find((c) => c.id === quote.companyId)
    if (!company) {
      toast.error('Client introuvable')
      return
    }
    
    const quoteTemplates = templates?.filter((t) => t.type === 'quote') || []
    const defaultTemplate = quoteTemplates.find((t) => t.isDefault)
    
    setSelectedQuoteForEmail(quote)
    setEmailToSend(company.email)
    setSelectedTemplateId(defaultTemplate?.id || '')
    setIsEmailDialogOpen(true)
  }

  const handleConfirmSendEmail = async () => {
    if (!selectedQuoteForEmail) return
    
    if (!emailToSend || !emailToSend.includes('@')) {
      toast.error('Veuillez entrer une adresse email valide')
      return
    }

    if (!settings) {
      toast.error('Les paramètres système ne sont pas disponibles')
      return
    }

    const company = companies?.find((c) => c.id === selectedQuoteForEmail.companyId)
    if (company && company.email !== emailToSend) {
      setCompanies((current) =>
        (current || []).map((c) =>
          c.id === company.id ? { ...c, email: emailToSend } : c
        )
      )
    }
    
    const selectedTemplate = templates?.find((t) => t.id === selectedTemplateId)

    setIsEmailDialogOpen(false)

    const toastId = toast.loading(`Envoi du devis en PDF à ${emailToSend}...`)

    try {
      const subject = selectedTemplate 
        ? selectedTemplate.subject
            .replace('{QUOTE_NUMBER}', selectedQuoteForEmail.quoteNumber)
            .replace('{COMPANY_NAME}', company?.name || 'Client')
            .replace('{TOTAL}', selectedQuoteForEmail.total.toFixed(2))
            .replace('{DATE}', new Date().toLocaleDateString('fr-FR'))
        : `Devis ${selectedQuoteForEmail.quoteNumber}`
      
      const result = await sendEmail(
        {
          to: emailToSend,
          subject,
          documentNumber: selectedQuoteForEmail.quoteNumber,
          documentType: 'quote',
          companyName: company?.name || 'Client',
          items: selectedQuoteForEmail.items,
          subtotal: selectedQuoteForEmail.subtotal,
          tax: selectedQuoteForEmail.tax,
          total: selectedQuoteForEmail.total,
          notes: selectedQuoteForEmail.notes,
          template: selectedTemplate,
        },
        settings
      )

      if (result.success) {
        setQuotes((current) => 
          (current || []).map((q) => 
            q.id === selectedQuoteForEmail.id ? { ...q, status: 'sent' as const } : q
          )
        )
        
        const emailLog = createEmailLog(
          selectedQuoteForEmail.quoteNumber,
          'quote',
          emailToSend,
          company?.name || 'Client inconnu',
          'success'
        )
        
        setEmailLogs((current) => [...(current || []), emailLog])
        
        toast.success(`Devis ${selectedQuoteForEmail.quoteNumber} envoyé avec succès par email`, { id: toastId })
      } else {
        throw new Error(result.error || 'Erreur inconnue')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de l\'envoi'
      
      const emailLog = createEmailLog(
        selectedQuoteForEmail.quoteNumber,
        'quote',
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

  const updateItem = (index: number, field: keyof QuoteItem, value: string | number) => {
    const newItems = [...formData.items]
    newItems[index] = { ...newItems[index], [field]: value }
    setFormData({ ...formData, items: newItems })
  }

  const { subtotal, tax, total } = calculateTotals(formData.items)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-1">Gestion des Devis</h2>
          <p className="text-muted-foreground">Créez et gérez vos devis clients</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2" />
              Nouveau Devis
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingQuote ? 'Modifier le Devis' : 'Nouveau Devis'}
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
                  <Select value={formData.status} onValueChange={(value: Quote['status']) => setFormData({ ...formData, status: value })}>
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Brouillon</SelectItem>
                      <SelectItem value="sent">Envoyé</SelectItem>
                      <SelectItem value="accepted">Accepté</SelectItem>
                      <SelectItem value="rejected">Refusé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="validUntil">Valide jusqu'au</Label>
                  <Input
                    id="validUntil"
                    type="date"
                    value={formData.validUntil}
                    onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Lignes du devis</Label>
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
                  {editingQuote ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <MagnifyingGlass className="absolute left-3 top-3 text-muted-foreground" size={20} />
        <Input
          placeholder="Rechercher un devis..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° Devis</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Valide jusqu'au</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredQuotes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  {searchTerm ? 'Aucun devis trouvé' : 'Aucun devis. Créez-en un pour commencer.'}
                </TableCell>
              </TableRow>
            ) : (
              filteredQuotes.map((quote) => {
                const company = companies?.find((c) => c.id === quote.companyId)
                return (
                  <TableRow key={quote.id}>
                    <TableCell className="font-medium">{quote.quoteNumber}</TableCell>
                    <TableCell>{company?.name || 'N/A'}</TableCell>
                    <TableCell>{new Date(quote.date).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell>{new Date(quote.validUntil).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell className="font-medium">{quote.total.toFixed(2)} €</TableCell>
                    <TableCell>
                      <StatusBadge status={quote.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenEmailDialog(quote)}
                          title="Envoyer par email"
                        >
                          <PaperPlaneTilt size={16} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenDialog(quote)}
                        >
                          <Pencil size={16} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(quote.id)}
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
              Vérifiez l'adresse email du client et choisissez un template avant de simuler l'envoi du devis en PDF.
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
                  {templates?.filter((t) => t.type === 'quote').map((template) => (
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
