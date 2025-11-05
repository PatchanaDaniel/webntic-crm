import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { EmailTemplate } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { Plus, Pencil, Trash, Eye, Star, Copy } from '@phosphor-icons/react'

const defaultTemplates: EmailTemplate[] = [
  {
    id: 'default-quote',
    name: 'Template Devis par Défaut',
    type: 'quote',
    subject: 'Nouveau devis #{QUOTE_NUMBER}',
    headerColor: '#667eea',
    headerGradientStart: '#667eea',
    headerGradientEnd: '#764ba2',
    title: 'Nouveau Devis',
    greeting: 'Bonjour {COMPANY_NAME},',
    bodyText: 'Veuillez trouver ci-dessous le détail de votre devis :',
    footerText: 'Si vous avez des questions concernant ce devis, n\'hésitez pas à nous contacter.\n\nCordialement,\nL\'équipe Webntic',
    showNotes: true,
    showCompanyInfo: true,
    buttonColor: '#667eea',
    isDefault: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'default-invoice',
    name: 'Template Facture par Défaut',
    type: 'invoice',
    subject: 'Nouvelle facture #{INVOICE_NUMBER}',
    headerColor: '#667eea',
    headerGradientStart: '#667eea',
    headerGradientEnd: '#764ba2',
    title: 'Nouvelle Facture',
    greeting: 'Bonjour {COMPANY_NAME},',
    bodyText: 'Veuillez trouver ci-dessous le détail de votre facture :',
    footerText: 'Merci pour votre confiance.\n\nCordialement,\nL\'équipe Webntic',
    showNotes: true,
    showCompanyInfo: true,
    buttonColor: '#667eea',
    isDefault: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

export default function EmailTemplatesView() {
  const [templates, setTemplates] = useKV<EmailTemplate[]>('email-templates', defaultTemplates)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null)
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null)

  const currentTemplates = templates || defaultTemplates

  const emptyTemplate: Omit<EmailTemplate, 'id' | 'createdAt' | 'updatedAt'> = {
    name: '',
    type: 'quote',
    subject: '',
    headerColor: '#667eea',
    headerGradientStart: '#667eea',
    headerGradientEnd: '#764ba2',
    title: '',
    greeting: '',
    bodyText: '',
    footerText: '',
    showNotes: true,
    showCompanyInfo: true,
    buttonColor: '#667eea',
    isDefault: false,
  }

  const [formData, setFormData] = useState(emptyTemplate)

  const handleCreate = () => {
    setEditingTemplate(null)
    setFormData(emptyTemplate)
    setIsDialogOpen(true)
  }

  const handleEdit = (template: EmailTemplate) => {
    setEditingTemplate(template)
    setFormData({
      name: template.name,
      type: template.type,
      subject: template.subject,
      headerColor: template.headerColor,
      headerGradientStart: template.headerGradientStart,
      headerGradientEnd: template.headerGradientEnd,
      title: template.title,
      greeting: template.greeting,
      bodyText: template.bodyText,
      footerText: template.footerText,
      showNotes: template.showNotes,
      showCompanyInfo: template.showCompanyInfo,
      buttonColor: template.buttonColor,
      isDefault: template.isDefault,
    })
    setIsDialogOpen(true)
  }

  const handleDuplicate = (template: EmailTemplate) => {
    setEditingTemplate(null)
    setFormData({
      name: `${template.name} (Copie)`,
      type: template.type,
      subject: template.subject,
      headerColor: template.headerColor,
      headerGradientStart: template.headerGradientStart,
      headerGradientEnd: template.headerGradientEnd,
      title: template.title,
      greeting: template.greeting,
      bodyText: template.bodyText,
      footerText: template.footerText,
      showNotes: template.showNotes,
      showCompanyInfo: template.showCompanyInfo,
      buttonColor: template.buttonColor,
      isDefault: false,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    const template = currentTemplates.find((t) => t.id === id)
    if (template?.isDefault) {
      toast.error('Impossible de supprimer un template par défaut')
      return
    }
    setTemplates((current = defaultTemplates) => current.filter((t) => t.id !== id))
    toast.success('Template supprimé avec succès')
  }

  const handleSetDefault = (id: string) => {
    const template = currentTemplates.find((t) => t.id === id)
    if (!template) return

    setTemplates((current = defaultTemplates) =>
      current.map((t) => ({
        ...t,
        isDefault: t.type === template.type ? t.id === id : t.isDefault,
      }))
    )
    toast.success('Template défini par défaut')
  }

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error('Le nom est requis')
      return
    }

    if (editingTemplate) {
      setTemplates((current = defaultTemplates) =>
        current.map((t) =>
          t.id === editingTemplate.id
            ? {
                ...t,
                ...formData,
                updatedAt: new Date().toISOString(),
              }
            : t
        )
      )
      toast.success('Template mis à jour avec succès')
    } else {
      const newTemplate: EmailTemplate = {
        ...formData,
        id: `template-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setTemplates((current = defaultTemplates) => [...current, newTemplate])
      toast.success('Template créé avec succès')
    }

    setIsDialogOpen(false)
    setEditingTemplate(null)
    setFormData(emptyTemplate)
  }

  const handlePreview = (template: EmailTemplate) => {
    setPreviewTemplate(template)
    setIsPreviewOpen(true)
  }

  const quoteTemplates = currentTemplates.filter((t) => t.type === 'quote')
  const invoiceTemplates = currentTemplates.filter((t) => t.type === 'invoice')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Templates d'Emails</h2>
          <p className="text-muted-foreground mt-1">
            Créez et personnalisez vos templates d'emails pour les devis et factures
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2" size={16} />
          Nouveau Template
        </Button>
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900 text-base">💡 Variables disponibles</CardTitle>
          <CardDescription className="text-blue-800">
            Utilisez ces variables dans votre contenu pour les remplacer automatiquement :
            <div className="grid grid-cols-2 gap-2 mt-2">
              <code className="text-xs bg-white px-2 py-1 rounded">{'{COMPANY_NAME}'}</code>
              <code className="text-xs bg-white px-2 py-1 rounded">{'{QUOTE_NUMBER}'} / {'{INVOICE_NUMBER}'}</code>
              <code className="text-xs bg-white px-2 py-1 rounded">{'{TOTAL}'}</code>
              <code className="text-xs bg-white px-2 py-1 rounded">{'{DATE}'}</code>
            </div>
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="quotes" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="quotes">
            Templates Devis ({quoteTemplates.length})
          </TabsTrigger>
          <TabsTrigger value="invoices">
            Templates Factures ({invoiceTemplates.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="quotes" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quoteTemplates.map((template) => (
              <Card key={template.id} className="relative">
                {template.isDefault && (
                  <Badge className="absolute top-3 right-3 bg-yellow-500">
                    <Star size={12} weight="fill" className="mr-1" />
                    Défaut
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle className="text-lg pr-12">{template.name}</CardTitle>
                  <CardDescription>{template.subject}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handlePreview(template)}>
                      <Eye size={14} />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(template)}>
                      <Pencil size={14} />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDuplicate(template)}>
                      <Copy size={14} />
                    </Button>
                    {!template.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSetDefault(template.id)}
                      >
                        <Star size={14} />
                      </Button>
                    )}
                    {!template.isDefault && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(template.id)}
                      >
                        <Trash size={14} />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {invoiceTemplates.map((template) => (
              <Card key={template.id} className="relative">
                {template.isDefault && (
                  <Badge className="absolute top-3 right-3 bg-yellow-500">
                    <Star size={12} weight="fill" className="mr-1" />
                    Défaut
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle className="text-lg pr-12">{template.name}</CardTitle>
                  <CardDescription>{template.subject}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handlePreview(template)}>
                      <Eye size={14} />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(template)}>
                      <Pencil size={14} />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDuplicate(template)}>
                      <Copy size={14} />
                    </Button>
                    {!template.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSetDefault(template.id)}
                      >
                        <Star size={14} />
                      </Button>
                    )}
                    {!template.isDefault && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(template.id)}
                      >
                        <Trash size={14} />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? 'Modifier le Template' : 'Nouveau Template'}
            </DialogTitle>
            <DialogDescription>
              Personnalisez votre template d'email avec vos propres textes et couleurs
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="template-name">Nom du template *</Label>
                  <Input
                    id="template-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Mon template personnalisé"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template-type">Type *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: 'quote' | 'invoice') =>
                      setFormData({ ...formData, type: value })
                    }
                  >
                    <SelectTrigger id="template-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="quote">Devis</SelectItem>
                      <SelectItem value="invoice">Facture</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-subject">Sujet de l'email *</Label>
                <Input
                  id="template-subject"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Nouveau devis #{QUOTE_NUMBER}"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-title">Titre de l'email *</Label>
                <Input
                  id="template-title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Nouveau Devis"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="template-gradient-start">Couleur dégradé début</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="template-gradient-start"
                      type="color"
                      value={formData.headerGradientStart}
                      onChange={(e) =>
                        setFormData({ ...formData, headerGradientStart: e.target.value })
                      }
                      className="w-16 h-10"
                    />
                    <Input
                      value={formData.headerGradientStart}
                      onChange={(e) =>
                        setFormData({ ...formData, headerGradientStart: e.target.value })
                      }
                      placeholder="#667eea"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template-gradient-end">Couleur dégradé fin</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="template-gradient-end"
                      type="color"
                      value={formData.headerGradientEnd}
                      onChange={(e) =>
                        setFormData({ ...formData, headerGradientEnd: e.target.value })
                      }
                      className="w-16 h-10"
                    />
                    <Input
                      value={formData.headerGradientEnd}
                      onChange={(e) =>
                        setFormData({ ...formData, headerGradientEnd: e.target.value })
                      }
                      placeholder="#764ba2"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template-button">Couleur accent</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="template-button"
                      type="color"
                      value={formData.buttonColor}
                      onChange={(e) => setFormData({ ...formData, buttonColor: e.target.value })}
                      className="w-16 h-10"
                    />
                    <Input
                      value={formData.buttonColor}
                      onChange={(e) => setFormData({ ...formData, buttonColor: e.target.value })}
                      placeholder="#667eea"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-greeting">Texte de salutation *</Label>
                <Input
                  id="template-greeting"
                  value={formData.greeting}
                  onChange={(e) => setFormData({ ...formData, greeting: e.target.value })}
                  placeholder="Bonjour {COMPANY_NAME},"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-body">Texte d'introduction *</Label>
                <Textarea
                  id="template-body"
                  value={formData.bodyText}
                  onChange={(e) => setFormData({ ...formData, bodyText: e.target.value })}
                  placeholder="Veuillez trouver ci-dessous le détail de votre devis..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="template-footer">Texte de pied de page *</Label>
                <Textarea
                  id="template-footer"
                  value={formData.footerText}
                  onChange={(e) => setFormData({ ...formData, footerText: e.target.value })}
                  placeholder="Cordialement,&#10;L'équipe Webntic"
                  rows={4}
                />
              </div>

              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="template-show-notes"
                    checked={formData.showNotes}
                    onCheckedChange={(checked) => setFormData({ ...formData, showNotes: checked })}
                  />
                  <Label htmlFor="template-show-notes">Afficher les notes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="template-show-company"
                    checked={formData.showCompanyInfo}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, showCompanyInfo: checked })
                    }
                  />
                  <Label htmlFor="template-show-company">Afficher infos société</Label>
                </div>
              </div>
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave}>
              {editingTemplate ? 'Mettre à jour' : 'Créer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Aperçu du template</DialogTitle>
            <DialogDescription>
              Voici à quoi ressemblera votre email (avec des données d'exemple)
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh]">
            {previewTemplate && (
              <div className="border rounded-lg overflow-hidden">
                <div
                  style={{
                    background: `linear-gradient(135deg, ${previewTemplate.headerGradientStart} 0%, ${previewTemplate.headerGradientEnd} 100%)`,
                    padding: '40px 20px',
                    textAlign: 'center',
                  }}
                >
                  <h1 style={{ color: '#ffffff', margin: 0, fontSize: '28px', fontWeight: 700 }}>
                    {previewTemplate.title}
                  </h1>
                  <p style={{ color: '#e0e7ff', margin: '10px 0 0 0', fontSize: '16px' }}>
                    {previewTemplate.type === 'quote' ? 'DEVIS-2024-001' : 'FACT-2024-001'}
                  </p>
                </div>

                <div style={{ padding: '40px 30px', backgroundColor: '#ffffff' }}>
                  <p style={{ color: '#374151', fontSize: '16px', lineHeight: 1.6, margin: '0 0 20px 0' }}>
                    {previewTemplate.greeting.replace('{COMPANY_NAME}', 'Société Exemple')}
                  </p>

                  <p style={{ color: '#6b7280', fontSize: '15px', lineHeight: 1.6, margin: '0 0 30px 0' }}>
                    {previewTemplate.bodyText}
                  </p>

                  <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ color: '#6b7280', fontSize: '15px' }}>Sous-total :</span>
                      <span style={{ color: '#374151', fontSize: '15px', fontWeight: 600 }}>1000.00 €</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ color: '#6b7280', fontSize: '15px' }}>TVA (20%) :</span>
                      <span style={{ color: '#374151', fontSize: '15px', fontWeight: 600 }}>200.00 €</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', borderTop: '2px solid #e5e7eb' }}>
                      <span style={{ color: '#374151', fontSize: '18px', fontWeight: 700 }}>Total TTC :</span>
                      <span style={{ color: previewTemplate.buttonColor, fontSize: '20px', fontWeight: 700 }}>1200.00 €</span>
                    </div>
                  </div>

                  {previewTemplate.showNotes && (
                    <div style={{ backgroundColor: '#fef3c7', borderLeft: '4px solid #f59e0b', padding: '15px', marginBottom: '30px', borderRadius: '4px' }}>
                      <p style={{ color: '#92400e', fontSize: '14px', margin: 0, fontWeight: 600 }}>📝 Notes :</p>
                      <p style={{ color: '#78350f', fontSize: '14px', margin: '10px 0 0 0', lineHeight: 1.5 }}>Ceci est un exemple de note ajoutée au document.</p>
                    </div>
                  )}

                  <p style={{ color: '#6b7280', fontSize: '14px', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-line' }}>
                    {previewTemplate.footerText}
                  </p>
                </div>

                <div style={{ backgroundColor: '#f9fafb', padding: '30px', textAlign: 'center', borderTop: '1px solid #e5e7eb' }}>
                  <p style={{ color: '#9ca3af', fontSize: '13px', margin: 0 }}>
                    Cet email a été envoyé automatiquement par Webntic CRM
                  </p>
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  )
}
