import type { StatusObra } from '../../types'
import { PRIORIDADES } from '../../services/atendimento'
import type { Prioridade } from '../../services/atendimento'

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

const prioridadeColors: Record<Prioridade, string> = {
  BAIXA:   'bg-slate-100 text-slate-600',
  MEDIA:   'bg-blue-100 text-blue-700',
  ALTA:    'bg-orange-100 text-orange-700',
  URGENTE: 'bg-red-100 text-red-700',
}

export function ObraStatusBadge({ status }: { status: StatusObra }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${obraColors[status]}`}>
      {obraLabels[status]}
    </span>
  )
}

export function PrioridadeBadge({ prioridade }: { prioridade: Prioridade }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${prioridadeColors[prioridade]}`}>
      {PRIORIDADES[prioridade]}
    </span>
  )
}
