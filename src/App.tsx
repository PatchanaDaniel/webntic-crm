import { useLocalStorage } from './hooks/use-local-storage'
import { User } from './lib/types'
import LoginPage from './components/auth/LoginPage'
import AdminDashboard from './components/admin/AdminDashboard'
import ClientPortal from './components/client/ClientPortal'
import { Toaster } from './components/ui/sonner'
import { useInitializeDemoData } from './hooks/use-initialize-demo-data'

function App() {
  useInitializeDemoData()
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('current-user', null)

  const handleLogin = (user: User) => {
    setCurrentUser(user)
  }

  const handleLogout = () => {
    setCurrentUser(null)
  }

  if (!currentUser) {
    return (
      <>
        <LoginPage onLogin={handleLogin} />
        <Toaster />
      </>
    )
  }

  if (currentUser.role === 'admin') {
    return (
      <>
        <AdminDashboard user={currentUser} onLogout={handleLogout} />
        <Toaster />
      </>
    )
  }

  return (
    <>
      <ClientPortal user={currentUser} onLogout={handleLogout} />
      <Toaster />
    </>
  )
}

export default App