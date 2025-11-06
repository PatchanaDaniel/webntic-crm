import { useEffect } from 'react'
import { useLocalStorage } from './use-local-storage'
import { User } from '@/lib/types'

export function useInitializeDemoData() {
  const [users, setUsers] = useLocalStorage<User[]>('users', [])

  useEffect(() => {
    if (!users || users.length === 0) {
      const demoUsers: User[] = [
        {
          id: '1',
          username: 'admin',
          password: 'admin123',
          role: 'admin',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          username: 'client',
          password: 'client123',
          role: 'client',
          companyId: '',
          createdAt: new Date().toISOString(),
        },
      ]
      setUsers(demoUsers)
    }
  }, [users, setUsers])
}
