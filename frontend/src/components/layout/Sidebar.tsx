import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Building2, BarChart3, MessageSquareWarning,
  FileText, Newspaper, LogOut, X, MapPin
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const navItems = [
  { to: '/',              icon: LayoutDashboard,        label: 'Dashboard' },
  { to: '/obras',         icon: Building2,              label: 'Obras' },
  { to: '/indicadores',   icon: BarChart3,              label: 'Indicadores' },
  { to: '/denuncias',     icon: MessageSquareWarning,   label: 'Denúncias' },
  { to: '/transparencia', icon: FileText,               label: 'Transparência' },
  { to: '/noticias',      icon: Newspaper,              label: 'Notícias' },
]

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuth()

  return (
    <>
      {/* Overlay mobile */}
      {open && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-sidebar z-30
        flex flex-col transition-transform duration-300 ease-in-out
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary-600 rounded-lg p-1.5">
              <MapPin size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-sm leading-tight">PrimeCidade</h1>
              <span className="text-primary-400 text-xs font-medium">360°</span>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-primary-700 text-white'
                    : 'text-slate-400 hover:bg-sidebar-hover hover:text-white'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-slate-700">
          {user ? (
            <div className="flex items-center gap-3 px-3 py-2.5">
              <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {user.nome.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-medium truncate">{user.nome}</p>
                <p className="text-slate-400 text-xs truncate">{user.perfil}</p>
              </div>
              <button onClick={logout} className="text-slate-400 hover:text-white" title="Sair">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:text-white text-sm">
              <LogOut size={18} />
              Entrar
            </NavLink>
          )}
        </div>
      </aside>
    </>
  )
}
