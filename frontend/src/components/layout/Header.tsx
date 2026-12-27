import { Menu, Bell, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { isCidadao } from '../../services/perfil'
import { Link, useNavigate } from 'react-router-dom'

interface HeaderProps {
  onMenuToggle: () => void
  title: string
}

export default function Header({ onMenuToggle, title }: HeaderProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <header className="bg-white border-b border-slate-100 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <button onClick={onMenuToggle} className="lg:hidden text-slate-500 hover:text-slate-800 p-1">
          <Menu size={22} />
        </button>
        <div>
          <h2 className="text-slate-800 font-semibold text-base leading-tight">{title}</h2>
          <p className="text-slate-400 text-xs hidden sm:block capitalize">{today}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {user && !isCidadao(user.perfil) && (
          <button
            onClick={() => navigate('/app/notificacoes')}
            className="relative p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
            title="Notificações"
          >
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
          </button>
        )}
        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="w-8 h-8 bg-primary-800 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {user.nome.charAt(0)}
            </div>
            <span className="text-slate-700 text-sm font-medium hidden sm:block">{user.nome.split(' ')[0]}</span>
          </div>
        ) : (
          <Link to="/login" className="flex items-center gap-1.5 text-slate-500 hover:text-primary-800 text-sm font-medium">
            <User size={16} />
            <span className="hidden sm:block">Entrar</span>
          </Link>
        )}
      </div>
    </header>
  )
}
