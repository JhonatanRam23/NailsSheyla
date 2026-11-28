import { createContext } from 'react'
import type { Role, User } from './authService'

export interface AuthContextValue {
  user: User | null
  adminExists: boolean
  signIn: (email: string, password: string) => Promise<User>
  signUp: (email: string, password: string, role?: Role) => Promise<User>
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
