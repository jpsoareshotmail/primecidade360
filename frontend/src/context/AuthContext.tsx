import React, { createContext, useContext, useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { AuthUser, LoginRequest } from '../types'
import { authApi } from '../services/api'

/** O mesmo e-mail pode ter as duas contas: a porta por onde a pessoa entra diz qual usar. */
type Area = 'cidadao' | 'administracao'

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  login: (data: LoginRequest, area: Area) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const TOKEN_KEY = 'primecidade360_token'
const USER_KEY = 'primecidade360_user'

/** Lê o conteúdo do JWT (base64url em UTF-8). Retorna null se o token for inválido ou estiver vencido. */
function lerTokenValido(token: string | null): { municipioId?: string } | null {
  try {
    const base64 = token!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
    const payload = JSON.parse(new TextDecoder().decode(bytes))
    return payload.exp * 1000 > Date.now() ? payload : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const queryClient = useQueryClient()

  useEffect(() => {
    const stored = localStorage.getItem(USER_KEY)
    if (stored) {
      try {
        const payload = lerTokenValido(localStorage.getItem(TOKEN_KEY))
        if (!payload) throw new Error('sessão expirada')
        const parsedUser: AuthUser = JSON.parse(stored)
        if (!parsedUser.municipioId) parsedUser.municipioId = payload.municipioId
        setUser(parsedUser)
      } catch {
        localStorage.removeItem(USER_KEY)
        localStorage.removeItem(TOKEN_KEY)
      }
    }
    setLoading(false)
  }, [])

  // A cidade fica: é a mesma para qualquer conta
  const esquecerDados = () => queryClient.removeQueries({ predicate: q => q.queryKey[0] !== 'portal' })

  const login = async (data: LoginRequest, area: Area) => {
    const response = await authApi.login({ ...data, cidadao: area === 'cidadao' })
    esquecerDados() // não reaproveita dados da conta anterior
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
    esquecerDados()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {/* Espera ler a sessão: sem isso, as telas abririam como visitante */}
      {loading ? null : children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
