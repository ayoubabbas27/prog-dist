import type { ReactNode } from 'react'
import { createContext, useEffect, useContext, useState } from 'react'
import { clearStoredAuth, readStoredAuth } from '../hooks/api'
import { loginRequest, logoutRequest, meRequest, type AuthUser } from '../hooks/auth'

export type Role = 'admin' | 'user'

export type User = AuthUser

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
  isAuthenticated: boolean
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const stored = readStoredAuth()
    if (!stored) return

    meRequest()
      .then((currentUser) => setUser(currentUser))
      .catch(() => {
        clearStoredAuth()
        setUser(null)
      })
  }, [])

  const login = async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const result = await loginRequest(email, password)
      setUser(result.user)
      return { ok: true }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Email ou mot de passe incorrect.'
      return { ok: false, error: message }
    }
  }

  const logout = async () => {
    setUser(null)
    const stored = readStoredAuth()
    try {
      await logoutRequest(stored?.refreshToken)
    } catch {
      clearStoredAuth()
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
