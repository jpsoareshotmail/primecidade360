import { useCidade } from '../context/CidadeContext'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell, AlertTriangle, FileText, MessageSquareWarning,
  ShieldAlert, CheckCircle, Info, ArrowLeft,
} from 'lucide-react'
import api from '../services/api'

interface Notificacao {
  id: string
  tipo: string
  nivel: string
  titulo: string
  descricao: string
  modulo: string
  moduloLabel: string
  criadoEm: string
}

const MODULO_ROUTE: Record<string, string> = {
  seguranca:      '/administracao/seguranca',
  financas:       '/administracao/financas',
  educacao:       '/administracao/educacao',
  saude:          '/administracao/saude',
  cemiterio:      '/administracao/cemiterio',
  infraestrutura: '/administracao/infraestrutura',
  'meio-ambiente':'/administracao/meio-ambiente',
  atendimentos:   '/administracao/atendimentos',
}

function NivelBadge({ nivel }: { nivel: string }) {
  if (nivel === 'CRITICO') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
      <AlertTriangle size={10} /> Crítico
    </span>
  )
  if (nivel === 'AVISO') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
      <ShieldAlert size={10} /> Atenção
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
      <Info size={10} /> Info
    </span>
  )
}

function TipoIcon({ tipo }: { tipo: string }) {
  const cls = 'flex-shrink-0'
  if (tipo === 'ATENDIMENTO')  return <MessageSquareWarning size={18} className={`${cls} text-orange-500`} />
  if (tipo === 'CONTRATO')  return <FileText size={18} className={`${cls} text-purple-500`} />
  return <Bell size={18} className={`${cls} text-slate-500`} />
}

function nivelBorder(nivel: string) {
  if (nivel === 'CRITICO') return 'border-l-red-400'
  if (nivel === 'AVISO')   return 'border-l-amber-400'
  return 'border-l-blue-300'
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function Notificacoes() {
  const navigate = useNavigate()
  const [items, setItems] = useState<Notificacao[]>([])
  const [loading, setLoading] = useState(true)

  const municipioId = useCidade().municipioId

  useEffect(() => {
    api.get<Notificacao[]>(`/notificacoes?municipioId=${municipioId}`)
      .then(r => setItems(r.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [municipioId])

  const criticos = items.filter(n => n.nivel === 'CRITICO')
  const avisos   = items.filter(n => n.nivel === 'AVISO')
  const infos    = items.filter(n => n.nivel === 'INFO')

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-800">Notificações</h1>
          <p className="text-xs text-slate-400">{items.length} notificação{items.length !== 1 ? 'ões' : ''} ativa{items.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="ml-auto flex gap-2 text-xs">
          {criticos.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 text-red-700 font-semibold">
              <AlertTriangle size={11} /> {criticos.length} crítica{criticos.length !== 1 ? 's' : ''}
            </span>
          )}
          {avisos.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-100 text-amber-700 font-semibold">
              <ShieldAlert size={11} /> {avisos.length} atenção
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mb-4">
            <CheckCircle size={28} className="text-green-500" />
          </div>
          <p className="text-slate-700 font-semibold">Tudo certo por aqui!</p>
          <p className="text-slate-400 text-sm mt-1">Nenhuma notificação pendente para o seu município.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(n => (
            <button
              key={n.id}
              onClick={() => navigate(MODULO_ROUTE[n.modulo] ?? '/administracao/painel')}
              className={`w-full text-left bg-white border border-slate-100 border-l-4 ${nivelBorder(n.nivel)} rounded-xl px-4 py-3.5 hover:shadow-md transition-all duration-150 group`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <TipoIcon tipo={n.tipo} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <NivelBadge nivel={n.nivel} />
                    <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full font-medium">
                      {n.moduloLabel}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800 leading-snug group-hover:text-primary-700 transition-colors">
                    {n.titulo}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.descricao}</p>
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap flex-shrink-0 mt-0.5">
                  {formatDate(n.criadoEm)}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
