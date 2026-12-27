import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isCidadao } from '../services/perfil'
import LoadingSpinner from './ui/LoadingSpinner'

/** Protege as telas internas. O backend faz a checagem de verdade; aqui é só navegação. */
export default function RequerLogin({ interno = false }: { interno?: boolean }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingSpinner size="lg" />
  if (!user) return <Navigate to="/login" replace state={{ de: location.pathname }} />
  if (interno && isCidadao(user.perfil)) return <Navigate to="/app/atendimento" replace />
  return <Outlet />
}
