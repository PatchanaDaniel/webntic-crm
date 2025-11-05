import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { User, Company } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Plus, Pencil, Trash, UserCircle, Key } from '@phosphor-icons/react'
import { toast } from 'sonner'

export default function UsersView() {
  const [users, setUsers] = useKV<User[]>('users', [])
  const [companies] = useKV<Company[]>('companies', [])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'client' as 'admin' | 'client',
    companyId: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.username || !formData.password) {
      toast.error('Veuillez remplir tous les champs obligatoires')
      return
    }

    if (formData.role === 'client' && !formData.companyId) {
      toast.error('Veuillez sélectionner une société pour le client')
      return
    }

    if (editingUser) {
      setUsers((current) => {
        return (current || []).map((user) =>
          user.id === editingUser.id
            ? {
                ...user,
                username: formData.username,
                password: formData.password,
                role: formData.role,
                companyId: formData.role === 'client' ? formData.companyId : undefined,
              }
            : user
        )
      })
      toast.success('Utilisateur modifié avec succès')
    } else {
      const existingUser = users?.find((u) => u.username === formData.username)
      if (existingUser) {
        toast.error('Cet identifiant existe déjà')
        return
      }

      const newUser: User = {
        id: Date.now().toString(),
        username: formData.username,
        password: formData.password,
        role: formData.role,
        companyId: formData.role === 'client' ? formData.companyId : undefined,
        createdAt: new Date().toISOString(),
      }

      setUsers((current) => [...(current || []), newUser])
      toast.success('Utilisateur créé avec succès')
    }

    setDialogOpen(false)
    setEditingUser(null)
    resetForm()
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setFormData({
      username: user.username,
      password: user.password,
      role: user.role,
      companyId: user.companyId || '',
    })
    setDialogOpen(true)
  }

  const handleDelete = (userId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      setUsers((current) => (current || []).filter((user) => user.id !== userId))
      toast.success('Utilisateur supprimé')
    }
  }

  const resetForm = () => {
    setFormData({
      username: '',
      password: '',
      role: 'client',
      companyId: '',
    })
  }

  const handleDialogClose = (open: boolean) => {
    if (!open) {
      setEditingUser(null)
      resetForm()
    }
    setDialogOpen(open)
  }

  const getCompanyName = (companyId?: string) => {
    if (!companyId) return '-'
    const company = companies?.find((c) => c.id === companyId)
    return company?.name || 'Société inconnue'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Gestion des Utilisateurs</h2>
          <p className="text-muted-foreground mt-1">
            Créez et gérez les accès administrateurs et clients
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus size={20} weight="bold" />
              Créer un Utilisateur
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingUser ? 'Modifier l\'utilisateur' : 'Créer un nouvel utilisateur'}
              </DialogTitle>
              <DialogDescription>
                {editingUser
                  ? 'Modifiez les informations de l\'utilisateur'
                  : 'Ajoutez un nouvel utilisateur (admin ou client)'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">
                  Identifiant <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="ex: john.doe"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">
                  Mot de passe <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">
                  Rôle <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.role}
                  onValueChange={(value: 'admin' | 'client') =>
                    setFormData({ ...formData, role: value, companyId: '' })
                  }
                >
                  <SelectTrigger id="role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrateur</SelectItem>
                    <SelectItem value="client">Client</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.role === 'client' && (
                <div className="space-y-2">
                  <Label htmlFor="companyId">
                    Société <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.companyId}
                    onValueChange={(value) => setFormData({ ...formData, companyId: value })}
                  >
                    <SelectTrigger id="companyId">
                      <SelectValue placeholder="Sélectionner une société" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies?.filter((c) => c.status === 'active').map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {(!companies || companies.length === 0) && (
                    <p className="text-xs text-muted-foreground">
                      Créez d'abord une société dans l'onglet "Sociétés"
                    </p>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => handleDialogClose(false)}>
                  Annuler
                </Button>
                <Button type="submit">
                  {editingUser ? 'Modifier' : 'Créer'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des Utilisateurs</CardTitle>
          <CardDescription>
            {users?.length || 0} utilisateur(s) enregistré(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!users || users.length === 0 ? (
            <div className="text-center py-12">
              <UserCircle size={64} className="mx-auto text-muted-foreground mb-4" weight="thin" />
              <p className="text-lg font-medium mb-2">Aucun utilisateur</p>
              <p className="text-muted-foreground mb-6">
                Créez votre premier utilisateur pour commencer
              </p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="mr-2" size={20} />
                Créer un Utilisateur
              </Button>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Identifiant</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Société</TableHead>
                    <TableHead>Date de création</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <UserCircle size={20} weight="fill" className="text-muted-foreground" />
                          {user.username}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.role === 'admin' ? 'default' : 'secondary'}
                          className={
                            user.role === 'admin'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary text-secondary-foreground'
                          }
                        >
                          {user.role === 'admin' ? 'Administrateur' : 'Client'}
                        </Badge>
                      </TableCell>
                      <TableCell>{getCompanyName(user.companyId)}</TableCell>
                      <TableCell>
                        {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(user)}
                            className="h-8 w-8 p-0"
                          >
                            <Pencil size={16} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(user.id)}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash size={16} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key size={24} weight="fill" className="text-primary" />
            Informations Importantes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Rôles disponibles:</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong className="text-foreground">Administrateur:</strong> Accès complet à
                  toutes les fonctionnalités du CRM (sociétés, contacts, devis, factures, services,
                  utilisateurs)
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong className="text-foreground">Client:</strong> Accès uniquement au portail
                  client pour consulter ses services, factures et devis
                </span>
              </li>
            </ul>
          </div>
          <div className="space-y-2 pt-2">
            <h4 className="font-semibold text-sm">Bonnes pratiques:</h4>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>Utilisez des mots de passe sécurisés d'au moins 8 caractères</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>Limitez le nombre d'administrateurs aux personnes de confiance</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  Associez toujours un compte client à une société active pour qu'il puisse voir ses
                  données
                </span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
