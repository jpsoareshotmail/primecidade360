import { useState } from 'react'
import { Search, X, DollarSign, User, MapPin, Calendar, Building2 } from 'lucide-react'
import { ObraStatusBadge } from '../components/ui/StatusBadge'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ErroCarregamento from '../components/ui/ErroCarregamento'
import { useObras } from '../hooks/useApi'
import type { ObraResponse, StatusObra } from '../types'

const STATUS_OPTIONS: { value: StatusObra | ''; label: string }[] = [
  { value: '', label: 'Todos os Status' },
  { value: 'PLANEJADA', label: 'Planejada' },
  { value: 'EM_EXECUCAO', label: 'Em Execução' },
  { value: 'CONCLUIDA', label: 'Concluída' },
  { value: 'PARALISADA', label: 'Paralisada' },
  { value: 'CANCELADA', label: 'Cancelada' },
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value)
}

function ObraModal({ obra, onClose }: { obra: ObraResponse; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-xl w-full p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">{obra.titulo}</h2>
            <p className="text-sm text-slate-500 mt-0.5">{obra.categoria}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-slate-600">{obra.descricao}</p>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-xs text-slate-500">Valor do Contrato</p>
              <p className="font-semibold text-slate-800">{formatCurrency(obra.valorContrato || 0)}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-xs text-slate-500">Valor Executado</p>
              <p className="font-semibold text-slate-800">{formatCurrency(obra.valorExecutado || 0)}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-xs text-slate-500">Início</p>
              <p className="font-semibold text-slate-800">
                {obra.dataInicio ? new Date(obra.dataInicio).toLocaleDateString('pt-BR') : '—'}
              </p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-xs text-slate-500">Previsão de Fim</p>
              <p className="font-semibold text-slate-800">
                {obra.dataPrevistaFim ? new Date(obra.dataPrevistaFim).toLocaleDateString('pt-BR') : '—'}
              </p>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-slate-500">Execução</span>
              <span className="text-xs font-medium">{obra.percentualExecucao}%</span>
            </div>
            <div className="bg-slate-100 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full transition-all ${
                  obra.percentualExecucao >= 100 ? 'bg-green-500' :
                  obra.percentualExecucao >= 50 ? 'bg-amber-500' : 'bg-primary-600'
                }`}
                style={{ width: `${Math.min(obra.percentualExecucao, 100)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <ObraStatusBadge status={obra.status} />
            {obra.bairroNome && (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <MapPin size={12} /> {obra.bairroNome}
              </span>
            )}
            {obra.responsavel && (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <User size={12} /> {obra.responsavel}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Obras() {
  const [status, setStatus] = useState<StatusObra | ''>('')
  const [busca, setBusca] = useState('')
  const [selectedObra, setSelectedObra] = useState<ObraResponse | null>(null)

  const { data: obras, isLoading, isError, refetch } = useObras(status || undefined)

  const filteredObras = (obras || []).filter(o =>
    !busca || o.titulo.toLowerCase().includes(busca.toLowerCase()) ||
    o.categoria?.toLowerCase().includes(busca.toLowerCase()) ||
    o.bairroNome?.toLowerCase().includes(busca.toLowerCase())
  )

  return (
    <div className="space-y-5">
      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar obras..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
            className="input pl-9"
          />
        </div>
        <select
          value={status}
          onChange={e => setStatus(e.target.value as StatusObra | '')}
          className="input sm:w-48"
        >
          {STATUS_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : isError ? (
        <ErroCarregamento onRetry={refetch} />
      ) : (
        <>
          <p className="text-sm text-slate-500">{filteredObras.length} obra(s) encontrada(s)</p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredObras.map(obra => (
              <div
                key={obra.id}
                className="card cursor-pointer hover:shadow-card-hover transition-shadow duration-200"
                onClick={() => setSelectedObra(obra)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0 pr-2">
                    <p className="font-semibold text-slate-800 leading-tight line-clamp-2">{obra.titulo}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{obra.categoria}</p>
                  </div>
                  <ObraStatusBadge status={obra.status} />
                </div>

                <div className="space-y-2 mb-3">
                  {obra.bairroNome && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin size={12} className="text-slate-400" />
                      {obra.bairroNome}
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <DollarSign size={12} className="text-slate-400" />
                    {formatCurrency(obra.valorContrato || 0)}
                  </div>
                  {obra.responsavel && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <User size={12} className="text-slate-400" />
                      {obra.responsavel}
                    </div>
                  )}
                  {obra.dataPrevistaFim && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar size={12} className="text-slate-400" />
                      Previsão: {new Date(obra.dataPrevistaFim).toLocaleDateString('pt-BR')}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-slate-500">Execução</span>
                    <span className="text-xs font-semibold text-slate-700">{obra.percentualExecucao}%</span>
                  </div>
                  <div className="bg-slate-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        obra.percentualExecucao >= 100 ? 'bg-green-500' :
                        obra.status === 'PARALISADA' ? 'bg-red-400' : 'bg-primary-600'
                      }`}
                      style={{ width: `${Math.min(obra.percentualExecucao, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredObras.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <Building2 size={40} className="mx-auto mb-2 opacity-30" />
              <p>Nenhuma obra encontrada</p>
            </div>
          )}
        </>
      )}

      {selectedObra && (
        <ObraModal obra={selectedObra} onClose={() => setSelectedObra(null)} />
      )}
    </div>
  )
}
