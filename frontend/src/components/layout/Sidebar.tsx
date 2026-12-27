import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Building2, BarChart3, MessageSquareWarning,
  FileText, Newspaper, LogOut, X, MapPin, Flower2, Users, UserCheck,
  Heart, GraduationCap, ShieldCheck, DollarSign, Hammer, Leaf, Store, Home, Inbox,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { administrador, isCidadao } from '../../services/perfil'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

type NavItem = { to: string; icon: React.ElementType; label: string; adminOnly: boolean; oculto?: string[] }
type NavGroup = { grupo: string | null; items: NavItem[]; interno?: boolean }

const navGroups: NavGroup[] = [
  {
    grupo: null,
    interno: true,
    items: [
      { to: '/app/dashboard', icon: LayoutDashboard, label: 'Dashboard', adminOnly: false },
      { to: '/app/atendimentos', icon: Inbox, label: 'Atendimentos', adminOnly: false, oculto: ['VEREADOR'] },
    ],
  },
  {
    grupo: 'Gestão',
    items: [
      { to: '/app/obras',         icon: Building2,            label: 'Obras',         adminOnly: false },
      { to: '/app/indicadores',   icon: BarChart3,            label: 'Indicadores',   adminOnly: false },
      { to: '/app/atendimento',   icon: MessageSquareWarning, label: 'Novo pedido',   adminOnly: false },
      { to: '/app/transparencia', icon: FileText,             label: 'Transparência', adminOnly: false },
      { to: '/app/noticias',      icon: Newspaper,            label: 'Notícias',      adminOnly: false },
    ],
  },
  {
    grupo: 'Setores Municipais',
    interno: true,
    items: [
      { to: '/app/saude',          icon: Heart,        label: 'Saúde',          adminOnly: false },
      { to: '/app/educacao',       icon: GraduationCap,label: 'Educação',       adminOnly: false },
      { to: '/app/seguranca',      icon: ShieldCheck,  label: 'Segurança',      adminOnly: false },
      { to: '/app/financas',       icon: DollarSign,   label: 'Finanças',       adminOnly: false },
      { to: '/app/infraestrutura', icon: Hammer,       label: 'Infraestrutura', adminOnly: false },
      { to: '/app/meio-ambiente',  icon: Leaf,         label: 'Meio Ambiente',  adminOnly: false },
      { to: '/app/cemiterio',      icon: Flower2,      label: 'Cemitério',      adminOnly: false },
    ],
  },
  {
    grupo: 'Administração',
    interno: true,
    items: [
      { to: '/app/municipes', icon: UserCheck, label: 'Munícipes',  adminOnly: false },
      { to: '/app/empresas',  icon: Store,     label: 'Empresas',   adminOnly: false },
      { to: '/app/imoveis',   icon: Home,      label: 'Imóveis',    adminOnly: false },
      { to: '/app/usuarios',  icon: Users,     label: 'Equipe',     adminOnly: true  },
    ],
  },
]

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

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
            <div className="bg-primary-600 rounded-lg p-1.5 flex-shrink-0">
              <MapPin size={18} className="text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-white font-bold text-sm leading-tight">Cidade360</h1>
              {user?.municipioNome && (
                <p className="text-slate-400 text-xs truncate leading-tight mt-0.5">
                  {user.municipioNome}{user.municipioEstado ? ` - ${user.municipioEstado}` : ''}
                </p>
              )}
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          {navGroups.map((group, gi) => {
            if (group.interno && (!user || isCidadao(user.perfil))) return null
            const visible = group.items.filter(
              item => (!item.adminOnly || administrador(user?.perfil)) && !item.oculto?.includes(user?.perfil ?? '')
            )
            if (!visible.length) return null
            return (
              <div key={gi} className="mb-3">
                {group.grupo && (
                  <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {group.grupo}
                  </p>
                )}
                <div className="space-y-0.5">
                  {visible.map(item => (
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
                </div>
              </div>
            )
          })}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-slate-700">
          {user ? (
            <div className="flex items-center gap-3 px-3 py-2.5">
              <NavLink
                to="/app/perfil"
                onClick={onClose}
                className="flex items-center gap-3 flex-1 min-w-0 hover:opacity-80 transition-opacity"
              >
                <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {user.nome.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-medium truncate">{user.nome}</p>
                  <p className="text-slate-400 text-xs truncate">{user.perfil}</p>
                </div>
              </NavLink>
              <button onClick={handleLogout} className="text-slate-400 hover:text-white" title="Sair">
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
