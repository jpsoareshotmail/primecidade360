import { useState, useEffect, useCallback, Fragment } from 'react'
import {
  DollarSign, TrendingUp, BarChart3, FileText, PieChart,
  Scale, Receipt, ClipboardList, AlertTriangle,
  Clock, CheckCircle, ArrowRight, ArrowLeft, X,
  Search, Plus, Pencil, Trash2, Loader2,
  ChevronLeft, ChevronRight, Ban, RefreshCw, Mail, Printer,
} from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import ModuloCrud from '../components/ui/ModuloCrud'

// ── Types ─────────────────────────────────────────────────────
interface ReceitaResponse {
  id: string
  descricao: string
  categoria: string
  valor: number
  dataReceita: string
  fonte: string | null
}

interface ArrecadacaoItem {
  id: string
  origem: 'PF' | 'PJ'
  nomeProprietario: string
  documento: string
  email: string
  tipo: string
  descricao: string | null
  competencia: string
  vencimento: string
  valor: number
  status: string
  dataPagamento: string | null
  valorPago: number | null
}

interface PageResult<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
}

interface ArrecadacaoStats {
  totalPendente: number
  totalVencido: number
  totalPago: number
  somaPago: number
  somaPendente: number
}

interface BoletoResponse {
  beneficiario: string
  pagador: string
  cpfCnpjPagador: string
  emailPagador: string
  tipo: string
  descricao: string | null
  dataDocumento: string
  dataVencimento: string
  valor: number
  aviso: string
  origem: string
  impostoId: string
}

type SubView = null | 'arrecadacao'
type ArrecadacaoTab = 'receitas' | 'pendentes' | 'pagos'

const mensagemErro = (err: unknown, padrao: string) =>
  (err as { response?: { data?: { erro?: string } } })?.response?.data?.erro ?? padrao

const FALLBACK_MUNICIPIO_ID = '11111111-0000-0000-0000-000000000001'
const CATEGORIAS = ['IPTU', 'ISS', 'ITBI', 'FPM', 'ICMS', 'FUNDEB', 'SUS', 'FNAS', 'CIDE', 'Taxas', 'Outras']

// ── Features config ───────────────────────────────────────────
const FEATURES = [
  {
    slug: 'arrecadacao',
    icon: TrendingUp,
    title: 'Receitas e Arrecadação',
    desc: 'Acompanhe em tempo real a arrecadação de ISS, IPTU, ITBI, transferências e outros tributos. Liste todos os impostos pendentes e pagos com emissão de demonstrativo de débito.',
    action: 'arrecadacao' as SubView,
  },
  {
    slug: 'contratos-licitacoes',
    icon: FileText,
    title: 'Contratos e Licitações',
    desc: 'Gestão do portfólio de contratos, prazos de vigência, fornecedores, valores e aditivos. Alertas de vencimento e irregularidades.',
    fields: [
      { key: 'numero', label: 'Número', type: 'text', required: true },
      { key: 'objeto', label: 'Objeto', type: 'text', required: true, span: true },
      { key: 'fornecedor', label: 'Fornecedor', type: 'text', required: true },
      { key: 'cnpj', label: 'CNPJ', type: 'text' },
      { key: 'valor', label: 'Valor (R$)', type: 'number', required: true },
      { key: 'modalidade', label: 'Modalidade', type: 'select', options: ['Pregão Eletrônico', 'Pregão Presencial', 'Concorrência', 'Tomada de Preços', 'Convite', 'Dispensa', 'Inexigibilidade'], required: true },
      { key: 'dataAssinatura', label: 'Data de Assinatura', type: 'date' },
      { key: 'dataFim', label: 'Data de Fim', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', options: ['Vigente', 'Vencido', 'Rescindido', 'Suspenso'], required: true },
    ],
  },
  {
    slug: 'despesas',
    icon: PieChart,
    title: 'Despesas por Secretaria',
    desc: 'Análise das despesas por secretaria, natureza, fonte de recursos e período. Comparativos entre exercícios para controle do gasto público.',
    fields: [
      { key: 'descricao', label: 'Descrição', type: 'text', required: true },
      { key: 'secretaria', label: 'Secretaria', type: 'text', required: true },
      { key: 'categoria', label: 'Categoria', type: 'select', options: ['Pessoal', 'Custeio', 'Investimentos', 'Transferências', 'Dívida'], required: true },
      { key: 'valor', label: 'Valor (R$)', type: 'number', required: true },
      { key: 'dataDespesa', label: 'Data da Despesa', type: 'date', required: true },
      { key: 'credor', label: 'Credor', type: 'text' },
      { key: 'empenho', label: 'Empenho', type: 'text' },
      { key: 'fonteRecurso', label: 'Fonte de Recurso', type: 'text' },
    ],
  },
  {
    slug: 'divida-ativa',
    icon: DollarSign,
    title: 'Dívida Ativa e Cobrança',
    desc: 'Gestão da dívida ativa municipal com indicadores de recuperação, processos em andamento e metas de arrecadação por inscrição.',
    fields: [
      { key: 'inscricao', label: 'Inscrição', type: 'text', required: true },
      { key: 'devedor', label: 'Devedor', type: 'text', required: true },
      { key: 'cpfCnpj', label: 'CPF/CNPJ', type: 'text' },
      { key: 'origem', label: 'Origem', type: 'text', required: true },
      { key: 'valorOriginal', label: 'Valor Original (R$)', type: 'number', required: true },
      { key: 'valorAtualizado', label: 'Valor Atualizado (R$)', type: 'number' },
      { key: 'dataInscricao', label: 'Data de Inscrição', type: 'date', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['Ativa', 'Parcelada', 'Prescrita', 'Quitada'], required: true },
    ],
  },
  {
    slug: 'execucao-orcamentaria', icon: BarChart3, title: 'Execução Orçamentária',
    desc: 'Painel completo da execução do orçamento por secretaria, função e programa com alertas de subfaturamento.',
    fields: [
      { key: 'secretaria',       label: 'Secretaria',           type: 'text',   required: true },
      { key: 'funcao',           label: 'Função',               type: 'text',   required: true },
      { key: 'programa',         label: 'Programa',             type: 'text' },
      { key: 'acao',             label: 'Ação',                 type: 'text' },
      { key: 'exercicio',        label: 'Exercício',            type: 'text',   required: true },
      { key: 'dotacaoInicial',   label: 'Dotação Inicial (R$)', type: 'number', required: true },
      { key: 'dotacaoAtual',     label: 'Dotação Atual (R$)',   type: 'number' },
      { key: 'valorEmpenhado',   label: 'Empenhado (R$)',       type: 'number' },
      { key: 'valorLiquidado',   label: 'Liquidado (R$)',       type: 'number' },
      { key: 'valorPago',        label: 'Pago (R$)',            type: 'number' },
      { key: 'status',           label: 'Status',               type: 'select', required: true,
        options: ['Normal', 'Subfaturamento', 'Acima do limite', 'Encerrado'] },
    ],
  },
  {
    slug: 'conformidade-lrf', icon: Scale, title: 'Conformidade com a LRF',
    desc: 'Monitoramento automático dos limites da Lei de Responsabilidade Fiscal: pessoal, dívida e despesas primárias.',
    fields: [
      { key: 'indicador',          label: 'Indicador',              type: 'text',   required: true },
      { key: 'competencia',        label: 'Competência',            type: 'text',   required: true },
      { key: 'limite',             label: 'Limite Legal (%)',        type: 'number', required: true },
      { key: 'valorApurado',       label: 'Valor Apurado (R$)',      type: 'number', required: true },
      { key: 'percentualUtilizado',label: 'Percentual Utilizado (%)',type: 'number', required: true },
      { key: 'recl',               label: 'RCL de Referência (R$)', type: 'number' },
      { key: 'status',             label: 'Status',                 type: 'select', required: true,
        options: ['Dentro do limite', 'Alerta (90%)', 'Acima do limite', 'Vedação'] },
      { key: 'observacao',         label: 'Observação',             type: 'textarea', span: true },
    ],
  },
  {
    slug: 'transferencias', icon: Receipt, title: 'Transferências e Repasses',
    desc: 'Acompanhe em tempo real FPM, ICMS, FUNDEB, SUS, FNAS e demais repasses com histórico e projeções.',
    fields: [
      { key: 'tipo',           label: 'Tipo de Transferência', type: 'select', required: true,
        options: ['FPM', 'ICMS', 'FUNDEB', 'SUS', 'FNAS', 'CIDE', 'ITR', 'IPVA', 'Royalties', 'Emenda Parlamentar', 'Convênio', 'Outra'] },
      { key: 'orgaoRepassador',label: 'Órgão Repassador',      type: 'text',   required: true },
      { key: 'competencia',    label: 'Competência',           type: 'text',   required: true },
      { key: 'dataCredito',    label: 'Data de Crédito',       type: 'date',   required: true },
      { key: 'valorPrevisto',  label: 'Valor Previsto (R$)',   type: 'number' },
      { key: 'valorRecebido',  label: 'Valor Recebido (R$)',   type: 'number', required: true },
      { key: 'fonteRecurso',   label: 'Fonte de Recurso',      type: 'text' },
      { key: 'observacao',     label: 'Observação',            type: 'textarea', span: true },
    ],
  },
  {
    slug: 'relatorios-fiscais', icon: ClipboardList, title: 'Relatórios de Gestão Fiscal',
    desc: 'Geração automática do RREO, RGF e SIOPE conforme exigências do TCE, STN e demais órgãos de controle.',
    fields: [
      { key: 'tipo',           label: 'Tipo de Relatório', type: 'select', required: true,
        options: ['RREO', 'RGF', 'SIOPE', 'SIOPS', 'SIGA', 'Balanço Anual', 'Prestação de Contas', 'Outro'] },
      { key: 'referencia',     label: 'Referência/Período', type: 'text',   required: true },
      { key: 'dataPublicacao', label: 'Data de Publicação', type: 'date',   required: true },
      { key: 'orgaoDestinatario', label: 'Órgão Destinatário', type: 'text' },
      { key: 'responsavel',    label: 'Responsável',        type: 'text' },
      { key: 'linkDocumento',  label: 'Link do Documento',  type: 'text' },
      { key: 'status',         label: 'Status',             type: 'select', required: true,
        options: ['Elaboração', 'Revisão', 'Publicado', 'Aprovado', 'Retificado'] },
      { key: 'observacao',     label: 'Observação',         type: 'textarea', span: true },
    ],
  },
  {
    slug: 'alertas-fiscal', icon: AlertTriangle, title: 'Alertas de Risco Fiscal',
    desc: 'Receba alertas antecipados sobre risco de descumprimento de limites da LRF e inadimplência com a União.',
    fields: [
      { key: 'tipo',             label: 'Tipo de Alerta',    type: 'select', required: true,
        options: ['LRF - Pessoal', 'LRF - Dívida', 'LRF - Saúde', 'LRF - Educação', 'Inadimplência União', 'Inadimplência Estado', 'Vedação Eleitoral', 'Outro'] },
      { key: 'descricao',        label: 'Descrição',         type: 'textarea', required: true, span: true },
      { key: 'indicadorAfetado', label: 'Indicador Afetado', type: 'text' },
      { key: 'nivel',            label: 'Nível de Risco',    type: 'select', required: true,
        options: ['Baixo', 'Médio', 'Alto', 'Crítico'] },
      { key: 'dataAlerta',       label: 'Data do Alerta',    type: 'date',   required: true },
      { key: 'prazoAcao',        label: 'Prazo para Ação',   type: 'date' },
      { key: 'responsavel',      label: 'Responsável',       type: 'text' },
      { key: 'status',           label: 'Status',            type: 'select', required: true,
        options: ['Aberto', 'Em tratamento', 'Resolvido', 'Monitorando'] },
    ],
  },
] as const

type Feature = typeof FEATURES[number]

const INDICATORS = [
  'Receita Corrente Líquida mensal (R$)',
  'Percentual de execução orçamentária (%)',
  'Índice de endividamento (Dívida/RCL %)',
  'Despesas com pessoal/RCL (limite LRF 54% e 60%)',
  'Arrecadação de IPTU, ISS e ITBI (R$/mês)',
  'Saldo do FUNDEB aplicado em educação (%)',
  'Percentual mínimo aplicado em saúde (15% RCL)',
  'Investimentos realizados vs. previstos (%)',
  'Número de contratos vigentes',
  'Resultado primário do exercício (R$)',
]

// ── Helpers ───────────────────────────────────────────────────
function fmtCurrency(v: number | null | undefined) {
  if (v == null) return '—'
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)
}
function fmtDate(s: string | null | undefined) {
  if (!s) return '—'
  const [y, m, d] = s.split('-')
  return `${d}/${m}/${y}`
}
function statusBadge(status: string) {
  const map: Record<string, string> = {
    PAGO: 'bg-green-100 text-green-700',
    PENDENTE: 'bg-yellow-100 text-yellow-700',
    VENCIDO: 'bg-red-100 text-red-700',
  }
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[status] ?? 'bg-gray-100 text-gray-600'}`}>{status}</span>
}

// ── Component ─────────────────────────────────────────────────
export default function FinancasApp() {
  const { user } = useAuth()
  const MID = user?.municipioId ?? FALLBACK_MUNICIPIO_ID

  const [subView, setSubView] = useState<SubView>(null)
  const [crudAberto, setCrudAberto] = useState<Feature | null>(null)
  const [modalAberto, setModalAberto] = useState<Feature | null>(null)
  const [moduleStats, setModuleStats] = useState<Record<string, number>>({})

  // Arrecadação state
  const [tab, setTab] = useState<ArrecadacaoTab>('pendentes')
  const [stats, setStats] = useState<ArrecadacaoStats | null>(null)
  const [receitas, setReceitas] = useState<ReceitaResponse[]>([])
  const [receitaSearch, setReceitaSearch] = useState('')
  const [receitaCategoria, setReceitaCategoria] = useState('')
  const [receitaPage, setReceitaPage] = useState(0)
  const [receitaTotal, setReceitaTotal] = useState(0)
  const [receitaPages, setReceitaPages] = useState(0)
  const [receitaLoading, setReceitaLoading] = useState(false)
  const [impostos, setImpostos] = useState<ArrecadacaoItem[]>([])
  const [impostosPage, setImpostosPage] = useState(0)
  const [impostosTotal, setImpostosTotal] = useState(0)
  const [impostosPages, setImpostosPages] = useState(0)
  const [impostosLoading, setImpostosLoading] = useState(false)
  const [impostosFilterTipo, setImpostosFilterTipo] = useState('')
  const [receitaModal, setReceitaModal] = useState(false)
  const [editReceita, setEditReceita] = useState<ReceitaResponse | null>(null)
  const [receitaForm, setReceitaForm] = useState({ descricao: '', categoria: 'IPTU', valor: '', dataReceita: '', fonte: '' })
  const [receitaSaving, setReceitaSaving] = useState(false)
  const [boleto, setBoleto] = useState<BoletoResponse | null>(null)
  const [boletoLoading, setBoletoLoading] = useState<string | null>(null)
  const [emailModal, setEmailModal] = useState<{ impostoId: string; origem: string; email: string } | null>(null)
  const [emailSending, setEmailSending] = useState(false)
  const [emailResult, setEmailResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // ── Landing stats ─────────────────────────────────────────
  useEffect(() => {
    import('../services/api').then(({ moduloApi }) => {
      moduloApi.stats(MID, 'financas').then(setModuleStats).catch(() => {})
    })
  }, [MID])

  // ── Arrecadação loaders ───────────────────────────────────
  const loadStats = useCallback(async () => {
    try {
      const r = await api.get<ArrecadacaoStats>(`/arrecadacao/stats?municipioId=${MID}`)
      setStats(r.data)
    } catch { /* non-blocking */ }
  }, [MID])

  const loadReceitas = useCallback(async () => {
    setReceitaLoading(true)
    try {
      const r = await api.get<PageResult<ReceitaResponse>>(
        `/receitas?municipioId=${MID}&search=${encodeURIComponent(receitaSearch)}&categoria=${encodeURIComponent(receitaCategoria)}&page=${receitaPage}&size=20`
      )
      setReceitas(r.data.content)
      setReceitaTotal(r.data.totalElements)
      setReceitaPages(r.data.totalPages)
    } catch { setError('Erro ao carregar receitas') }
    finally { setReceitaLoading(false) }
  }, [MID, receitaSearch, receitaCategoria, receitaPage])

  const loadImpostos = useCallback(async (status: string) => {
    setImpostosLoading(true)
    try {
      const r = await api.get<PageResult<ArrecadacaoItem>>(
        `/arrecadacao?municipioId=${MID}&status=${status}&tipo=${encodeURIComponent(impostosFilterTipo)}&page=${impostosPage}&size=20`
      )
      setImpostos(r.data.content)
      setImpostosTotal(r.data.totalElements)
      setImpostosPages(r.data.totalPages)
    } catch { setError('Erro ao carregar impostos') }
    finally { setImpostosLoading(false) }
  }, [MID, impostosPage, impostosFilterTipo])

  useEffect(() => {
    if (subView === 'arrecadacao') loadStats()
  }, [subView, loadStats])

  useEffect(() => {
    if (subView !== 'arrecadacao') return
    if (tab === 'receitas') loadReceitas()
    if (tab === 'pendentes') loadImpostos('EM_ABERTO')
    if (tab === 'pagos') loadImpostos('PAGO')
  }, [subView, tab, loadReceitas, loadImpostos])

  // ── Feature click ─────────────────────────────────────────
  function handleFeatureClick(f: Feature) {
    if ('action' in f && f.action) {
      setSubView(f.action)
      setTab('pendentes')
    } else if ('fields' in f && f.fields) {
      setCrudAberto(f)
    } else {
      setModalAberto(f)
    }
  }

  // ── Receita CRUD ──────────────────────────────────────────
  function openNewReceita() {
    setEditReceita(null)
    setReceitaForm({ descricao: '', categoria: 'IPTU', valor: '', dataReceita: '', fonte: '' })
    setReceitaModal(true)
  }
  function openEditReceita(r: ReceitaResponse) {
    setEditReceita(r)
    setReceitaForm({ descricao: r.descricao, categoria: r.categoria, valor: String(r.valor), dataReceita: r.dataReceita, fonte: r.fonte ?? '' })
    setReceitaModal(true)
  }
  async function saveReceita() {
    if (!receitaForm.descricao || !receitaForm.valor || !receitaForm.dataReceita) return
    setReceitaSaving(true)
    try {
      const payload = { municipioId: MID, descricao: receitaForm.descricao, categoria: receitaForm.categoria, valor: parseFloat(receitaForm.valor), dataReceita: receitaForm.dataReceita, fonte: receitaForm.fonte || null }
      if (editReceita) await api.put(`/receitas/${editReceita.id}`, payload)
      else await api.post('/receitas', payload)
      setReceitaModal(false)
      loadReceitas()
      loadStats()
    } catch { setError('Erro ao salvar receita') }
    finally { setReceitaSaving(false) }
  }
  async function deleteReceita(id: string) {
    if (!confirm('Excluir esta receita?')) return
    try { await api.delete(`/receitas/${id}`); loadReceitas(); loadStats() }
    catch { setError('Erro ao excluir receita') }
  }

  // ── Boleto ────────────────────────────────────────────────
  async function gerarBoleto(item: ArrecadacaoItem) {
    setBoletoLoading(item.id); setBoleto(null)
    try {
      const r = await api.post<BoletoResponse>(`/boleto/gerar?impostoId=${item.id}&origem=${item.origem}`)
      setBoleto(r.data)
    } catch (err) { setError(mensagemErro(err, 'Erro ao gerar demonstrativo')) }
    finally { setBoletoLoading(null) }
  }
  function openEmailModal(item: ArrecadacaoItem) {
    setEmailResult(null)
    setEmailModal({ impostoId: item.id, origem: item.origem, email: item.email || '' })
  }
  async function enviarEmail() {
    if (!emailModal) return
    setEmailSending(true); setEmailResult(null)
    try {
      await api.post('/boleto/enviar-email', emailModal, { timeout: 30000 })
      setEmailResult('E-mail enviado com sucesso!')
    } catch (err) { setEmailResult('Erro: ' + mensagemErro(err, 'não foi possível enviar o e-mail')) }
    finally { setEmailSending(false) }
  }

  // ── CRUD view ─────────────────────────────────────────────
  if (crudAberto && 'fields' in crudAberto) {
    return (
      <ModuloCrud
        modulo="financas"
        funcionalidade={crudAberto.slug}
        titulo={crudAberto.title}
        accentColor="text-emerald-600"
        accentBg="bg-emerald-50"
        fields={crudAberto.fields as never}
        icon={crudAberto.icon}
        onClose={() => { setCrudAberto(null); import('../services/api').then(({ moduloApi }) => moduloApi.stats(MID, 'financas').then(setModuleStats)) }}
      />
    )
  }

  // ── Arrecadação view ──────────────────────────────────────
  if (subView === 'arrecadacao') {
    return (
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={() => setSubView(null)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Receitas e Arrecadação</h1>
            <p className="text-sm text-gray-500">Impostos pendentes, pagos e receitas municipais</p>
          </div>
          <button onClick={() => { loadStats(); if (tab === 'receitas') loadReceitas(); else loadImpostos(tab === 'pendentes' ? 'EM_ABERTO' : 'PAGO') }}
            className="ml-auto flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
            <RefreshCw className="w-4 h-4" /> Atualizar
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2 text-red-700 text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />{error}
            <button onClick={() => setError(null)} className="ml-auto"><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: CheckCircle, cls: 'bg-green-100', icls: 'text-green-600', label: 'Arrecadado', val: fmtCurrency(stats.somaPago), sub: `${stats.totalPago} pagos` },
              { icon: Clock, cls: 'bg-yellow-100', icls: 'text-yellow-600', label: 'A Receber', val: fmtCurrency(stats.somaPendente), sub: `${stats.totalPendente + stats.totalVencido} pendentes` },
              { icon: Ban, cls: 'bg-red-100', icls: 'text-red-600', label: 'Vencidos', val: String(stats.totalVencido), sub: 'impostos vencidos' },
              { icon: TrendingUp, cls: 'bg-blue-100', icls: 'text-blue-600', label: 'Total Pago', val: String(stats.totalPago), sub: 'registros' },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg ${s.cls} flex items-center justify-center shrink-0`}>
                  <s.icon className={`w-5 h-5 ${s.icls}`} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{s.label}</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">{s.val}</p>
                  <p className="text-xs text-gray-400">{s.sub}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex border-b border-gray-200">
            {([
              { id: 'pendentes', label: 'Impostos Pendentes', icon: Clock },
              { id: 'pagos', label: 'Impostos Pagos', icon: Receipt },
              { id: 'receitas', label: 'Receitas', icon: DollarSign },
            ] as const).map(t => (
              <button key={t.id} onClick={() => { setTab(t.id); setImpostosPage(0); setImpostosFilterTipo(''); setReceitaPage(0) }}
                className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${tab === t.id ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                <t.icon className="w-4 h-4" />{t.label}
              </button>
            ))}
          </div>

          {/* Receitas */}
          {tab === 'receitas' && (
            <div>
              <div className="flex flex-col sm:flex-row gap-3 p-4 border-b border-gray-100">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input value={receitaSearch} onChange={e => { setReceitaSearch(e.target.value); setReceitaPage(0) }}
                    placeholder="Buscar receitas..." className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <select value={receitaCategoria} onChange={e => { setReceitaCategoria(e.target.value); setReceitaPage(0) }}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="">Todas as categorias</option>
                  {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {user?.perfil !== 'CIDADAO' && (
                  <button data-editar onClick={openNewReceita} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700 transition-colors whitespace-nowrap">
                    <Plus className="w-4 h-4" /> Nova Receita
                  </button>
                )}
              </div>
              {receitaLoading ? (
                <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="bg-gray-50 border-b border-gray-100">
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Descrição</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Categoria</th>
                      <th className="text-right px-4 py-3 font-medium text-gray-600">Valor</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Data</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Fonte</th>
                      {user?.perfil !== 'CIDADAO' && <th className="px-4 py-3" />}
                    </tr></thead>
                    <tbody className="divide-y divide-gray-50">
                      {receitas.map(r => (
                        <tr key={r.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-900">{r.descricao}</td>
                          <td className="px-4 py-3"><span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium">{r.categoria}</span></td>
                          <td className="px-4 py-3 text-right font-semibold text-gray-900">{fmtCurrency(r.valor)}</td>
                          <td className="px-4 py-3 text-gray-500">{fmtDate(r.dataReceita)}</td>
                          <td className="px-4 py-3 text-gray-500 text-xs">{r.fonte ?? '—'}</td>
                          {user?.perfil !== 'CIDADAO' && (
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1 justify-end">
                                <button data-editar onClick={() => openEditReceita(r)} className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-emerald-600"><Pencil className="w-3.5 h-3.5" /></button>
                                <button data-editar onClick={() => deleteReceita(r.id)} className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                      {receitas.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-400">Nenhuma receita encontrada</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}
              {receitaPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm text-gray-500">
                  <span>{receitaTotal} registros</span>
                  <div className="flex items-center gap-2">
                    <button disabled={receitaPage === 0} onClick={() => setReceitaPage(p => p - 1)} className="p-1.5 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50"><ChevronLeft className="w-4 h-4" /></button>
                    <span>{receitaPage + 1} / {receitaPages}</span>
                    <button disabled={receitaPage >= receitaPages - 1} onClick={() => setReceitaPage(p => p + 1)} className="p-1.5 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50"><ChevronRight className="w-4 h-4" /></button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Impostos pendentes / pagos */}
          {(tab === 'pendentes' || tab === 'pagos') && (
            <div>
              <div className="flex flex-col sm:flex-row gap-3 p-4 border-b border-gray-100">
                <select
                  value={impostosFilterTipo}
                  onChange={e => { setImpostosFilterTipo(e.target.value); setImpostosPage(0) }}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 min-w-[180px]"
                >
                  <option value="">Todos os tipos</option>
                  {['IPTU', 'ISS', 'ITBI', 'ISSQN', 'TAXAS', 'CONTRIBUICAO', 'FPM', 'ICMS', 'FUNDEB'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {impostosFilterTipo && (
                  <button
                    onClick={() => { setImpostosFilterTipo(''); setImpostosPage(0) }}
                    className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 px-2"
                  >
                    <X className="w-3.5 h-3.5" /> Limpar filtro
                  </button>
                )}
                <span className="ml-auto text-xs text-gray-400 self-center">{impostosTotal} registro{impostosTotal !== 1 ? 's' : ''}</span>
              </div>
              {impostosLoading ? (
                <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="bg-gray-50 border-b border-gray-100">
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Contribuinte</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">CPF/CNPJ</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Tipo</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Competência</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">{tab === 'pendentes' ? 'Vencimento' : 'Pagamento'}</th>
                      <th className="text-right px-4 py-3 font-medium text-gray-600">Valor</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                      {tab === 'pendentes' && <th className="px-4 py-3 font-medium text-gray-600 text-center">Ações</th>}
                    </tr></thead>
                    <tbody className="divide-y divide-gray-50">
                      {impostos.map(item => (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="font-medium text-gray-900 truncate max-w-[180px]">{item.nomeProprietario}</div>
                            <div className="text-xs text-gray-400">{item.origem === 'PF' ? 'Pessoa Física' : 'Pessoa Jurídica'}</div>
                          </td>
                          <td className="px-4 py-3 text-gray-500 font-mono text-xs">{item.documento}</td>
                          <td className="px-4 py-3"><span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">{item.tipo}</span></td>
                          <td className="px-4 py-3 text-gray-500">{fmtDate(item.competencia)}</td>
                          <td className="px-4 py-3 text-gray-500">{tab === 'pendentes' ? fmtDate(item.vencimento) : fmtDate(item.dataPagamento)}</td>
                          <td className="px-4 py-3 text-right font-semibold text-gray-900">{tab === 'pagos' ? fmtCurrency(item.valorPago) : fmtCurrency(item.valor)}</td>
                          <td className="px-4 py-3">{statusBadge(item.status)}</td>
                          {tab === 'pendentes' && (
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5 justify-center">
                                <button data-editar onClick={() => gerarBoleto(item)} disabled={boletoLoading === item.id}
                                  className="flex items-center gap-1 px-2.5 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition-colors disabled:opacity-60">
                                  {boletoLoading === item.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileText className="w-3 h-3" />}Demonstrativo
                                </button>
                                <button data-editar onClick={() => openEmailModal(item)}
                                  className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700 transition-colors">
                                  <Mail className="w-3 h-3" />E-mail
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                      {impostos.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-400">Nenhum imposto encontrado</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}
              {impostosPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm text-gray-500">
                  <span>{impostosTotal} registros</span>
                  <div className="flex items-center gap-2">
                    <button disabled={impostosPage === 0} onClick={() => setImpostosPage(p => p - 1)} className="p-1.5 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50"><ChevronLeft className="w-4 h-4" /></button>
                    <span>{impostosPage + 1} / {impostosPages}</span>
                    <button disabled={impostosPage >= impostosPages - 1} onClick={() => setImpostosPage(p => p + 1)} className="p-1.5 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50"><ChevronRight className="w-4 h-4" /></button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Receita form modal */}
        {receitaModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setReceitaModal(false) }}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
              <div className="flex items-center justify-between p-5 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">{editReceita ? 'Editar Receita' : 'Nova Receita'}</h2>
                <button onClick={() => setReceitaModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-500" /></button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Descrição *</label>
                  <input value={receitaForm.descricao} onChange={e => setReceitaForm(f => ({ ...f, descricao: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Ex: Arrecadação IPTU Janeiro 2025" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Categoria *</label>
                    <select value={receitaForm.categoria} onChange={e => setReceitaForm(f => ({ ...f, categoria: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                      {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Valor (R$) *</label>
                    <input type="number" step="0.01" value={receitaForm.valor} onChange={e => setReceitaForm(f => ({ ...f, valor: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="0,00" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Data da Receita *</label>
                    <input type="date" value={receitaForm.dataReceita} onChange={e => setReceitaForm(f => ({ ...f, dataReceita: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Fonte</label>
                    <input value={receitaForm.fonte} onChange={e => setReceitaForm(f => ({ ...f, fonte: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Ex: FPM, Tesouro Municipal" />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 px-5 py-4 border-t border-gray-100">
                <button onClick={() => setReceitaModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Cancelar</button>
                <button onClick={saveReceita} disabled={receitaSaving || !receitaForm.descricao || !receitaForm.valor || !receitaForm.dataReceita}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 disabled:opacity-60">
                  {receitaSaving && <Loader2 className="w-4 h-4 animate-spin" />}{editReceita ? 'Salvar' : 'Criar'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Boleto modal */}
        {boleto && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setBoleto(null) }}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
              <div className="flex items-center justify-between p-5 border-b border-gray-200">
                <div className="flex items-center gap-2"><FileText className="w-5 h-5 text-blue-600" /><h2 className="text-lg font-semibold text-gray-900">Demonstrativo de Débito</h2></div>
                <button onClick={() => setBoleto(null)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-500" /></button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[['Tipo', boleto.tipo], ['Pagador', boleto.pagador], ['CPF/CNPJ', boleto.cpfCnpjPagador], ['Beneficiário', boleto.beneficiario], ['Vencimento', fmtDate(boleto.dataVencimento)]].map(([l, v]) => (
                    <div key={l}><p className="text-xs text-gray-400">{l}</p><p className="font-medium text-gray-800 truncate">{v}</p></div>
                  ))}
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-sm font-semibold text-amber-800">{boleto.aviso}</p>
                </div>
                <div className="flex items-center justify-between border-t pt-3">
                  <p className="text-xs text-gray-400">Valor em aberto</p>
                  <p className="text-xl font-bold text-gray-900">{fmtCurrency(boleto.valor)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-5 py-4 border-t border-gray-100">
                <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
                  <Printer className="w-4 h-4" /> Imprimir
                </button>
                <button onClick={() => { setBoleto(null); setEmailModal({ impostoId: boleto.impostoId, origem: boleto.origem, email: boleto.emailPagador || '' }) }}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700">
                  <Mail className="w-4 h-4" /> Enviar por E-mail
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Email modal */}
        {emailModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget && !emailSending) setEmailModal(null) }}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
              <div className="flex items-center justify-between p-5 border-b border-gray-200">
                <div className="flex items-center gap-2"><Mail className="w-5 h-5 text-emerald-600" /><h2 className="text-lg font-semibold text-gray-900">Enviar Demonstrativo</h2></div>
                <button onClick={() => setEmailModal(null)} disabled={emailSending} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-500" /></button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">E-mail de destino</label>
                  <input type="email" value={emailModal.email} onChange={e => setEmailModal(m => m ? { ...m, email: e.target.value } : m)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                {emailResult && (
                  <div className={`p-3 rounded-lg text-sm ${emailResult.includes('sucesso') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{emailResult}</div>
                )}
              </div>
              <div className="flex justify-end gap-3 px-5 py-4 border-t border-gray-100">
                <button onClick={() => setEmailModal(null)} disabled={emailSending} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-60">Fechar</button>
                {!emailResult?.includes('sucesso') && (
                  <button onClick={enviarEmail} disabled={emailSending || !emailModal.email}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 disabled:opacity-60">
                    {emailSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}Enviar
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ── Landing page ──────────────────────────────────────────
  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-2xl text-white">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1400&q=80" alt="" role="presentation" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 opacity-80" />
        <div className="relative z-10 p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 border border-white/25">
              <DollarSign size={24} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold leading-tight">Transparência e Gestão Financeira Municipal</h1>
              <p className="text-white/70 text-sm mt-1 leading-relaxed max-w-2xl">
                Receitas, despesas, contratos públicos, execução orçamentária e arrecadação de impostos — tudo em tempo real para uma gestão transparente e eficiente.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            {[
              { label: 'Receitas registradas', value: String(moduleStats['receitas'] ?? 0), sub: 'lançamentos' },
              { label: 'Contratos ativos', value: String(moduleStats['contratos-licitacoes'] ?? 0), sub: 'registros' },
              { label: 'Despesas lançadas', value: String(moduleStats['despesas'] ?? 0), sub: 'registros' },
              { label: 'Dívida ativa', value: String(moduleStats['divida-ativa'] ?? 0), sub: 'inscrições' },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-xl p-3.5 border border-white/15">
                <p className="text-2xl font-extrabold leading-none tracking-tight">{s.value}</p>
                <p className="text-white/75 text-xs mt-1.5 leading-snug font-medium">{s.label}</p>
                <p className="text-white/45 text-xs mt-0.5">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feature grid */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Subfuncionalidades do módulo</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {FEATURES.map(f => {
            const FIcon = f.icon
            const isActive = 'action' in f
            const hasCrud = 'fields' in f
            const count = moduleStats[f.slug]
            return (
              <button key={f.slug} onClick={() => handleFeatureClick(f as Feature)}
                className="text-left bg-white border border-slate-100 rounded-xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 group cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-150">
                  <FIcon size={18} className="text-emerald-600" />
                </div>
                <h3 className="font-semibold text-slate-800 text-sm leading-snug mb-1.5">{f.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{f.desc}</p>
                <div className="mt-3 flex items-center gap-1.5">
                  {isActive || hasCrud ? (
                    <>
                      <ArrowRight size={11} className="text-emerald-600" />
                      <span className="text-[11px] text-emerald-600 font-medium">
                        {hasCrud && count !== undefined ? `${count} registro${count !== 1 ? 's' : ''}` : 'Acessar'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Clock size={11} className="text-amber-400" />
                      <span className="text-[11px] text-amber-600 font-medium">Em desenvolvimento</span>
                    </>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Indicators */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center">
            <CheckCircle size={13} className="text-emerald-600" />
          </div>
          <h2 className="text-sm font-semibold text-slate-700">Indicadores monitorados</h2>
          <span className="ml-auto text-xs text-slate-400">{INDICATORS.length} indicadores</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {INDICATORS.map(ind => (
            <div key={ind} className="flex items-start gap-2.5">
              <CheckCircle size={13} className="text-emerald-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-slate-600 leading-snug">{ind}</span>
            </div>
          ))}
        </div>
      </div>

      {/* "Em desenvolvimento" modal */}
      {modalAberto && (
        <Fragment>
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setModalAberto(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
                  <modalAberto.icon size={22} className="text-emerald-600" />
                </div>
                <button onClick={() => setModalAberto(null)} className="text-slate-400 hover:text-slate-600 mt-1"><X size={18} /></button>
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2 leading-snug pr-4">{modalAberto.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-5">{modalAberto.desc}</p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <Clock size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-800">Em desenvolvimento</p>
                  <p className="text-xs text-amber-600 mt-0.5 leading-relaxed">Esta subfuncionalidade será disponibilizada nas próximas atualizações do Cidade360.</p>
                </div>
              </div>
            </div>
          </div>
        </Fragment>
      )}
    </div>
  )
}
