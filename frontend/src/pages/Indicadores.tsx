import { useState } from 'react'
import { TrendingUp, TrendingDown, Target, Heart, GraduationCap, Shield, DollarSign, Building2, Leaf, BarChart3 } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ErroCarregamento from '../components/ui/ErroCarregamento'
import LineChart from '../components/charts/LineChart'
import { useIndicadoresPorCategoria, useIndicadorHistorico } from '../hooks/useApi'
import type { IndicadorCategoriaResponse, IndicadorResponse } from '../types'

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  SAUDE:          <Heart size={18} />,
  EDUCACAO:       <GraduationCap size={18} />,
  SEGURANCA:      <Shield size={18} />,
  FINANCAS:       <DollarSign size={18} />,
  INFRAESTRUTURA: <Building2 size={18} />,
  MEIO_AMBIENTE:  <Leaf size={18} />,
}

const CATEGORY_LABELS: Record<string, string> = {
  SAUDE:          'Saúde',
  EDUCACAO:       'Educação',
  SEGURANCA:      'Segurança',
  FINANCAS:       'Finanças',
  INFRAESTRUTURA: 'Infraestrutura',
  MEIO_AMBIENTE:  'Meio Ambiente',
}

function IndicadorCard({ ind, selected, onSelect }: { ind: IndicadorResponse; selected: boolean; onSelect: () => void }) {
  const hasVariacao = ind.variacaoPercentual != null
  const hasValor = ind.ultimoValor != null

  return (
    <div
      className={`card cursor-pointer border-2 transition-all duration-200 ${
        selected ? 'border-primary-500 shadow-card-hover' : 'border-transparent hover:border-slate-200'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="text-sm font-semibold text-slate-800 leading-tight">{ind.nome}</h4>
        {ind.acimaMetа && (
          <span className="text-green-600 flex-shrink-0" title="Acima da meta"><Target size={14} /></span>
        )}
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold text-slate-800">
            {hasValor
              ? (ind.ultimoValor! >= 1_000_000
                ? `R$ ${(ind.ultimoValor! / 1_000_000).toFixed(1)}M`
                : ind.ultimoValor!.toLocaleString('pt-BR', { maximumFractionDigits: 1 }))
              : '—'}
          </p>
          <p className="text-xs text-slate-400">{ind.unidadeMedida}</p>
        </div>

        {hasVariacao && (
          <div className={`flex items-center gap-0.5 text-xs font-medium ${
            ind.variacaoPercentual! > 0 ? 'text-green-600' : 'text-red-500'
          }`}>
            {ind.variacaoPercentual! > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(ind.variacaoPercentual!).toFixed(1)}%
          </div>
        )}
      </div>

      {ind.metaValor != null && (
        <div className="mt-2 pt-2 border-t border-slate-50">
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Meta: {ind.metaValor.toLocaleString('pt-BR')}</span>
            <span className={ind.acimaMetа ? 'text-green-600' : 'text-amber-500'}>
              {ind.acimaMetа ? 'Atingida' : 'Em progresso'}
            </span>
          </div>
          {hasValor && (
            <div className="bg-slate-100 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full ${ind.acimaMetа ? 'bg-green-500' : 'bg-amber-500'}`}
                style={{ width: `${Math.min((ind.ultimoValor! / ind.metaValor) * 100, 100)}%` }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function HistoricoChart({ indicadorId, nome, cor }: { indicadorId: string; nome: string; cor: string }) {
  const { data: historico, isLoading } = useIndicadorHistorico(indicadorId)

  if (isLoading) return <LoadingSpinner size="sm" />

  const chartData = (historico ?? []).map(v => ({
    data: new Date(v.dataReferencia).toLocaleDateString('pt-BR', { month: 'short' }),
    [nome]: v.valor,
  }))

  return (
    <div className="card mt-4">
      <h4 className="text-sm font-semibold text-slate-700 mb-3">Histórico: {nome}</h4>
      <LineChart
        data={chartData}
        lines={[{ key: nome, name: nome, color: cor }]}
        xKey="data"
        height={200}
      />
    </div>
  )
}

export default function Indicadores() {
  const [activeTab, setActiveTab] = useState(0)
  const [selectedIndicador, setSelectedIndicador] = useState<IndicadorResponse | null>(null)

  const { data: cats = [], isLoading, isError, refetch } = useIndicadoresPorCategoria()

  const activeCat = cats[activeTab] ?? cats[0]

  if (isLoading) return <LoadingSpinner />
  if (isError) return <ErroCarregamento onRetry={refetch} />

  if (!activeCat) return (
    <div className="flex flex-col items-center justify-center py-24 text-slate-400">
      <BarChart3 size={48} className="mb-4 opacity-30" />
      <p className="font-medium text-slate-600">Nenhum indicador cadastrado</p>
      <p className="text-sm mt-1">Os indicadores serão exibidos após configuração do módulo.</p>
    </div>
  )

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {cats.map((cat, i) => (
          <button
            key={cat.categoriaId}
            onClick={() => { setActiveTab(i); setSelectedIndicador(null) }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === i
                ? 'text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
            style={activeTab === i ? { backgroundColor: cat.categoriaCor } : {}}
          >
            {CATEGORY_ICONS[cat.categoriaNome] ?? <span style={{ color: cat.categoriaCor }}>●</span>}
            {CATEGORY_LABELS[cat.categoriaNome] ?? cat.categoriaNome}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === i ? 'bg-white/20' : 'bg-slate-100'}`}>
              {cat.totalIndicadores}
            </span>
          </button>
        ))}
      </div>

      {/* Conteúdo da categoria ativa */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-slate-800">
              {CATEGORY_LABELS[activeCat.categoriaNome] ?? activeCat.categoriaNome}
            </h3>
            <p className="text-xs text-slate-400">
              {activeCat.indicadoresAcimaMetа} de {activeCat.totalIndicadores} indicadores atingiram a meta
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {activeCat.indicadores.map(ind => (
            <IndicadorCard
              key={ind.id}
              ind={ind}
              selected={selectedIndicador?.id === ind.id}
              onSelect={() => setSelectedIndicador(prev => prev?.id === ind.id ? null : ind)}
            />
          ))}
        </div>

        {selectedIndicador && (
          <HistoricoChart
            indicadorId={selectedIndicador.id}
            nome={selectedIndicador.nome}
            cor={activeCat.categoriaCor}
          />
        )}
      </div>
    </div>
  )
}
