import { useKV } from '@github/spark/hooks'
import { EmailLog } from '@/lib/types'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EnvelopeSimple, CheckCircle, XCircle } from '@phosphor-icons/react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export default function EmailLogsView() {
  const [emailLogs] = useKV<EmailLog[]>('email-logs', [])

  const sortedLogs = [...(emailLogs || [])].sort((a, b) => 
    new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-1">Journal des Emails</h2>
        <p className="text-muted-foreground">Consultez l'historique de tous les emails envoyés</p>
      </div>

      <Alert className="bg-amber-50 border-amber-300">
        <EnvelopeSimple className="h-4 w-4 text-amber-600" weight="fill" />
        <AlertTitle className="text-amber-900 font-semibold">⚠️ Mode Simulation - Emails NON Envoyés</AlertTitle>
        <AlertDescription className="text-amber-800 space-y-2">
          <p className="font-medium">
            Les emails listés ci-dessous sont uniquement simulés. Aucun email réel n'est envoyé aux destinataires.
          </p>
          <p className="text-sm">
            Cette application est une démonstration front-end. Pour envoyer de vrais emails, vous devez :
          </p>
          <ul className="text-sm list-disc ml-5 space-y-1">
            <li>Configurer un serveur SMTP dans les Réglages → SMTP & Rappels</li>
            <li>Implémenter un backend Node.js avec nodemailer ou un service comme SendGrid, Mailgun, AWS SES</li>
            <li>Créer une API pour envoyer les emails depuis le serveur (les emails ne peuvent pas être envoyés directement depuis le navigateur)</li>
          </ul>
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <EnvelopeSimple size={24} />
            Historique des envois
          </CardTitle>
          <CardDescription>
            {sortedLogs.length === 0 
              ? "Aucun email envoyé pour le moment" 
              : `${sortedLogs.length} email(s) envoyé(s)`
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sortedLogs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <EnvelopeSimple size={48} className="mx-auto mb-4 opacity-50" />
              <p>Aucun email n'a été envoyé pour le moment.</p>
              <p className="text-sm mt-2">Les emails envoyés depuis les sections Devis et Factures apparaîtront ici.</p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Heure</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Document</TableHead>
                    <TableHead>Destinataire</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Sujet</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium">
                        {new Date(log.sentAt).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                        })}
                        <br />
                        <span className="text-xs text-muted-foreground">
                          {new Date(log.sentAt).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {log.type === 'quote' ? 'Devis' : 'Facture'}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{log.documentNumber}</TableCell>
                      <TableCell>{log.recipientName}</TableCell>
                      <TableCell className="font-mono text-sm">{log.recipientEmail}</TableCell>
                      <TableCell>{log.subject}</TableCell>
                      <TableCell>
                        {log.status === 'success' ? (
                          <div className="flex items-center gap-1 text-green-600">
                            <CheckCircle size={16} weight="fill" />
                            <span className="text-xs font-medium">Envoyé</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-red-600">
                            <XCircle size={16} weight="fill" />
                            <span className="text-xs font-medium">Échec</span>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
