import type { StatusObra, StatusDenuncia, PrioridadeDenuncia } from '../../types'

const obraColors: Record<StatusObra, string> = {
  PLANEJADA:    'bg-blue-100 text-blue-700',
  EM_EXECUCAO:  'bg-amber-100 text-amber-700',
  CONCLUIDA:    'bg-green-100 text-green-700',
  PARALISADA:   'bg-red-100 text-red-600',
  CANCELADA:    'bg-slate-100 text-slate-600',
}

const obraLabels: Record<StatusObra, string> = {
  PLANEJADA:   'Planejada',
  EM_EXECUCAO: 'Em Execução',
  CONCLUIDA:   'Concluída',
  PARALISADA:  'Paralisada',
  CANCELADA:   'Cancelada',
}

const denunciaColors: Record<StatusDenuncia, string> = {
  ABERTA:       'bg-blue-100 text-blue-700',
  EM_ANALISE:   'bg-purple-100 text-purple-700',
  EM_ANDAMENTO: 'bg-amber-100 text-amber-700',
  RESOLVIDA:    'bg-green-100 text-green-700',
  ARQUIVADA:    'bg-slate-100 text-slate-600',
}

const denunciaLabels: Record<StatusDenuncia, string> = {
  ABERTA:       'Aberta',
  EM_ANALISE:   'Em Análise',
  EM_ANDAMENTO: 'Em Andamento',
  RESOLVIDA:    'Resolvida',
  ARQUIVADA:    'Arquivada',
}

const prioridadeColors: Record<PrioridadeDenuncia, string> = {
  BAIXA:   'bg-slate-100 text-slate-600',
  MEDIA:   'bg-blue-100 text-blue-700',
  ALTA:    'bg-orange-100 text-orange-700',
  URGENTE: 'bg-red-100 text-red-700',
}

const prioridadeLabels: Record<PrioridadeDenuncia, string> = {
  BAIXA:   'Baixa',
  MEDIA:   'Média',
  ALTA:    'Alta',
  URGENTE: 'Urgente',
}

export function ObraStatusBadge({ status }: { status: StatusObra }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${obraColors[status]}`}>
      {obraLabels[status]}
    </span>
  )
}

export function DenunciaStatusBadge({ status }: { status: StatusDenuncia }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${denunciaColors[status]}`}>
      {denunciaLabels[status]}
    </span>
  )
}

export function PrioridadeBadge({ prioridade }: { prioridade: PrioridadeDenuncia }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${prioridadeColors[prioridade]}`}>
      {prioridadeLabels[prioridade]}
    </span>
  )
}
