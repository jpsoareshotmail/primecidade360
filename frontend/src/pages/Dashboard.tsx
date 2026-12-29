import { Building2, FileText, AlertTriangle, DollarSign, TrendingUp, Newspaper, CheckCircle, Users, Store, Home, Receipt, Clock, Globe } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { administrador } from '../services/perfil'
import KPICard from '../components/ui/KPICard'
import BarChart from '../components/charts/BarChart'
import PieChart from '../components/charts/PieChart'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ErroCarregamento from '../components/ui/ErroCarregamento'
import { ObraStatusBadge } from '../components/ui/StatusBadge'
import { useDashboardSummary, useObras, useResumoAtendimentos, useNoticias, useIndicadoresPorCategoria } from '../hooks/useApi'

function formatCurrency(value: number) {
  if (value >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `R$ ${(value / 1_000).toFixed(0)}K`
  return `R$ ${value.toFixed(0)}`
}

export default function Dashboard() {
  const { user } = useAuth()
  const { data: summary, isLoading: loadingSummary, isError, refetch } = useDashboardSummary()
  const { data: obras } = useObras()
  const { data: atendimentos } = useResumoAtendimentos()
  const { data: noticias } = useNoticias()
  const { data: indicadores } = useIndicadoresPorCategoria()

  if (loadingSummary) return <LoadingSpinner size="lg" />
  if (isError || !summary) return <ErroCarregamento onRetry={refetch} />

  const obrasByStatus = [
    { status: 'Planejadas',    value: summary.totalObras - summary.obrasEmExecucao - summary.obrasConcluidas - summary.obrasParalisadas, fill: '#3571a8' },
    { status: 'Em Execução',   value: summary?.obrasEmExecucao || 0,   fill: '#d9a514' },
    { status: 'Concluídas',    value: summary?.obrasConcluidas || 0,   fill: '#2f8757' },
    { status: 'Paralisadas',   value: summary?.obrasParalisadas || 0,  fill: '#b3372f' },
  ]

  const barData = obrasByStatus.map(o => ({ status: o.status, Obras: o.value }))

  const indicadoresPorArea = (indicadores ?? []).map(cat => ({
    area: cat.categoriaNome.replace(/_/g, ' '),
    'Na meta': cat.indicadoresAcimaMetа,
    'Fora da meta': cat.totalIndicadores - cat.indicadoresAcimaMetа,
  }))
  const totalIndicadores = (indicadores ?? []).reduce((soma, cat) => soma + cat.totalIndicadores, 0)

  const assuntos = Object.entries(atendimentos?.porAssunto ?? {}).sort(([, a], [, b]) => b - a)
  const atendimentosPorAssunto = [
    ...assuntos.slice(0, 5),
    ...(assuntos.length > 5 ? [['Demais', assuntos.slice(5).reduce((s, [, n]) => s + n, 0)] as [string, number]] : []),
  ].map(([name, value], i) => ({ name, value, color: ['#b3372f', '#d9a514', '#2f8757', '#3571a8', '#8fb4d6', '#64748b'][i] }))

  const top5Obras = obras?.slice(0, 5) || []

  const totalIndicadoresAcimaMeta = indicadores
    ? indicadores.reduce((sum, cat) => sum + cat.indicadoresAcimaMetа, 0)
    : summary?.indicadoresAcimaMetа || 0

  return (
    <div className="space-y-6">
      {/* Header da cidade */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
        <h1 className="text-2xl font-bold text-primary-900">{summary?.nomeMunicipio || 'Município'} - {summary?.estadoMunicipio}</h1>
        <p className="text-slate-600 text-sm mt-0.5">Resumo da gestão municipal</p>
        </div>
        {administrador(user?.perfil) && (
          <Link to="/administracao/site" className="btn-primary text-sm inline-flex items-center gap-2"><Globe size={16} /> Editar o site da cidade</Link>
        )}
      </div>

      {/* Cadastros e Patrimônio */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <KPICard
          title="Munícipes"
          value={(summary?.totalMunicipes || 0).toLocaleString('pt-BR')}
          subtitle="cidadãos cadastrados"
          icon={<Users size={20} className="text-indigo-700" />}
          iconBg="bg-indigo-100"
          color="text-indigo-700"
        />
        <KPICard
          title="Empresas"
          value={(summary?.totalEmpresas || 0).toLocaleString('pt-BR')}
          subtitle="cadastradas no município"
          icon={<Store size={20} className="text-blue-700" />}
          iconBg="bg-blue-100"
          color="text-blue-700"
        />
        <KPICard
          title="Imóveis (IPTU)"
          value={(summary?.totalImoveis || 0).toLocaleString('pt-BR')}
          subtitle="imóveis cadastrados"
          icon={<Home size={20} className="text-teal-700" />}
          iconBg="bg-teal-100"
          color="text-teal-700"
        />
      </div>

      {/* Impostos de empresas — exercício vigente */}
      {((summary?.impostosEmpresaPendentes || 0) + (summary?.impostosEmpresaPagos || 0)) > 0 && (
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Impostos de Empresas — Exercício {new Date().getFullYear()}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
              <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Clock size={16} className="text-amber-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-amber-800">{summary?.impostosEmpresaPendentes || 0}</p>
                <p className="text-xs text-amber-600">Pendentes / Vencidos</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3">
              <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <CheckCircle size={16} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-emerald-800">{summary?.impostosEmpresaPagos || 0}</p>
                <p className="text-xs text-emerald-600">Pagos</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
              <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Receipt size={16} className="text-red-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-red-800">{formatCurrency(summary?.impostosEmpresaSomaPendente || 0)}</p>
                <p className="text-xs text-red-500">A arrecadar</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3">
              <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <DollarSign size={16} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-800">{formatCurrency(summary?.impostosEmpresaSomaPaga || 0)}</p>
                <p className="text-xs text-emerald-600">Já arrecadado</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPICard
          title="Total de Obras"
          value={summary?.totalObras || 0}
          subtitle={`${summary?.obrasEmExecucao || 0} em execução`}
          icon={<Building2 size={20} className="text-primary-700" />}
          iconBg="bg-primary-100"
        />
        <KPICard
          title="Obras Concluídas"
          value={`${summary?.percentualObrasConcluidas?.toFixed(0) || 0}%`}
          subtitle={`${summary?.obrasConcluidas || 0} obras`}
          icon={<CheckCircle size={20} className="text-green-700" />}
          iconBg="bg-green-100"
          color="text-green-700"
        />
        <KPICard
          title="Atendimentos Pendentes"
          value={summary?.atendimentosPendentes || 0}
          subtitle={`${summary?.totalAtendimentos || 0} no total`}
          icon={<AlertTriangle size={20} className="text-amber-600" />}
          iconBg="bg-amber-100"
          color="text-amber-700"
        />
        <KPICard
          title="Total Contratos"
          value={formatCurrency(summary?.valorTotalContratos || 0)}
          subtitle={`${summary?.totalContratos || 0} contratos`}
          icon={<FileText size={20} className="text-violet-700" />}
          iconBg="bg-violet-100"
          color="text-violet-700"
        />
        <KPICard
          title="Indicadores na Meta"
          value={totalIndicadoresAcimaMeta}
          subtitle={`de ${totalIndicadores} indicadores`}
          icon={<TrendingUp size={20} className="text-blue-700" />}
          iconBg="bg-blue-100"
          color="text-blue-700"
        />
        <KPICard
          title="Receita do Mês"
          value={formatCurrency(summary?.receitaMes || 0)}
          subtitle={new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
          icon={<DollarSign size={20} className="text-emerald-700" />}
          iconBg="bg-emerald-100"
          color="text-emerald-700"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Obras por Status</h3>
          <BarChart
            data={barData}
            bars={[{ key: 'Obras', name: 'Obras', color: '#184e85' }]}
            xKey="status"
            height={220}
          />
        </div>

        <div className="card xl:col-span-1">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Indicadores por Área</h3>
          {indicadoresPorArea.length > 0 ? (
            <BarChart
              data={indicadoresPorArea}
              bars={[
                { key: 'Na meta', name: 'Na meta', color: '#2f8757' },
                { key: 'Fora da meta', name: 'Fora da meta', color: '#d9a514' },
              ]}
              xKey="area"
              height={220}
            />
          ) : (
            <div className="flex items-center justify-center h-44 text-slate-400 text-sm">
              Sem dados disponíveis
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Atendimentos por Assunto</h3>
          {atendimentosPorAssunto.length > 0 ? (
            <PieChart data={atendimentosPorAssunto} height={220} />
          ) : (
            <div className="flex items-center justify-center h-44 text-slate-400 text-sm">
              Sem dados disponíveis
            </div>
          )}
        </div>
      </div>

      {/* Bottom section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Obras recentes */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">Obras Recentes</h3>
            <a href="/obras" className="text-xs text-primary-700 hover:text-primary-900 font-medium">Ver todas</a>
          </div>
          <div className="space-y-3">
            {top5Obras.map(obra => (
              <div key={obra.id} className="flex items-start justify-between gap-3 pb-3 border-b border-slate-50 last:border-0 last:pb-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{obra.titulo}</p>
                  <p className="text-xs text-slate-400">{obra.bairroNome || 'Município'} · {obra.responsavel}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1 bg-slate-100 rounded-full h-1.5 max-w-24">
                      <div
                        className="bg-primary-600 h-1.5 rounded-full"
                        style={{ width: `${Math.min(obra.percentualExecucao, 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500">{obra.percentualExecucao}%</span>
                  </div>
                </div>
                <ObraStatusBadge status={obra.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Notícias recentes */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">Notícias Recentes</h3>
            <a href="/noticias" className="text-xs text-primary-700 hover:text-primary-900 font-medium">Ver todas</a>
          </div>
          <div className="space-y-3">
            {(noticias || []).slice(0, 4).map(noticia => (
              <div key={noticia.id} className="flex gap-3 pb-3 border-b border-slate-50 last:border-0 last:pb-0">
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Newspaper size={14} className="text-primary-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 line-clamp-2">{noticia.titulo}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(noticia.dataPublicacao).toLocaleDateString('pt-BR')} · {noticia.categoria}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
