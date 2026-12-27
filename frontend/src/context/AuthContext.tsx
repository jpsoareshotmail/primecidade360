import React, { createContext, useContext, useState, useEffect } from 'react'
import type { AuthUser, LoginRequest } from '../types'
import { authApi } from '../services/api'

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  login: (data: LoginRequest) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const TOKEN_KEY = 'primecidade360_token'
const USER_KEY = 'primecidade360_user'

function decodeMunicipioIdFromToken(token: string): string | undefined {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.municipioId ?? undefined
  } catch {
    return undefined
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem(USER_KEY)
    if (stored) {
      try {
        const parsedUser: AuthUser = JSON.parse(stored)
        // Fallback: decode municipioId from JWT if missing from stored session
        if (!parsedUser.municipioId) {
          const token = localStorage.getItem(TOKEN_KEY)
          if (token) {
            const mid = decodeMunicipioIdFromToken(token)
            if (mid) parsedUser.municipioId = mid
          }
        }
        setUser(parsedUser)
      } catch {
        localStorage.removeItem(USER_KEY)
        localStorage.removeItem(TOKEN_KEY)
      }
    }
    setLoading(false)
  }, [])

  const login = async (data: LoginRequest) => {
    const response = await authApi.login(data)
    const authUser: AuthUser = {
      usuarioId: response.usuarioId,
      nome: response.nome,
      email: response.email,
      perfil: response.perfil,
      token: response.token,
      municipioId: response.municipioId,
      municipioNome: response.municipioNome,
      municipioEstado: response.municipioEstado,
    }
    localStorage.setItem(TOKEN_KEY, response.token)
    localStorage.setItem(USER_KEY, JSON.stringify(authUser))
    setUser(authUser)
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
