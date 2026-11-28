import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import * as authService from './authService'
import type { User } from './authService'

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Firebase restaura la sesión de forma asíncrona al abrir la página
  useEffect(() => {
    return authService.onSessionChange((current) => {
      setUser(current)
      setLoading(false)
    })
  }, [])

  const signIn = async (email: string, password: string) => {
    const logged = await authService.login(email, password)
    setUser(logged)
    return logged
  }

  const signUp = async (email: string, password: string) => {
    const created = await authService.register(email, password)
    setUser(created)
    return created
  }

  const signInWithGoogle = async () => {
    const logged = await authService.loginWithGoogle()
    setUser(logged)
    return logged
  }

  const signOut = async () => {
    await authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, signIn, signUp, signInWithGoogle, signOut }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
