import { useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import * as authService from './authService'
import type { Role, User } from './authService'

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => authService.getSession())
  const [adminExists, setAdminExists] = useState(() => authService.hasAdmin())

  const signIn = async (email: string, password: string) => {
    const logged = await authService.login(email, password)
    setUser(logged)
    return logged
  }

  const signUp = async (email: string, password: string, role?: Role) => {
    const created = await authService.register(email, password, role)
    setUser(created)
    setAdminExists(authService.hasAdmin())
    return created
  }

  const signOut = () => {
    authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ user, adminExists, signIn, signUp, signOut }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
