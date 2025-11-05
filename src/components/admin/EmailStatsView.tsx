import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getEmailHistory, getEmailStats } from '@/lib/email-service'
import { ArrowsClockwise, CheckCircle, XCircle, Clock, Envelope, ChartBar } from '@phosphor-icons/react'
import { toast } from 'sonner'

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

export default function EmailStatsView() {
  const [history, setHistory] = useState<EmailHistoryItem[]>([])
  const [stats, setStats] = useState<EmailStats | null>(null)
  const [loading, setLoading] = useState(false)

  const loadData = async () => {
    setLoading(true)
    try {
      const [historyData, statsData] = await Promise.all([
        getEmailHistory(50),
        getEmailStats()
      ])
      setHistory(historyData)
      setStats(statsData)
    } catch (error) {
      toast.error('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    const interval = setInterval(loadData, 30000)
    return () => clearInterval(interval)
  }, [])

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp)
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Statistiques d'Envoi</h2>
          <p className="text-muted-foreground mt-1">
            Consultez les statistiques et l'historique des emails envoyés depuis le backend
          </p>
        </div>
        <Button onClick={loadData} disabled={loading}>
          <ArrowsClockwise className={`mr-2 ${loading ? 'animate-spin' : ''}`} size={16} />
          Actualiser
        </Button>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Envelope size={16} />
                Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">Emails envoyés</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock size={16} />
                24h
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.last24h}</div>
              <p className="text-xs text-muted-foreground mt-1">Dernières 24h</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                Réussis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.successful}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.total > 0 ? `${Math.round((stats.successful / stats.total) * 100)}%` : '0%'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <XCircle size={16} className="text-red-600" />
                Échoués
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.total > 0 ? `${Math.round((stats.failed / stats.total) * 100)}%` : '0%'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <ChartBar size={16} />
                File
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.queueSize}</div>
              <p className="text-xs text-muted-foreground mt-1">En attente</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock size={16} />
                Limites
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.rateLimitActive}</div>
              <p className="text-xs text-muted-foreground mt-1">Actives</p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Historique des Envois</CardTitle>
          <CardDescription>
            Liste des 50 derniers emails envoyés depuis le backend
          </CardDescription>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Envelope size={48} className="mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">Aucun email dans l'historique</p>
              <p className="text-sm mt-2">
                Les emails envoyés depuis le backend apparaîtront ici
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Destinataire</TableHead>
                    <TableHead>Sujet</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Message ID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-mono text-xs">
                        {formatDate(item.timestamp)}
                      </TableCell>
                      <TableCell>{item.to}</TableCell>
                      <TableCell>{item.subject}</TableCell>
                      <TableCell>
                        {item.status === 'success' ? (
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                            <CheckCircle size={12} className="mr-1" weight="fill" />
                            Envoyé
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle size={12} className="mr-1" weight="fill" />
                            Échoué
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {item.messageId ? (
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {item.messageId.substring(0, 20)}...
                          </code>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {item.error || 'N/A'}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900 text-base">💡 À propos de cette vue</CardTitle>
          <CardDescription className="text-blue-800">
            Ces statistiques proviennent directement du serveur backend Node.js (backend-example).
            Les données sont stockées en mémoire et réinitialisées au redémarrage du serveur.
            Cette vue se rafraîchit automatiquement toutes les 30 secondes.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
