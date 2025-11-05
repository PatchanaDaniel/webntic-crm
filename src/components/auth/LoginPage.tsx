import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { User } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

interface LoginPageProps {
  onLogin: (user: User) => void
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [users] = useKV<User[]>('users', [])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const user = users?.find(
      (u) => u.username === username && u.password === password
    )

    setTimeout(() => {
      if (user) {
        onLogin(user)
        toast.success('Connexion réussie')
      } else {
        toast.error('Identifiant ou mot de passe incorrect')
      }
      setLoading(false)
    }, 500)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-3 text-center">
          <div className="flex justify-center mb-2">
            <div className="w-24 h-24 bg-primary rounded-xl flex items-center justify-center shadow-md">
              <span className="text-3xl font-bold text-primary-foreground">W</span>
            </div>
          </div>
          <CardTitle className="text-3xl font-bold">Webntic CRM</CardTitle>
          <CardDescription className="text-base">
            Connectez-vous pour accéder à votre espace
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Identifiant</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Entrez votre identifiant"
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Entrez votre mot de passe"
                required
                disabled={loading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Connexion...' : 'Se connecter'}
            </Button>
          </form>
          <div className="mt-6 p-4 bg-muted/50 rounded-md text-sm text-muted-foreground">
            <p className="font-medium mb-2">Comptes de démonstration:</p>
            <p>Admin: <code className="bg-background px-1.5 py-0.5 rounded">admin</code> / <code className="bg-background px-1.5 py-0.5 rounded">admin123</code></p>
            <p>Client: <code className="bg-background px-1.5 py-0.5 rounded">client</code> / <code className="bg-background px-1.5 py-0.5 rounded">client123</code></p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
