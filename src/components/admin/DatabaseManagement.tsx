import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Database, Download, Upload, Trash, CheckCircle } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { exportDatabase, importDatabase, downloadDatabaseExport, clearDatabase, DatabaseExport } from '@/lib/database-export'

export default function DatabaseManagement() {
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [isClearing, setIsClearing] = useState(false)

  const handleExport = async () => {
    try {
      setIsExporting(true)
      const data = await exportDatabase()
      downloadDatabaseExport(data)
      toast.success('Base de données exportée avec succès')
    } catch (error) {
      toast.error('Erreur lors de l\'export de la base de données')
      console.error(error)
    } finally {
      setIsExporting(false)
    }
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setIsImporting(true)
      const text = await file.text()
      const data: DatabaseExport = JSON.parse(text)
      
      await importDatabase(data)
      toast.success('Base de données importée avec succès')
      
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (error) {
      toast.error('Erreur lors de l\'import de la base de données')
      console.error(error)
    } finally {
      setIsImporting(false)
    }
  }

  const handleClear = async () => {
    if (!confirm('Êtes-vous sûr de vouloir effacer toute la base de données ? Cette action est irréversible.')) {
      return
    }

    try {
      setIsClearing(true)
      await clearDatabase()
      toast.success('Base de données effacée avec succès')
      
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (error) {
      toast.error('Erreur lors de l\'effacement de la base de données')
      console.error(error)
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Gestion de la base de données</h2>
        <p className="text-muted-foreground">Exportez, importez ou réinitialisez votre base de données</p>
      </div>

      <Alert>
        <Database className="h-4 w-4" />
        <AlertDescription>
          Utilisez l'export pour sauvegarder vos données ou pour migrer vers une nouvelle installation.
          Le fichier JSON contient toutes les données du système.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Exporter la base de données
            </CardTitle>
            <CardDescription>
              Téléchargez un fichier JSON contenant toutes vos données
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleExport} 
              disabled={isExporting}
              className="w-full"
            >
              {isExporting ? (
                <>Exportation en cours...</>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Exporter maintenant
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Importer la base de données
            </CardTitle>
            <CardDescription>
              Restaurez vos données à partir d'un fichier JSON d'export
            </CardDescription>
          </CardHeader>
          <CardContent>
            <label htmlFor="import-file">
              <Button 
                disabled={isImporting}
                className="w-full"
                asChild
              >
                <span>
                  {isImporting ? (
                    <>Importation en cours...</>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Sélectionner un fichier
                    </>
                  )}
                </span>
              </Button>
            </label>
            <input
              id="import-file"
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
              disabled={isImporting}
            />
          </CardContent>
        </Card>
      </div>

      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Trash className="h-5 w-5" />
            Zone dangereuse
          </CardTitle>
          <CardDescription>
            Actions irréversibles sur la base de données
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertDescription>
              L'effacement de la base de données supprimera toutes les données définitivement. 
              Cette action ne peut pas être annulée.
            </AlertDescription>
          </Alert>
          <Button 
            variant="destructive"
            onClick={handleClear}
            disabled={isClearing}
          >
            {isClearing ? (
              <>Effacement en cours...</>
            ) : (
              <>
                <Trash className="mr-2 h-4 w-4" />
                Effacer toute la base de données
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Instructions d'installation locale
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <h4 className="font-semibold mb-1">Pour une nouvelle installation :</h4>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
              <li>Exportez votre base de données depuis cette page</li>
              <li>Installez le CRM sur votre environnement local</li>
              <li>Démarrez l'application</li>
              <li>Accédez aux paramètres administrateur</li>
              <li>Importez le fichier JSON téléchargé</li>
              <li>L'application se rechargera automatiquement avec vos données</li>
            </ol>
          </div>
          
          <div className="pt-3 border-t">
            <h4 className="font-semibold mb-1">Structure du fichier JSON :</h4>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>Utilisateurs et authentification</li>
              <li>Entreprises et contacts</li>
              <li>Devis et factures</li>
              <li>Services et abonnements</li>
              <li>Paiements</li>
              <li>Paramètres système</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
