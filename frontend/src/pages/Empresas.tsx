import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Store, Plus, Search, Pencil, Trash2, X, Loader2,
  AlertTriangle, CheckCircle, Download, ChevronLeft,
  ChevronRight, Building2, MapPin, DollarSign, User, Eye,
  FileText, Filter, Receipt, CreditCard, Clock, Ban,
} from 'lucide-react'
import api, { baixarCsv } from '../services/api'
import { useAuth } from '../context/AuthContext'

// ── Types ──────────────────────────────────────────────────────
interface Empresa {
  id: string; municipioId: string; municipeId: string | null; municipeNome: string | null
  cnpj: string | null; razaoSocial: string; nomeFantasia: string | null
  atividade: string | null; cnae: string | null; endereco: string | null; bairro: string | null
  regimeTributario: string | null; issFixoMensal: number | null; situacao: string
  dataAbertura: string | null; criadoEm: string
}
interface PageResult { content: Empresa[]; totalElements: number; totalPages: number; number: number; size: number }
interface MunicipeSuggestion { id: string; nome: string; cpf: string | null }

interface ImpostoEmpresa {
  id: string; empresaId: string; tipo: string; descricao: string | null
  competencia: string; vencimento: string; valor: number
  status: 'PENDENTE' | 'PAGO' | 'VENCIDO' | 'CANCELADO'
  dataPagamento: string | null; valorPago: number | null; observacao: string | null; criadoEm: string
}
interface ImpostoStats {
  totalPendente: number; totalVencido: number; totalPago: number
  somaPendente: number; somaPago: number
}
interface ImpostoPageResult { content: ImpostoEmpresa[]; totalElements: number; totalPages: number; number: number }

type EmpresaFormData = Omit<Empresa, 'id' | 'municipioId' | 'criadoEm'>
const EMPRESA_VAZIO: EmpresaFormData = {
  municipeId: null, municipeNome: null, cnpj: '', razaoSocial: '', nomeFantasia: '',
  atividade: '', cnae: '', endereco: '', bairro: '', regimeTributario: '',
  issFixoMensal: null, situacao: 'Ativa', dataAbertura: '',
}

interface ImpostoForm {
  tipo: string; descricao: string; competencia: string; vencimento: string; valor: string
}
const IMPOSTO_VAZIO: ImpostoForm = { tipo: '', descricao: '', competencia: '', vencimento: '', valor: '' }

interface PagamentoForm { dataPagamento: string; valorPago: string; observacao: string }
const PAGAMENTO_VAZIO: PagamentoForm = { dataPagamento: new Date().toISOString().slice(0,10), valorPago: '', observacao: '' }

type EmpresaTab = 'empresa' | 'endereco' | 'fiscal' | 'responsavel' | 'extrato'
type DetailTab  = 'dados' | 'impostos' | 'extrato'
type ImpostoFilter = '' | 'PENDENTE' | 'VENCIDO' | 'PAGO' | 'CANCELADO'

const EMPRESA_TABS: { id: EmpresaTab; label: string; icon: React.ElementType }[] = [
  { id: 'empresa',     label: 'Empresa',     icon: Building2 },
  { id: 'endereco',    label: 'Endereço',    icon: MapPin },
  { id: 'fiscal',      label: 'Fiscal',      icon: DollarSign },
  { id: 'responsavel', label: 'Responsável', icon: User },
  { id: 'extrato',     label: 'Extrato',     icon: Receipt },
]
const REGIMES   = ['MEI', 'Simples Nacional', 'Lucro Presumido', 'Lucro Real', 'Imune/Isento']
const SITUACOES = ['Ativa', 'Suspensa', 'Baixada', 'Inapta']
const TIPOS_IMPOSTO = ['ISS', 'ISSQN', 'Alvará de Funcionamento', 'Taxa Sanitária', 'Taxa de Licença', 'IPTU Comercial', 'Outros']

// ── Helpers ────────────────────────────────────────────────────
function maskCnpj(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 14)
  if (d.length <= 2) return d
  if (d.length <= 5) return `${d.slice(0,2)}.${d.slice(2)}`
  if (d.length <= 8) return `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5)}`
  if (d.length <= 12) return `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5,8)}/${d.slice(8)}`
  return `${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5,8)}/${d.slice(8,12)}-${d.slice(12)}`
}
function fmtDate(iso: string | null) {
  if (!iso) return '—'
  try { return new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') } catch { return iso }
}
function fmtMes(iso: string | null) {
  if (!iso) return '—'
  try {
    const [y, m] = iso.split('-')
    return `${m}/${y}`
  } catch { return iso }
}
function fmtCurrency(v: number | null | undefined) {
  if (v == null) return '—'
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
function initials(nome: string) {
  return nome.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}
const STATUS_CONFIG: Record<string, { bg: string; text: string; label: string }> = {
  PENDENTE:  { bg: 'bg-amber-100',   text: 'text-amber-700',  label: 'Pendente' },
  VENCIDO:   { bg: 'bg-red-100',     text: 'text-red-700',    label: 'Vencido'  },
  PAGO:      { bg: 'bg-emerald-100', text: 'text-emerald-700',label: 'Pago'     },
  CANCELADO: { bg: 'bg-slate-100',   text: 'text-slate-500',  label: 'Cancelado'},
}

// ── Field component ────────────────────────────────────────────
interface InputProps {
  label: string; value: string | number | null; onChange: (v: string) => void
  type?: string; mask?: (v: string) => string; required?: boolean; half?: boolean
  as?: 'select' | 'textarea'; options?: string[]; disabled?: boolean
}
function Field({ label, value, onChange, type = 'text', mask, required, half, as: as_, options, disabled }: InputProps) {
  const cls = `${half ? '' : 'sm:col-span-2'} flex flex-col gap-1`
  const inputCls = "border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white disabled:bg-slate-50 disabled:text-slate-400 w-full"
  const handle = (raw: string) => onChange(mask ? mask(raw) : raw)
  return (
    <div className={cls}>
      <label className="text-xs font-semibold text-slate-600">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        {disabled && as_ === 'select' && <span className="ml-1.5 text-xs font-normal text-slate-400">(não editável)</span>}
      </label>
      {as_ === 'select' ? (
        <select value={value ?? ''} onChange={e => onChange(e.target.value)} className={inputCls} disabled={disabled}>
          <option value="">Selecione...</option>
          {options?.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : as_ === 'textarea' ? (
        <textarea rows={3} value={value ?? ''} onChange={e => onChange(e.target.value)} className={`${inputCls} resize-none`} disabled={disabled} />
      ) : (
        <input type={type} value={value ?? ''} onChange={e => handle(e.target.value)} className={inputCls} disabled={disabled} />
      )}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────
export default function Empresas() {
  const { user } = useAuth()
  const municipioId = user?.municipioId ?? '11111111-0000-0000-0000-000000000001'

  // list state
  const [data, setData]               = useState<PageResult | null>(null)
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [filterSituacao, setFilterSituacao] = useState('')
  const [filterRegime, setFilterRegime]     = useState('')
  const [page, setPage]               = useState(0)
  const [stats, setStats]             = useState({ total: 0, ativas: 0, mei: 0, simples: 0 })
  const [showFilters, setShowFilters] = useState(false)

  // form state
  const [showForm, setShowForm]       = useState(false)
  const [editing, setEditing]         = useState<Empresa | null>(null)
  const [form, setForm]               = useState<EmpresaFormData>(EMPRESA_VAZIO)
  const [activeTab, setActiveTab]     = useState<EmpresaTab>('empresa')
  const [submitting, setSubmitting]   = useState(false)
  const [formError, setFormError]     = useState<string | null>(null)

  // detail modal
  const [showDetail, setShowDetail]   = useState<Empresa | null>(null)
  const [detailTab, setDetailTab]     = useState<DetailTab>('dados')

  // impostos state
  const [impostos, setImpostos]             = useState<ImpostoPageResult | null>(null)
  const [impostoStats, setImpostoStats]     = useState<ImpostoStats | null>(null)
  const [impostoFilter, setImpostoFilter]   = useState<ImpostoFilter>('')
  const [impostoLoading, setImpostoLoading] = useState(false)
  const [showImpostoForm, setShowImpostoForm] = useState(false)
  const [impostoForm, setImpostoForm]       = useState<ImpostoForm>(IMPOSTO_VAZIO)
  const [impostoSubmitting, setImpostoSubmitting] = useState(false)
  const [impostoFormError, setImpostoFormError]   = useState<string | null>(null)
  const [editingImposto, setEditingImposto] = useState<ImpostoEmpresa | null>(null)
  const [pagamentoImposto, setPagamentoImposto] = useState<ImpostoEmpresa | null>(null)
  const [pagamentoForm, setPagamentoForm]   = useState<PagamentoForm>(PAGAMENTO_VAZIO)
  const [pagamentoSubmitting, setPagamentoSubmitting] = useState(false)
  const [confirmDeleteImposto, setConfirmDeleteImposto] = useState<string | null>(null)

  // delete empresa
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  // municipe typeahead
  const [municipeQuery, setMunicipeQuery]   = useState('')
  const [municipeSuggs, setMunicipeSuggs]   = useState<MunicipeSuggestion[]>([])
  const [loadingSuggs, setLoadingSuggs]     = useState(false)
  const suggTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── Loaders ──────────────────────────────────────────────────
  const loadStats = useCallback(() => {
    api.get(`/empresas/stats?municipioId=${municipioId}`).then(r => setStats(r.data)).catch(() => {})
  }, [municipioId])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const p = new URLSearchParams({ municipioId, search, situacao: filterSituacao, regime: filterRegime, page: String(page), size: '20' })
      const r = await api.get<PageResult>(`/empresas?${p}`)
      setData(r.data)
    } catch { setData(null) }
    finally { setLoading(false) }
  }, [municipioId, search, filterSituacao, filterRegime, page])

  useEffect(() => { load(); loadStats() }, [load, loadStats])

  const loadImpostos = useCallback(async (empresaId: string) => {
    setImpostoLoading(true)
    try {
      const p = new URLSearchParams({ empresaId, status: impostoFilter, page: '0', size: '100' })
      const [listR, statsR] = await Promise.all([
        api.get<ImpostoPageResult>(`/impostos-empresa?${p}`),
        api.get<ImpostoStats>(`/impostos-empresa/stats?empresaId=${empresaId}`),
      ])
      setImpostos(listR.data)
      setImpostoStats(statsR.data)
    } catch { setImpostos(null); setImpostoStats(null) }
    finally { setImpostoLoading(false) }
  }, [impostoFilter])

  useEffect(() => {
    if (showDetail && detailTab === 'impostos') loadImpostos(showDetail.id)
  }, [showDetail, detailTab, loadImpostos])

  const [extrato, setExtrato]         = useState<ImpostoEmpresa[]>([])
  const [extratoSoma, setExtratoSoma] = useState(0)
  const [extratoLoading, setExtratoLoading] = useState(false)

  const loadExtrato = useCallback((empresaId: string) => {
    setExtratoLoading(true)
    Promise.all([
      api.get(`/impostos-empresa?empresaId=${empresaId}&status=PAGO&size=100`),
      api.get(`/impostos-empresa/stats?empresaId=${empresaId}`),
    ]).then(([listR, statsR]) => {
      setExtrato(listR.data.content ?? [])
      setExtratoSoma(statsR.data.somaPago ?? 0)
    }).catch(() => { setExtrato([]); setExtratoSoma(0) })
      .finally(() => setExtratoLoading(false))
  }, [])

  useEffect(() => {
    if (showDetail && detailTab === 'extrato') loadExtrato(showDetail.id)
  }, [showDetail, detailTab, loadExtrato])

  useEffect(() => {
    if (showForm && activeTab === 'extrato' && editing) loadExtrato(editing.id)
  }, [showForm, activeTab, editing, loadExtrato])

  // municipe typeahead
  useEffect(() => {
    if (municipeQuery.length < 2) { setMunicipeSuggs([]); return }
    if (suggTimerRef.current) clearTimeout(suggTimerRef.current)
    suggTimerRef.current = setTimeout(async () => {
      setLoadingSuggs(true)
      try {
        const r = await api.get(`/municipes?municipioId=${municipioId}&search=${encodeURIComponent(municipeQuery)}&size=8`)
        setMunicipeSuggs(r.data.content ?? [])
      } catch { setMunicipeSuggs([]) }
      finally { setLoadingSuggs(false) }
    }, 300)
  }, [municipeQuery, municipioId])

  // ── Empresa CRUD ─────────────────────────────────────────────
  const f = (key: keyof EmpresaFormData) => (v: string) =>
    setForm(prev => ({ ...prev, [key]: v || null }))

  const openNew = () => {
    setEditing(null); setForm(EMPRESA_VAZIO); setActiveTab('empresa')
    setFormError(null); setMunicipeQuery(''); setMunicipeSuggs([]); setShowForm(true)
  }

  const openEdit = (e: Empresa) => {
    setEditing(e)
    setForm({
      municipeId: e.municipeId, municipeNome: e.municipeNome,
      cnpj: e.cnpj ?? '', razaoSocial: e.razaoSocial, nomeFantasia: e.nomeFantasia ?? '',
      atividade: e.atividade ?? '', cnae: e.cnae ?? '', endereco: e.endereco ?? '',
      bairro: e.bairro ?? '', regimeTributario: e.regimeTributario ?? '',
      issFixoMensal: e.issFixoMensal, situacao: e.situacao, dataAbertura: e.dataAbertura ?? '',
    })
    setMunicipeQuery(e.municipeNome ?? ''); setMunicipeSuggs([])
    setActiveTab('empresa'); setFormError(null); setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.razaoSocial?.trim()) { setFormError('Razão social é obrigatória'); setActiveTab('empresa'); return }
    setSubmitting(true); setFormError(null)
    try {
      const payload = { ...form, municipioId }
      if (editing) {
        // never send regimeTributario change on update
        const { regimeTributario: _r, ...rest } = payload
        const r = await api.put<Empresa>(`/empresas/${editing.id}`, { ...rest, regimeTributario: editing.regimeTributario })
        setData(prev => prev ? { ...prev, content: prev.content.map(x => x.id === r.data.id ? r.data : x) } : prev)
        if (showDetail?.id === editing.id) setShowDetail(r.data)
      } else {
        const r = await api.post<Empresa>('/empresas', payload)
        setData(prev => prev ? { ...prev, content: [r.data, ...prev.content], totalElements: prev.totalElements + 1 } : prev)
      }
      setShowForm(false); loadStats()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setFormError(msg ?? 'Erro ao salvar. Verifique os dados e tente novamente.')
    } finally { setSubmitting(false) }
  }

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/empresas/${id}`)
      setData(prev => prev ? { ...prev, content: prev.content.filter(x => x.id !== id), totalElements: prev.totalElements - 1 } : prev)
      if (showDetail?.id === id) setShowDetail(null)
      loadStats()
    } catch { /* ignore */ }
    finally { setConfirmDelete(null) }
  }

  const exportCsv = () => baixarCsv(`/empresas/exportar-csv?municipioId=${municipioId}`, 'empresas.csv')

  // ── Impostos CRUD ─────────────────────────────────────────────
  const openNovoImposto = () => {
    setEditingImposto(null); setImpostoForm(IMPOSTO_VAZIO); setImpostoFormError(null); setShowImpostoForm(true)
  }
  const openEditImposto = (i: ImpostoEmpresa) => {
    setEditingImposto(i)
    setImpostoForm({ tipo: i.tipo, descricao: i.descricao ?? '', competencia: i.competencia, vencimento: i.vencimento, valor: String(i.valor) })
    setImpostoFormError(null); setShowImpostoForm(true)
  }

  const handleImpostoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!impostoForm.tipo) { setImpostoFormError('Tipo é obrigatório'); return }
    if (!impostoForm.competencia) { setImpostoFormError('Competência é obrigatória'); return }
    if (!impostoForm.vencimento) { setImpostoFormError('Vencimento é obrigatório'); return }
    if (!impostoForm.valor || parseFloat(impostoForm.valor) <= 0) { setImpostoFormError('Valor deve ser positivo'); return }
    setImpostoSubmitting(true); setImpostoFormError(null)
    try {
      const payload = {
        empresaId: showDetail!.id,
        tipo: impostoForm.tipo,
        descricao: impostoForm.descricao || null,
        competencia: impostoForm.competencia,
        vencimento: impostoForm.vencimento,
        valor: parseFloat(impostoForm.valor),
      }
      if (editingImposto) {
        await api.put(`/impostos-empresa/${editingImposto.id}`, payload)
      } else {
        await api.post('/impostos-empresa', payload)
      }
      setShowImpostoForm(false); loadImpostos(showDetail!.id)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setImpostoFormError(msg ?? 'Erro ao salvar lançamento.')
    } finally { setImpostoSubmitting(false) }
  }

  const handlePagamento = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pagamentoForm.dataPagamento) return
    if (!pagamentoForm.valorPago || parseFloat(pagamentoForm.valorPago) <= 0) return
    setPagamentoSubmitting(true)
    try {
      await api.post(`/impostos-empresa/${pagamentoImposto!.id}/pagar`, {
        dataPagamento: pagamentoForm.dataPagamento,
        valorPago: parseFloat(pagamentoForm.valorPago),
        observacao: pagamentoForm.observacao || null,
      })
      setPagamentoImposto(null); loadImpostos(showDetail!.id)
    } catch { /* ignore */ }
    finally { setPagamentoSubmitting(false) }
  }

  const handleDeleteImposto = async (id: string) => {
    try { await api.delete(`/impostos-empresa/${id}`); loadImpostos(showDetail!.id) } catch { /* ignore */ }
    finally { setConfirmDeleteImposto(null) }
  }

  const records = data?.content ?? []
  const total = data?.totalElements ?? 0
  const totalPages = data?.totalPages ?? 0
  const activeFilters = [filterSituacao, filterRegime].filter(Boolean).length

  // ── Render ────────────────────────────────────────────────────
  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Empresas</h1>
          <p className="text-xs text-slate-500 mt-0.5">Cadastro e gestão de empresas do município</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportCsv} className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
            <Download size={13} /> Exportar CSV
          </button>
          <button data-editar onClick={openNew} className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">
            <Plus size={13} /> Nova Empresa
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total cadastradas', value: stats.total,   icon: Store,       color: 'text-primary-600 bg-primary-50' },
          { label: 'Ativas',            value: stats.ativas,  icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'MEI',               value: stats.mei,     icon: User,        color: 'text-blue-600 bg-blue-50' },
          { label: 'Simples Nacional',  value: stats.simples, icon: FileText,    color: 'text-purple-600 bg-purple-50' },
        ].map(s => (
          <div key={s.label} className="card flex items-center gap-3 py-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
              <s.icon size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-extrabold text-slate-800 leading-none">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5 leading-tight">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + filters */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Buscar por razão social, CNPJ, atividade ou bairro..."
              value={searchInput} onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { setSearch(searchInput); setPage(0) } }}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white" />
          </div>
          <button onClick={() => { setSearch(searchInput); setPage(0) }}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">
            Buscar
          </button>
          <button onClick={() => setShowFilters(f => !f)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm border rounded-lg transition-colors ${activeFilters > 0 ? 'border-primary-400 text-primary-600 bg-primary-50' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
            <Filter size={14} />{activeFilters > 0 && <span className="text-xs font-bold">{activeFilters}</span>}
          </button>
          {(search || activeFilters > 0) && (
            <button onClick={() => { setSearch(''); setSearchInput(''); setFilterSituacao(''); setFilterRegime(''); setPage(0) }}
              className="px-3 py-2 text-sm text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50">
              <X size={14} />
            </button>
          )}
        </div>
        {showFilters && (
          <div className="flex gap-3 flex-wrap bg-slate-50 border border-slate-100 rounded-xl p-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500">Situação</label>
              <select value={filterSituacao} onChange={e => { setFilterSituacao(e.target.value); setPage(0) }}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-[130px]">
                <option value="">Todas</option>
                {SITUACOES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500">Regime tributário</label>
              <select value={filterRegime} onChange={e => { setFilterRegime(e.target.value); setPage(0) }}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-[170px]">
                <option value="">Todos</option>
                {REGIMES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 size={28} className="animate-spin text-slate-300" />
            <p className="text-sm text-slate-400">Carregando empresas...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Store size={24} className="text-slate-400" />
            </div>
            <p className="font-semibold text-slate-700 text-sm">
              {search || activeFilters > 0 ? 'Nenhum resultado encontrado' : 'Nenhuma empresa cadastrada'}
            </p>
            <p className="text-xs text-slate-400 text-center max-w-xs">
              {search || activeFilters > 0 ? 'Tente outros termos ou remova os filtros.' : 'Clique em "Nova Empresa" para começar.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Empresa</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">CNPJ</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Atividade</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Regime</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden xl:table-cell">ISS Mensal</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Situação</th>
                  <th className="px-4 py-3 w-24" />
                </tr>
              </thead>
              <tbody>
                {records.map((e, i) => (
                  <tr key={e.id} className={`border-b border-slate-50 hover:bg-slate-50 transition-colors ${i === records.length - 1 ? 'border-0' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-blue-700">{initials(e.razaoSocial)}</span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 text-sm truncate max-w-[200px]">{e.razaoSocial}</p>
                          {e.nomeFantasia && <p className="text-xs text-slate-400 truncate max-w-[200px]">{e.nomeFantasia}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-xs hidden md:table-cell">{e.cnpj ?? '—'}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <p className="text-slate-600 text-xs truncate max-w-[160px]">{e.atividade ?? '—'}</p>
                      {e.bairro && <p className="text-slate-400 text-xs">{e.bairro}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 hidden lg:table-cell">{e.regimeTributario ?? '—'}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 hidden xl:table-cell">{fmtCurrency(e.issFixoMensal)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                        e.situacao === 'Ativa' ? 'bg-emerald-100 text-emerald-700' :
                        e.situacao === 'Suspensa' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                      }`}>{e.situacao}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => { setShowDetail(e); setDetailTab('dados'); setImpostos(null) }}
                          className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Ver detalhes">
                          <Eye size={13} />
                        </button>
                        <button data-editar onClick={() => openEdit(e)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Editar">
                          <Pencil size={13} />
                        </button>
                        <button data-editar onClick={() => setConfirmDelete(e.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Excluir">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50">
            <p className="text-xs text-slate-500">{total} empresa{total !== 1 ? 's' : ''} — Página {page + 1} de {totalPages}</p>
            <div className="flex gap-1">
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronLeft size={14} />
              </button>
              <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Empresa Form modal ── */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Store size={16} className="text-blue-600" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-sm">{editing ? 'Editar Empresa' : 'Nova Empresa'}</h2>
                  <p className="text-xs text-slate-400">Preencha os dados da empresa</p>
                </div>
              </div>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={18} /></button>
            </div>

            {(() => {
              const visibleTabs = editing ? EMPRESA_TABS : EMPRESA_TABS.filter(t => t.id !== 'extrato')
              return (
                <div className="flex border-b border-slate-100 overflow-x-auto">
                  {visibleTabs.map(t => {
                    const TIcon = t.icon
                    return (
                      <button key={t.id} onClick={() => setActiveTab(t.id)}
                        className={`flex items-center gap-1.5 px-5 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                          activeTab === t.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}>
                        <TIcon size={13} />{t.label}
                      </button>
                    )
                  })}
                </div>
              )
            })()}

            <form onSubmit={handleSubmit}>
              <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeTab === 'empresa' && (<>
                  <Field label="Razão social" value={form.razaoSocial} onChange={v => setForm(p => ({...p, razaoSocial: v}))} required />
                  <Field label="Nome fantasia" value={form.nomeFantasia} onChange={f('nomeFantasia')} />
                  <Field label="Atividade principal" value={form.atividade} onChange={f('atividade')} />
                  <Field label="Situação" value={form.situacao} onChange={f('situacao')} half as="select" options={SITUACOES} />
                  <Field label="Data de abertura" value={form.dataAbertura} onChange={f('dataAbertura')} type="date" half />
                </>)}

                {activeTab === 'endereco' && (<>
                  <Field label="Endereço completo" value={form.endereco} onChange={f('endereco')} />
                  <Field label="Bairro" value={form.bairro} onChange={f('bairro')} half />
                </>)}

                {activeTab === 'fiscal' && (<>
                  <Field label="CNPJ" value={form.cnpj} onChange={v => setForm(p => ({...p, cnpj: maskCnpj(v)}))} half />
                  <Field label="CNAE" value={form.cnae} onChange={f('cnae')} half />
                  <Field label="Regime tributário" value={form.regimeTributario} onChange={f('regimeTributario')}
                    half as="select" options={REGIMES} disabled={!!editing} />
                  <Field label="ISS fixo mensal (R$)" value={form.issFixoMensal?.toString() ?? ''} onChange={v => setForm(p => ({...p, issFixoMensal: v ? parseFloat(v) : null}))} type="number" half />
                </>)}

                {activeTab === 'extrato' && editing && (
                  <div className="sm:col-span-2 space-y-3">
                    <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-2xl px-4 py-3">
                      <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <DollarSign size={16} className="text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-xs text-emerald-600 font-semibold">Total de impostos pagos</p>
                        <p className="text-lg font-extrabold text-emerald-800">
                          {extratoSoma.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </p>
                      </div>
                    </div>
                    {extratoLoading ? (
                      <div className="flex items-center justify-center py-6 gap-2">
                        <Loader2 size={18} className="animate-spin text-slate-300" />
                        <p className="text-sm text-slate-400">Carregando extrato...</p>
                      </div>
                    ) : extrato.length === 0 ? (
                      <div className="text-center py-6">
                        <Receipt size={24} className="mx-auto text-slate-300 mb-1" />
                        <p className="text-sm text-slate-400">Nenhum imposto pago encontrado</p>
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                        {extrato.map(imp => (
                          <div key={imp.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <CheckCircle size={13} className="text-emerald-500 flex-shrink-0" />
                              <div>
                                <p className="text-xs font-semibold text-slate-800">{imp.tipo}</p>
                                <p className="text-xs text-slate-400">
                                  {imp.descricao ?? ''}
                                  {imp.dataPagamento ? ` · ${fmtDate(imp.dataPagamento)}` : ''}
                                </p>
                              </div>
                            </div>
                            <p className="text-xs font-bold text-emerald-700 whitespace-nowrap">
                              {fmtCurrency(imp.valorPago ?? imp.valor)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'responsavel' && (
                  <div className="sm:col-span-2 flex flex-col gap-2">
                    <label className="text-xs font-semibold text-slate-600">Munícipe responsável</label>
                    <div className="relative">
                      <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input type="text" placeholder="Digite o nome do responsável..."
                        value={municipeQuery}
                        onChange={e => { setMunicipeQuery(e.target.value); if (!e.target.value) setForm(p => ({...p, municipeId: null, municipeNome: null})) }}
                        className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white" />
                      {loadingSuggs && <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-slate-400" />}
                    </div>
                    {municipeSuggs.length > 0 && (
                      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-lg">
                        {municipeSuggs.map(s => (
                          <button key={s.id} type="button"
                            onClick={() => { setForm(p => ({...p, municipeId: s.id, municipeNome: s.nome})); setMunicipeQuery(s.nome); setMunicipeSuggs([]) }}
                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-primary-50 transition-colors border-b border-slate-50 last:border-0">
                            <p className="font-medium text-slate-800">{s.nome}</p>
                            {s.cpf && <p className="text-xs text-slate-400">{s.cpf}</p>}
                          </button>
                        ))}
                      </div>
                    )}
                    {form.municipeId ? (
                      <div className="flex items-center gap-2 bg-primary-50 border border-primary-100 rounded-xl px-3 py-2">
                        <CheckCircle size={14} className="text-primary-600 flex-shrink-0" />
                        <span className="text-sm text-primary-700 font-medium">{form.municipeNome}</span>
                        <button type="button" onClick={() => { setForm(p => ({...p, municipeId: null, municipeNome: null})); setMunicipeQuery('') }} className="ml-auto text-primary-400 hover:text-primary-700"><X size={14} /></button>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">O responsável é opcional. Associe um munícipe cadastrado como proprietário ou sócio.</p>
                    )}
                  </div>
                )}
              </div>

              {formError && (
                <div className="mx-6 mb-4 flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-lg px-3 py-2.5 text-sm">
                  <AlertTriangle size={14} className="flex-shrink-0" />{formError}
                </div>
              )}
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
                <div className="flex gap-1">
                  {(editing ? EMPRESA_TABS : EMPRESA_TABS.filter(t => t.id !== 'extrato')).map((t, i) => (
                    <button key={t.id} type="button" onClick={() => setActiveTab(t.id)}
                      className={`w-2 h-2 rounded-full transition-colors ${activeTab === t.id ? 'bg-primary-600' : 'bg-slate-300'}`}
                      title={`${i+1}. ${t.label}`} />
                  ))}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">Cancelar</button>
                  <button type="submit" disabled={submitting} className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-60">
                    {submitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                    {editing ? 'Salvar alterações' : 'Cadastrar'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Detail modal with tabs ── */}
      {showDetail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-4">

            {/* Detail header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <span className="text-sm font-bold text-blue-700">{initials(showDetail.razaoSocial)}</span>
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-sm">{showDetail.razaoSocial}</h2>
                  {showDetail.nomeFantasia && <p className="text-xs text-slate-400">{showDetail.nomeFantasia}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button data-editar onClick={() => { setShowDetail(null); openEdit(showDetail) }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-primary-600 border border-primary-200 rounded-lg hover:bg-primary-50 transition-colors">
                  <Pencil size={12} /> Editar
                </button>
                <button onClick={() => setShowDetail(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
            </div>

            {/* Detail tabs */}
            <div className="flex border-b border-slate-100">
              <button onClick={() => setDetailTab('dados')}
                className={`flex items-center gap-1.5 px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${detailTab === 'dados' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                <Building2 size={14} /> Dados
              </button>
              <button onClick={() => setDetailTab('impostos')}
                className={`flex items-center gap-1.5 px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${detailTab === 'impostos' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                <Receipt size={14} /> Impostos
                {impostoStats && (impostoStats.totalPendente + impostoStats.totalVencido) > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                    {impostoStats.totalPendente + impostoStats.totalVencido}
                  </span>
                )}
              </button>
              <button onClick={() => setDetailTab('extrato')}
                className={`flex items-center gap-1.5 px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${detailTab === 'extrato' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                <DollarSign size={14} /> Extrato
              </button>
            </div>

            {/* ── Dados tab ── */}
            {detailTab === 'dados' && (
              <div className="px-6 py-4 space-y-4 text-sm">
                {[
                  { title: 'Empresa', rows: [['Situação', showDetail.situacao], ['Atividade', showDetail.atividade], ['Data de abertura', fmtDate(showDetail.dataAbertura)]] },
                  { title: 'Endereço', rows: [['Endereço', showDetail.endereco], ['Bairro', showDetail.bairro]] },
                  { title: 'Fiscal', rows: [['CNPJ', showDetail.cnpj], ['CNAE', showDetail.cnae], ['Regime tributário', showDetail.regimeTributario], ['ISS fixo mensal', fmtCurrency(showDetail.issFixoMensal)]] },
                  { title: 'Responsável', rows: [['Munícipe responsável', showDetail.municipeNome]] },
                ].map(sec => (
                  <div key={sec.title}>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{sec.title}</p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                      {sec.rows.filter(([,v]) => v).map(([label, value]) => (
                        <div key={label as string}>
                          <p className="text-xs text-slate-400">{label as string}</p>
                          <p className="text-sm text-slate-700 font-medium">{value as string}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── Impostos tab ── */}
            {detailTab === 'impostos' && (
              <div className="px-6 py-4 space-y-4">

                {/* Imposto stats */}
                {impostoStats && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Pendentes', value: impostoStats.totalPendente, icon: Clock,   color: 'text-amber-600 bg-amber-50' },
                      { label: 'Vencidos',  value: impostoStats.totalVencido,  icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
                      { label: 'Pagos',     value: impostoStats.totalPago,     icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' },
                      { label: 'A pagar',   value: fmtCurrency(impostoStats.somaPendente), icon: DollarSign, color: 'text-slate-600 bg-slate-100' },
                    ].map(s => (
                      <div key={s.label} className="flex items-center gap-2.5 bg-slate-50 rounded-xl px-3 py-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${s.color}`}>
                          <s.icon size={14} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-slate-800 leading-none">{s.value}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Filter + launch button */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex gap-1 flex-wrap">
                    {([['', 'Todos'], ['PENDENTE', 'Pendentes'], ['VENCIDO', 'Vencidos'], ['PAGO', 'Pagos'], ['CANCELADO', 'Cancelados']] as [ImpostoFilter, string][]).map(([val, label]) => (
                      <button key={val} onClick={() => setImpostoFilter(val)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${impostoFilter === val ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                  <button data-editar onClick={openNovoImposto}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors whitespace-nowrap">
                    <Plus size={12} /> Lançar Imposto
                  </button>
                </div>

                {/* Imposto form inline */}
                {showImpostoForm && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-bold text-slate-800">{editingImposto ? 'Editar lançamento' : 'Novo lançamento de imposto'}</p>
                      <button onClick={() => setShowImpostoForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                    </div>
                    <form onSubmit={handleImpostoSubmit} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2 flex flex-col gap-1">
                        <label className="text-xs font-semibold text-slate-600">Tipo *</label>
                        <select value={impostoForm.tipo} onChange={e => setImpostoForm(p => ({...p, tipo: e.target.value}))}
                          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                          <option value="">Selecione...</option>
                          {TIPOS_IMPOSTO.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-slate-600">Valor (R$) *</label>
                        <input type="number" step="0.01" min="0.01" value={impostoForm.valor}
                          onChange={e => setImpostoForm(p => ({...p, valor: e.target.value}))}
                          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-slate-600">Competência *</label>
                        <input type="date" value={impostoForm.competencia}
                          onChange={e => setImpostoForm(p => ({...p, competencia: e.target.value}))}
                          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-slate-600">Vencimento *</label>
                        <input type="date" value={impostoForm.vencimento}
                          onChange={e => setImpostoForm(p => ({...p, vencimento: e.target.value}))}
                          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500" />
                      </div>
                      <div className="sm:col-span-1 flex flex-col gap-1">
                        <label className="text-xs font-semibold text-slate-600">Descrição</label>
                        <input type="text" value={impostoForm.descricao}
                          onChange={e => setImpostoForm(p => ({...p, descricao: e.target.value}))}
                          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500" />
                      </div>
                      {impostoFormError && (
                        <div className="sm:col-span-3 flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-lg px-3 py-2 text-xs">
                          <AlertTriangle size={13} />{impostoFormError}
                        </div>
                      )}
                      <div className="sm:col-span-3 flex justify-end gap-2">
                        <button type="button" onClick={() => setShowImpostoForm(false)}
                          className="px-4 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100">Cancelar</button>
                        <button type="submit" disabled={impostoSubmitting}
                          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-60">
                          {impostoSubmitting ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                          {editingImposto ? 'Salvar' : 'Lançar'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Impostos list */}
                {impostoLoading ? (
                  <div className="flex items-center justify-center py-8 gap-2">
                    <Loader2 size={20} className="animate-spin text-slate-300" />
                    <p className="text-sm text-slate-400">Carregando impostos...</p>
                  </div>
                ) : !impostos || impostos.content.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 gap-2">
                    <Receipt size={32} className="text-slate-200" />
                    <p className="text-sm text-slate-500 font-medium">Nenhum lançamento encontrado</p>
                    <p className="text-xs text-slate-400">Clique em "Lançar Imposto" para criar o primeiro registro.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-slate-100">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Tipo</th>
                          <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Competência</th>
                          <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Vencimento</th>
                          <th className="text-right px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Valor</th>
                          <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                          <th className="px-4 py-2.5 w-28" />
                        </tr>
                      </thead>
                      <tbody>
                        {impostos.content.map((i, idx) => {
                          const sc = STATUS_CONFIG[i.status] ?? STATUS_CONFIG.PENDENTE
                          return (
                            <tr key={i.id} className={`border-b border-slate-50 hover:bg-slate-50 transition-colors ${idx === impostos.content.length - 1 ? 'border-0' : ''}`}>
                              <td className="px-4 py-3">
                                <p className="font-medium text-slate-800 text-xs">{i.tipo}</p>
                                {i.descricao && <p className="text-xs text-slate-400 truncate max-w-[140px]">{i.descricao}</p>}
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-600 hidden sm:table-cell">{fmtMes(i.competencia)}</td>
                              <td className="px-4 py-3 text-xs text-slate-600">{fmtDate(i.vencimento)}</td>
                              <td className="px-4 py-3 text-xs text-slate-800 font-semibold text-right">
                                {fmtCurrency(i.valor)}
                                {i.status === 'PAGO' && i.valorPago != null && i.valorPago !== i.valor && (
                                  <p className="text-xs font-normal text-emerald-600">Pago: {fmtCurrency(i.valorPago)}</p>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${sc.bg} ${sc.text}`}>
                                  {sc.label}
                                </span>
                                {i.status === 'PAGO' && i.dataPagamento && (
                                  <p className="text-xs text-slate-400 mt-0.5">{fmtDate(i.dataPagamento)}</p>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1 justify-end">
                                  {(i.status === 'PENDENTE' || i.status === 'VENCIDO') && (
                                    <button data-editar onClick={() => { setPagamentoImposto(i); setPagamentoForm({...PAGAMENTO_VAZIO, valorPago: String(i.valor)}) }}
                                      className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Registrar pagamento">
                                      <CreditCard size={13} />
                                    </button>
                                  )}
                                  {i.status !== 'PAGO' && i.status !== 'CANCELADO' && (
                                    <button data-editar onClick={() => openEditImposto(i)}
                                      className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Editar">
                                      <Pencil size={13} />
                                    </button>
                                  )}
                                  {i.status !== 'PAGO' && i.status !== 'CANCELADO' && (
                                    <button data-editar onClick={() => api.post(`/impostos-empresa/${i.id}/cancelar`).then(() => loadImpostos(showDetail!.id))}
                                      className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Cancelar">
                                      <Ban size={13} />
                                    </button>
                                  )}
                                  <button data-editar onClick={() => setConfirmDeleteImposto(i.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Excluir">
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ── Extrato tab ── */}
            {detailTab === 'extrato' && (
              <div className="px-6 py-4 space-y-4">
                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-2xl px-4 py-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <DollarSign size={18} className="text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-emerald-600 font-semibold">Total de impostos pagos</p>
                    <p className="text-xl font-extrabold text-emerald-800">
                      {extratoSoma.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>
                </div>

                {extratoLoading ? (
                  <div className="flex items-center justify-center py-8 gap-2">
                    <Loader2 size={20} className="animate-spin text-slate-300" />
                    <p className="text-sm text-slate-400">Carregando extrato...</p>
                  </div>
                ) : extrato.length === 0 ? (
                  <div className="text-center py-8">
                    <Receipt size={28} className="mx-auto text-slate-300 mb-2" />
                    <p className="text-sm text-slate-400">Nenhum imposto pago encontrado</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {extrato.map(imp => (
                      <div key={imp.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <CheckCircle size={13} className="text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{imp.tipo}</p>
                            <p className="text-xs text-slate-400">
                              {imp.descricao ?? ''}
                              {imp.dataPagamento ? ` · Pago em ${fmtDate(imp.dataPagamento)}` : ''}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm font-bold text-emerald-700 whitespace-nowrap">
                          {fmtCurrency(imp.valorPago ?? imp.valor)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end">
              <button onClick={() => setShowDetail(null)} className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-white transition-colors">Fechar</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Registrar pagamento modal ── */}
      {pagamentoImposto && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4" onClick={() => setPagamentoImposto(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <CreditCard size={16} className="text-emerald-600" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">Registrar Pagamento</p>
                  <p className="text-xs text-slate-400">{pagamentoImposto.tipo}</p>
                </div>
              </div>
              <button onClick={() => setPagamentoImposto(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <form onSubmit={handlePagamento} className="space-y-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Data do pagamento *</label>
                <input type="date" value={pagamentoForm.dataPagamento}
                  onChange={e => setPagamentoForm(p => ({...p, dataPagamento: e.target.value}))}
                  className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Valor pago (R$) *</label>
                <input type="number" step="0.01" min="0.01" value={pagamentoForm.valorPago}
                  onChange={e => setPagamentoForm(p => ({...p, valorPago: e.target.value}))}
                  className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                <p className="text-xs text-slate-400">Valor original: {fmtCurrency(pagamentoImposto.valor)}</p>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-600">Observação</label>
                <input type="text" value={pagamentoForm.observacao}
                  onChange={e => setPagamentoForm(p => ({...p, observacao: e.target.value}))}
                  placeholder="Nº do documento, banco, etc."
                  className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setPagamentoImposto(null)}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">Cancelar</button>
                <button type="submit" disabled={pagamentoSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-60">
                  {pagamentoSubmitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Confirm delete imposto ── */}
      {confirmDeleteImposto && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4" onClick={() => setConfirmDeleteImposto(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center"><Trash2 size={18} className="text-red-600" /></div>
              <button onClick={() => setConfirmDeleteImposto(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <h3 className="font-bold text-slate-900 mb-1.5">Excluir lançamento?</h3>
            <p className="text-sm text-slate-500 mb-5">Esta ação não pode ser desfeita.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDeleteImposto(null)} className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">Cancelar</button>
              <button onClick={() => handleDeleteImposto(confirmDeleteImposto)} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors">Excluir</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Confirm delete empresa ── */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setConfirmDelete(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center"><Trash2 size={18} className="text-red-600" /></div>
              <button onClick={() => setConfirmDelete(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <h3 className="font-bold text-slate-900 mb-1.5">Excluir empresa?</h3>
            <p className="text-sm text-slate-500 mb-5">Todos os impostos vinculados também serão removidos. Esta ação não pode ser desfeita.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">Cancelar</button>
              <button onClick={() => handleDelete(confirmDelete)} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors">Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
