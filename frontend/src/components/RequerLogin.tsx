import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isCidadao } from '../services/perfil'

/** Protege as telas internas. O backend faz a checagem de verdade; aqui é só navegação. */
export default function RequerLogin() {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/administracao" replace state={{ de: location.pathname }} />
  if (isCidadao(user.perfil)) return <Navigate to="/cidadao/inicio" replace />
  return <Outlet />
}
