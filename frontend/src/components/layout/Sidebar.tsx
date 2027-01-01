import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Building2, BarChart3, MessageSquareWarning,
  FileText, Newspaper, LogOut, X, Landmark, Flower2, Users, UserCheck,
  Heart, GraduationCap, ShieldCheck, DollarSign, Hammer, Leaf, Store, Home, Inbox, Globe, BadgeCheck, MessagesSquare, Map,
} from 'lucide-react'
import { useCidade } from '../../context/CidadeContext'
import { useAuth } from '../../context/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { chatApi } from '../../services/chat'
import { administrador, somenteLeitura } from '../../services/perfil'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

type NavItem = { to: string; icon: React.ElementType; label: string; adminOnly: boolean; oculto?: string[] }
type NavGroup = { grupo: string | null; items: NavItem[] }

/** Perfis de consulta não veem CPF nem conversas de cidadãos. */
const SEM_CONTATO = ['VEREADOR', 'PROCURADOR', 'CONTROLADOR']
const navGroups: NavGroup[] = [
  {
    grupo: null,
    items: [
      { to: '/administracao/painel', icon: LayoutDashboard, label: 'Painel', adminOnly: false },
      { to: '/administracao/atendimentos', icon: Inbox, label: 'Atendimentos', adminOnly: false, oculto: ['VEREADOR'] },
      { to: '/administracao/conversas', icon: MessagesSquare, label: 'Conversas', adminOnly: false, oculto: SEM_CONTATO },
    ],
  },
  {
    grupo: 'Cidade',
    items: [
      { to: '/administracao/obras',         icon: Building2,            label: 'Obras',         adminOnly: false },
      { to: '/administracao/indicadores',   icon: BarChart3,            label: 'Indicadores',   adminOnly: false },
      { to: '/administracao/atendimento',   icon: MessageSquareWarning, label: 'Novo pedido',   adminOnly: false },
      { to: '/administracao/transparencia', icon: FileText,             label: 'Transparência', adminOnly: false },
      { to: '/administracao/noticias',      icon: Newspaper,            label: 'Notícias',      adminOnly: false },
    ],
  },
  {
    grupo: 'Setores Municipais',
    items: [
      { to: '/administracao/saude',          icon: Heart,        label: 'Saúde',          adminOnly: false },
      { to: '/administracao/educacao',       icon: GraduationCap,label: 'Educação',       adminOnly: false },
      { to: '/administracao/seguranca',      icon: ShieldCheck,  label: 'Segurança',      adminOnly: false },
      { to: '/administracao/financas',       icon: DollarSign,   label: 'Finanças',       adminOnly: false },
      { to: '/administracao/infraestrutura', icon: Hammer,       label: 'Infraestrutura', adminOnly: false },
      { to: '/administracao/meio-ambiente',  icon: Leaf,         label: 'Meio Ambiente',  adminOnly: false },
      { to: '/administracao/cemiterio',      icon: Flower2,      label: 'Cemitério',      adminOnly: false },
    ],
  },
  {
    grupo: 'Administração',
    items: [
      { to: '/administracao/site',      icon: Globe,     label: 'Site da cidade', adminOnly: true },
      { to: '/administracao/municipes', icon: UserCheck, label: 'Munícipes',  adminOnly: false },
      { to: '/administracao/cidadaos',  icon: BadgeCheck,    label: 'Contas de cidadãos', adminOnly: false, oculto: SEM_CONTATO },
      { to: '/administracao/empresas',  icon: Store,     label: 'Empresas',   adminOnly: false },
      { to: '/administracao/imoveis',   icon: Home,      label: 'Imóveis',    adminOnly: false },
      { to: '/administracao/mapa-iptu', icon: Map,       label: 'Mapa do IPTU', adminOnly: false, oculto: SEM_CONTATO },
      { to: '/administracao/usuarios',  icon: Users,     label: 'Equipe',     adminOnly: true  },
    ],
  },
]

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const cidade = useCidade()
  const { data: novas } = useQuery({ queryKey: ['chat-novas'], queryFn: chatApi.comNovas, refetchInterval: 30000, enabled: !!user && !somenteLeitura(user.perfil) })

  const handleLogout = () => {
    logout()
    navigate('/administracao')
  }

  return (
    <>
      {/* Overlay mobile */}
      {open && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-200 z-30
        flex flex-col transition-transform duration-300 ease-in-out
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between px-4 h-16 bg-primary-800 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {cidade.brasaoUrl
              ? <img src={cidade.brasaoUrl} alt="" className="w-10 h-10 object-contain bg-white rounded p-0.5 flex-shrink-0" />
              : <Landmark size={24} strokeWidth={1.75} className="text-white flex-shrink-0" />}
            <div className="min-w-0">
              <NavLink to="/" title="Abrir o site da cidade">
                <p className="text-primary-200 text-xs leading-tight">Prefeitura de</p>
                <p className="text-white font-bold text-sm leading-tight line-clamp-2 mt-0.5">{cidade.nome} - {cidade.estado}</p>
              </NavLink>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-white" aria-label="Fechar menu">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          {navGroups.map((group, gi) => {
            const visible = group.items.filter(
              item => (!item.adminOnly || administrador(user?.perfil)) && !item.oculto?.includes(user?.perfil ?? '')
            )
            if (!visible.length) return null
            return (
              <div key={gi} className="mb-3">
                {group.grupo && (
                  <p className="px-3 pt-2 pb-1 text-xs font-semibold text-slate-500">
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
                        `flex items-center gap-3 px-3 py-2 text-sm font-medium border-l-4 transition-colors duration-150 ${
                          isActive
                            ? 'bg-primary-50 border-primary-700 text-primary-800 font-semibold'
                            : 'border-transparent text-slate-700 hover:bg-slate-100'
                        }`
                      }
                    >
                      <item.icon size={18} />
                      {item.label}
                      {item.to === '/administracao/conversas' && !!novas && <span className="ml-auto bg-red-700 text-white text-xs font-bold rounded-full px-2 py-0.5" aria-label={`${novas} com mensagem nova`}>{novas}</span>}
                    </NavLink>
                  ))}
                </div>
              </div>
            )
          })}
        </nav>

        {/* User */}
        <div className="px-3 py-3 border-t border-slate-200">
          {user && (
            <div className="flex items-center gap-3 px-3 py-2.5">
              <NavLink
                to="/administracao/perfil"
                onClick={onClose}
                className="flex items-center gap-3 flex-1 min-w-0 hover:opacity-80 transition-opacity"
              >
                <div className="w-8 h-8 bg-primary-800 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {user.nome.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-800 text-xs font-semibold truncate">{user.nome}</p>
                  <p className="text-slate-500 text-xs truncate">{user.perfil}</p>
                </div>
              </NavLink>
              <button onClick={handleLogout} className="text-slate-500 hover:text-primary-800" title="Sair" aria-label="Sair">
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
