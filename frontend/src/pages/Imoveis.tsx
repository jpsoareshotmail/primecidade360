import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Home, Plus, Search, Pencil, Trash2, X, Loader2, AlertTriangle,
  CheckCircle, Download, ChevronLeft, ChevronRight, Eye,
  MapPin, DollarSign, User, Building2, Filter, Store,
} from 'lucide-react'
import api, { baixarCsv } from '../services/api'
import { useAuth } from '../context/AuthContext'

// ── Types ──────────────────────────────────────────────────────
interface Imovel {
  id: string; municipioId: string
  municipeId: string | null; municipeNome: string | null; municipeCpf: string | null
  empresaId: string | null; empresaRazaoSocial: string | null; empresaCnpj: string | null
  inscricao: string; tipo: string
  logradouro: string | null; numero: string | null; complemento: string | null; bairro: string | null
  areaTerrreno: number | null; areaConstruida: number | null
  valorVenal: number | null; aliquotaIptu: number | null; iptuAnual: number | null
  taxaIluminacao: number | null
  situacao: string; criadoEm: string
}
interface PageResult { content: Imovel[]; totalElements: number; totalPages: number; number: number }
interface ImovelStats { total: number; residencial: number; comercial: number; rural: number; industrial: number; iptuAnualTotal: number }
interface Suggestion { id: string; nome: string; doc: string | null }

type FormData = Omit<Imovel, 'id' | 'municipioId' | 'criadoEm'>
const FORM_VAZIO: FormData = {
  municipeId: null, municipeNome: null, municipeCpf: null,
  empresaId: null, empresaRazaoSocial: null, empresaCnpj: null,
  inscricao: '', tipo: 'Residencial',
  logradouro: '', numero: '', complemento: '', bairro: '',
  areaTerrreno: null, areaConstruida: null,
  valorVenal: null, aliquotaIptu: 0.005, iptuAnual: null,
  taxaIluminacao: null,
  situacao: 'Regular',
}

type Tab = 'imovel' | 'endereco' | 'fiscal' | 'proprietario'
type ProprietarioTipo = 'municipe' | 'empresa'
const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'imovel',       label: 'Imóvel',      icon: Home },
  { id: 'endereco',     label: 'Endereço',    icon: MapPin },
  { id: 'fiscal',       label: 'Fiscal',      icon: DollarSign },
  { id: 'proprietario', label: 'Proprietário',icon: User },
]
const TIPOS      = ['Residencial', 'Comercial', 'Industrial', 'Rural', 'Misto', 'Terreno']
const SITUACOES  = ['Regular', 'Irregular', 'Em Disputa', 'Demolido', 'Abandonado']
const ALIQUOTAS  = [
  { label: '0,5% (Residencial padrão)', value: '0.005' },
  { label: '0,8% (Comercial)',          value: '0.008' },
  { label: '0,3% (Rural)',              value: '0.003' },
  { label: '1,0% (Industrial)',         value: '0.01'  },
  { label: 'Personalizada',             value: ''      },
]

// ── Helpers ────────────────────────────────────────────────────
function fmtCurrency(v: number | null | undefined) {
  if (v == null) return '—'
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
function fmtArea(v: number | null) {
  if (v == null) return '—'
  return `${v.toLocaleString('pt-BR')} m²`
}
function fmtAliquota(v: number | null) {
  if (v == null) return '—'
  return `${(v * 100).toFixed(2).replace('.', ',')}%`
}
function initials(nome: string) {
  return nome.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

// ── Field ─────────────────────────────────────────────────────
interface InputProps {
  label: string; value: string | number | null; onChange: (v: string) => void
  type?: string; required?: boolean; half?: boolean
  as?: 'select' | 'textarea'; options?: { label: string; value: string }[] | string[]
  disabled?: boolean; hint?: string
}
function Field({ label, value, onChange, type = 'text', required, half, as: as_, options, disabled, hint }: InputProps) {
  const cls = `${half ? '' : 'sm:col-span-2'} flex flex-col gap-1`
  const inputCls = "border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white disabled:bg-slate-50 disabled:text-slate-400 w-full"
  return (
    <div className={cls}>
      <label className="text-xs font-semibold text-slate-600">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {as_ === 'select' ? (
        <select value={value ?? ''} onChange={e => onChange(e.target.value)} className={inputCls} disabled={disabled}>
          <option value="">Selecione...</option>
          {options?.map(o => typeof o === 'string'
            ? <option key={o} value={o}>{o}</option>
            : <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input type={type} value={value ?? ''} onChange={e => onChange(e.target.value)} className={inputCls} disabled={disabled} />
      )}
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  )
}

// ── Typeahead ─────────────────────────────────────────────────
interface TypeaheadProps {
  label: string; query: string; onQueryChange: (v: string) => void
  suggestions: Suggestion[]; loading: boolean
  selected: { id: string; nome: string } | null
  onSelect: (s: Suggestion) => void; onClear: () => void
  icon: React.ElementType
}
function Typeahead({ label, query, onQueryChange, suggestions, loading, selected, onSelect, onClear, icon: Icon }: TypeaheadProps) {
  return (
    <div className="sm:col-span-2 flex flex-col gap-2">
      <label className="text-xs font-semibold text-slate-600">{label}</label>
      {!selected ? (
        <>
          <div className="relative">
            <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder={`Buscar ${label.toLowerCase()}...`}
              value={query} onChange={e => onQueryChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white" />
            {loading && <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-slate-400" />}
          </div>
          {suggestions.length > 0 && (
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-lg max-h-48 overflow-y-auto">
              {suggestions.map(s => (
                <button key={s.id} type="button" onClick={() => onSelect(s)}
                  className="w-full text-left px-4 py-2.5 text-sm hover:bg-primary-50 border-b border-slate-50 last:border-0 transition-colors">
                  <p className="font-medium text-slate-800">{s.nome}</p>
                  {s.doc && <p className="text-xs text-slate-400">{s.doc}</p>}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="flex items-center gap-2 bg-primary-50 border border-primary-100 rounded-xl px-3 py-2.5">
          <CheckCircle size={14} className="text-primary-600 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-primary-800 truncate">{selected.nome}</p>
          </div>
          <button type="button" onClick={onClear} className="text-primary-400 hover:text-primary-700 ml-1"><X size={14} /></button>
        </div>
      )}
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────
export default function Imoveis() {
  const { user } = useAuth()
  const municipioId = user?.municipioId ?? '11111111-0000-0000-0000-000000000001'

  const [data, setData]               = useState<PageResult | null>(null)
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [filterTipo, setFilterTipo]   = useState('')
  const [filterSituacao, setFilterSituacao] = useState('')
  const [page, setPage]               = useState(0)
  const [stats, setStats]             = useState<ImovelStats>({ total: 0, residencial: 0, comercial: 0, rural: 0, industrial: 0, iptuAnualTotal: 0 })
  const [showFilters, setShowFilters] = useState(false)

  const [showForm, setShowForm]       = useState(false)
  const [editing, setEditing]         = useState<Imovel | null>(null)
  const [form, setForm]               = useState<FormData>(FORM_VAZIO)
  const [activeTab, setActiveTab]     = useState<Tab>('imovel')
  const [propTipo, setPropTipo]       = useState<ProprietarioTipo>('municipe')
  const [submitting, setSubmitting]   = useState(false)
  const [formError, setFormError]     = useState<string | null>(null)

  const [showDetail, setShowDetail]   = useState<Imovel | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  // Typeaheads
  const [municipeQuery, setMunicipeQuery]   = useState('')
  const [municipeSuggs, setMunicipeSuggs]   = useState<Suggestion[]>([])
  const [loadingMunicipe, setLoadingMunicipe] = useState(false)
  const [empresaQuery, setEmpresaQuery]     = useState('')
  const [empresaSuggs, setEmpresaSuggs]     = useState<Suggestion[]>([])
  const [loadingEmpresa, setLoadingEmpresa] = useState(false)
  const mTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const eTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── Loaders ──────────────────────────────────────────────────
  const loadStats = useCallback(() => {
    api.get(`/imoveis/stats?municipioId=${municipioId}`).then(r => setStats(r.data)).catch(() => {})
  }, [municipioId])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const p = new URLSearchParams({ municipioId, search, tipo: filterTipo, situacao: filterSituacao, page: String(page), size: '20' })
      const r = await api.get<PageResult>(`/imoveis?${p}`)
      setData(r.data)
    } catch { setData(null) } finally { setLoading(false) }
  }, [municipioId, search, filterTipo, filterSituacao, page])

  useEffect(() => { load(); loadStats() }, [load, loadStats])

  useEffect(() => {
    if (municipeQuery.length < 2) { setMunicipeSuggs([]); return }
    if (mTimerRef.current) clearTimeout(mTimerRef.current)
    mTimerRef.current = setTimeout(async () => {
      setLoadingMunicipe(true)
      try {
        const r = await api.get(`/municipes?municipioId=${municipioId}&search=${encodeURIComponent(municipeQuery)}&size=8`)
        setMunicipeSuggs((r.data.content ?? []).map((m: { id: string; nome: string; cpf: string | null }) => ({ id: m.id, nome: m.nome, doc: m.cpf })))
      } catch { setMunicipeSuggs([]) } finally { setLoadingMunicipe(false) }
    }, 300)
  }, [municipeQuery, municipioId])

  useEffect(() => {
    if (empresaQuery.length < 2) { setEmpresaSuggs([]); return }
    if (eTimerRef.current) clearTimeout(eTimerRef.current)
    eTimerRef.current = setTimeout(async () => {
      setLoadingEmpresa(true)
      try {
        const r = await api.get(`/empresas?municipioId=${municipioId}&search=${encodeURIComponent(empresaQuery)}&size=8`)
        setEmpresaSuggs((r.data.content ?? []).map((e: { id: string; razaoSocial: string; cnpj: string | null }) => ({ id: e.id, nome: e.razaoSocial, doc: e.cnpj })))
      } catch { setEmpresaSuggs([]) } finally { setLoadingEmpresa(false) }
    }, 300)
  }, [empresaQuery, municipioId])

  // ── IPTU auto-calc ───────────────────────────────────────────
  const recalcIptu = (vv: number | null, aliq: number | null) => {
    if (vv != null && aliq != null) {
      setForm(p => ({ ...p, iptuAnual: parseFloat((vv * aliq).toFixed(2)) }))
    }
  }

  // ── Form helpers ─────────────────────────────────────────────
  const f = (key: keyof FormData) => (v: string) => setForm(p => ({ ...p, [key]: v || null }))

  const openNew = () => {
    setEditing(null); setForm(FORM_VAZIO); setActiveTab('imovel')
    setPropTipo('municipe'); setMunicipeQuery(''); setEmpresaQuery('')
    setMunicipeSuggs([]); setEmpresaSuggs([]); setFormError(null); setShowForm(true)
  }

  const openEdit = (imovel: Imovel) => {
    setEditing(imovel)
    setForm({
      municipeId: imovel.municipeId, municipeNome: imovel.municipeNome, municipeCpf: imovel.municipeCpf,
      empresaId: imovel.empresaId, empresaRazaoSocial: imovel.empresaRazaoSocial, empresaCnpj: imovel.empresaCnpj,
      inscricao: imovel.inscricao, tipo: imovel.tipo,
      logradouro: imovel.logradouro ?? '', numero: imovel.numero ?? '',
      complemento: imovel.complemento ?? '', bairro: imovel.bairro ?? '',
      areaTerrreno: imovel.areaTerrreno, areaConstruida: imovel.areaConstruida,
      valorVenal: imovel.valorVenal, aliquotaIptu: imovel.aliquotaIptu, iptuAnual: imovel.iptuAnual,
      taxaIluminacao: imovel.taxaIluminacao,
      situacao: imovel.situacao,
    })
    setPropTipo(imovel.empresaId ? 'empresa' : 'municipe')
    setMunicipeQuery(imovel.municipeNome ?? ''); setEmpresaQuery(imovel.empresaRazaoSocial ?? '')
    setMunicipeSuggs([]); setEmpresaSuggs([])
    setActiveTab('imovel'); setFormError(null); setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.tipo) { setFormError('Tipo é obrigatório'); setActiveTab('imovel'); return }
    setSubmitting(true); setFormError(null)
    try {
      const payload = {
        ...form,
        municipioId,
        municipeId: propTipo === 'municipe' ? form.municipeId : null,
        empresaId:  propTipo === 'empresa'  ? form.empresaId  : null,
      }
      if (editing) {
        const r = await api.put<Imovel>(`/imoveis/${editing.id}`, payload)
        setData(prev => prev ? { ...prev, content: prev.content.map(x => x.id === r.data.id ? r.data : x) } : prev)
        if (showDetail?.id === editing.id) setShowDetail(r.data)
      } else {
        const r = await api.post<Imovel>('/imoveis', payload)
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
      await api.delete(`/imoveis/${id}`)
      setData(prev => prev ? { ...prev, content: prev.content.filter(x => x.id !== id), totalElements: prev.totalElements - 1 } : prev)
      if (showDetail?.id === id) setShowDetail(null)
      loadStats()
    } catch { /* ignore */ } finally { setConfirmDelete(null) }
  }

  const records    = data?.content ?? []
  const total      = data?.totalElements ?? 0
  const totalPages = data?.totalPages ?? 0
  const activeFilters = [filterTipo, filterSituacao].filter(Boolean).length

  // ── Render ─────────────────────────────────────────────────
  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Imóveis</h1>
          <p className="text-xs text-slate-500 mt-0.5">Cadastro de imóveis vinculados a munícipes e empresas</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => baixarCsv(`/imoveis/exportar-csv?municipioId=${municipioId}`, 'imoveis.csv')}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
            <Download size={13} /> Exportar CSV
          </button>
          <button data-editar onClick={openNew}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">
            <Plus size={13} /> Novo Imóvel
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {([
          { label: 'Total',        value: stats.total,       icon: Home,      color: 'text-primary-600 bg-primary-50', tipo: null as string | null },
          { label: 'Residenciais', value: stats.residencial, icon: Home,      color: 'text-sky-600 bg-sky-50',         tipo: 'Residencial' },
          { label: 'Comerciais',   value: stats.comercial,   icon: Store,     color: 'text-blue-600 bg-blue-50',       tipo: 'Comercial' },
          { label: 'Rurais',       value: stats.rural,       icon: MapPin,    color: 'text-emerald-600 bg-emerald-50', tipo: 'Rural' },
          { label: 'Industriais',  value: stats.industrial,  icon: Building2, color: 'text-slate-600 bg-slate-100',    tipo: 'Industrial' },
          { label: 'IPTU Anual',   value: fmtCurrency(stats.iptuAnualTotal), icon: DollarSign, color: 'text-amber-600 bg-amber-50', small: true, tipo: undefined as string | null | undefined },
        ] as const).map(s => {
          const isActive = s.tipo !== undefined && (s.tipo === null ? filterTipo === '' : filterTipo === s.tipo)
          const clickable = s.tipo !== undefined
          const handleClick = () => {
            if (!clickable) return
            if (s.tipo === null) { setFilterTipo(''); setFilterSituacao(''); setPage(0) }
            else { setFilterTipo(filterTipo === s.tipo ? '' : s.tipo); setPage(0) }
          }
          return (
            <div key={s.label}
              onClick={handleClick}
              className={`card flex items-center gap-3 py-3 transition-all ${
                clickable ? 'cursor-pointer hover:shadow-md' : ''
              } ${isActive ? 'ring-2 ring-primary-500 ring-offset-1' : ''}`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
                <s.icon size={16} />
              </div>
              <div className="min-w-0">
                <p className={`font-extrabold text-slate-800 leading-none ${'small' in s && s.small ? 'text-sm' : 'text-xl'}`}>{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-tight">{s.label}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Search + filters */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Buscar por inscrição, logradouro ou bairro..."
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
            <button onClick={() => { setSearch(''); setSearchInput(''); setFilterTipo(''); setFilterSituacao(''); setPage(0) }}
              className="px-3 py-2 text-sm text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50">
              <X size={14} />
            </button>
          )}
        </div>
        {showFilters && (
          <div className="flex gap-3 flex-wrap bg-slate-50 border border-slate-100 rounded-xl p-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500">Tipo</label>
              <select value={filterTipo} onChange={e => { setFilterTipo(e.target.value); setPage(0) }}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-[140px]">
                <option value="">Todos</option>
                {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-500">Situação</label>
              <select value={filterSituacao} onChange={e => { setFilterSituacao(e.target.value); setPage(0) }}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-[130px]">
                <option value="">Todas</option>
                {SITUACOES.map(s => <option key={s} value={s}>{s}</option>)}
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
            <p className="text-sm text-slate-400">Carregando imóveis...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Home size={24} className="text-slate-400" />
            </div>
            <p className="font-semibold text-slate-700 text-sm">
              {search || activeFilters > 0 ? 'Nenhum resultado encontrado' : 'Nenhum imóvel cadastrado'}
            </p>
            <p className="text-xs text-slate-400 text-center max-w-xs">
              {search || activeFilters > 0 ? 'Tente outros termos ou remova os filtros.' : 'Clique em "Novo Imóvel" para cadastrar.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Inscrição / Tipo</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Endereço</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Proprietário</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Valor Venal</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden xl:table-cell">IPTU Anual</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Situação</th>
                  <th className="px-4 py-3 w-24" />
                </tr>
              </thead>
              <tbody>
                {records.map((imovel, i) => (
                  <tr key={imovel.id} className={`border-b border-slate-50 hover:bg-slate-50 transition-colors ${i === records.length - 1 ? 'border-0' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Home size={14} className="text-teal-700" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">{imovel.inscricao}</p>
                          <p className="text-xs text-slate-400">{imovel.tipo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {imovel.logradouro ? (
                        <>
                          <p className="text-xs text-slate-700 truncate max-w-[180px]">{imovel.logradouro}{imovel.numero ? `, ${imovel.numero}` : ''}</p>
                          <p className="text-xs text-slate-400">{imovel.bairro ?? ''}</p>
                        </>
                      ) : <span className="text-xs text-slate-400">—</span>}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {imovel.municipeNome ? (
                        <div className="flex items-center gap-1.5">
                          <User size={11} className="text-slate-400 flex-shrink-0" />
                          <p className="text-xs text-slate-700 truncate max-w-[160px]">{imovel.municipeNome}</p>
                        </div>
                      ) : imovel.empresaRazaoSocial ? (
                        <div className="flex items-center gap-1.5">
                          <Store size={11} className="text-slate-400 flex-shrink-0" />
                          <p className="text-xs text-slate-700 truncate max-w-[160px]">{imovel.empresaRazaoSocial}</p>
                        </div>
                      ) : <span className="text-xs text-slate-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 text-right hidden lg:table-cell">{fmtCurrency(imovel.valorVenal)}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-amber-700 text-right hidden xl:table-cell">{fmtCurrency(imovel.iptuAnual)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                        imovel.situacao === 'Regular' ? 'bg-emerald-100 text-emerald-700' :
                        imovel.situacao === 'Irregular' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'
                      }`}>{imovel.situacao}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => setShowDetail(imovel)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Ver"><Eye size={13} /></button>
                        <button data-editar onClick={() => openEdit(imovel)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Editar"><Pencil size={13} /></button>
                        <button data-editar onClick={() => setConfirmDelete(imovel.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Excluir"><Trash2 size={13} /></button>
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
            <p className="text-xs text-slate-500">{total.toLocaleString('pt-BR')} imóve{total !== 1 ? 'is' : 'l'} — Página {page + 1} de {totalPages}</p>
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

      {/* ── Form modal ── */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-teal-100 rounded-xl flex items-center justify-center">
                  <Home size={16} className="text-teal-600" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-sm">{editing ? 'Editar Imóvel' : 'Novo Imóvel'}</h2>
                  <p className="text-xs text-slate-400">Preencha os dados do imóvel</p>
                </div>
              </div>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-100 overflow-x-auto">
              {TABS.map(t => {
                const TIcon = t.icon
                return (
                  <button key={t.id} onClick={() => setActiveTab(t.id)}
                    className={`flex items-center gap-1.5 px-5 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${activeTab === t.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                    <TIcon size={13} />{t.label}
                  </button>
                )
              })}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">

                {activeTab === 'imovel' && (<>
                  <Field label="Inscrição cadastral" value={form.inscricao} onChange={v => setForm(p => ({...p, inscricao: v.toUpperCase()}))}
                    half hint={editing ? undefined : "Deixe em branco para gerar automaticamente"} />
                  <Field label="Tipo" value={form.tipo} onChange={f('tipo')} half as="select" options={TIPOS} required />
                  <Field label="Situação" value={form.situacao} onChange={f('situacao')} half as="select" options={SITUACOES} />
                </>)}

                {activeTab === 'endereco' && (<>
                  <Field label="Logradouro" value={form.logradouro} onChange={f('logradouro')} />
                  <Field label="Número" value={form.numero} onChange={f('numero')} half />
                  <Field label="Complemento" value={form.complemento} onChange={f('complemento')} half />
                  <Field label="Bairro" value={form.bairro} onChange={f('bairro')} />
                </>)}

                {activeTab === 'fiscal' && (<>
                  <Field label="Área do terreno (m²)" value={form.areaTerrreno?.toString() ?? ''} type="number"
                    onChange={v => setForm(p => ({...p, areaTerrreno: v ? parseFloat(v) : null}))} half />
                  <Field label="Área construída (m²)" value={form.areaConstruida?.toString() ?? ''} type="number"
                    onChange={v => setForm(p => ({...p, areaConstruida: v ? parseFloat(v) : null}))} half />
                  <Field label="Valor venal (R$)" value={form.valorVenal?.toString() ?? ''} type="number"
                    onChange={v => {
                      const vv = v ? parseFloat(v) : null
                      setForm(p => ({ ...p, valorVenal: vv }))
                      recalcIptu(vv, form.aliquotaIptu)
                    }} half />
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-600">Alíquota IPTU</label>
                    <select value={ALIQUOTAS.find(a => a.value === String(form.aliquotaIptu))?.value ?? ''}
                      onChange={e => {
                        if (!e.target.value) return
                        const aliq = parseFloat(e.target.value)
                        setForm(p => ({ ...p, aliquotaIptu: aliq }))
                        recalcIptu(form.valorVenal, aliq)
                      }}
                      className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 w-full">
                      {ALIQUOTAS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                    </select>
                  </div>
                  <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 sm:col-span-2 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-amber-600 font-semibold">IPTU Anual calculado</p>
                      <p className="text-xl font-extrabold text-amber-800 mt-0.5">{fmtCurrency(form.iptuAnual)}</p>
                    </div>
                    <DollarSign size={24} className="text-amber-400" />
                  </div>
                  <div className="sm:col-span-2 border-t border-slate-100 pt-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Iluminação Pública</p>
                    <Field label="Taxa de Iluminação Pública — TIP (R$ / ano)" value={form.taxaIluminacao?.toString() ?? ''} type="number"
                      onChange={v => setForm(p => ({ ...p, taxaIluminacao: v ? parseFloat(v) : null }))} />
                  </div>
                </>)}

                {activeTab === 'proprietario' && (
                  <div className="sm:col-span-2 space-y-4">
                    {/* Radio selector */}
                    <div className="flex gap-3">
                      {[
                        { value: 'municipe' as const, label: 'Pessoa Física', icon: User, color: 'text-indigo-600 bg-indigo-100 border-indigo-300' },
                        { value: 'empresa'  as const, label: 'Pessoa Jurídica', icon: Store, color: 'text-blue-600 bg-blue-100 border-blue-300' },
                      ].map(opt => {
                        const OIcon = opt.icon
                        const active = propTipo === opt.value
                        return (
                          <button key={opt.value} type="button"
                            onClick={() => { setPropTipo(opt.value); if (opt.value === 'municipe') { setForm(p => ({...p, empresaId: null, empresaRazaoSocial: null, empresaCnpj: null})); setEmpresaQuery('') } else { setForm(p => ({...p, municipeId: null, municipeNome: null, municipeCpf: null})); setMunicipeQuery('') } }}
                            className={`flex-1 flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 transition-all ${active ? opt.color : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                            <OIcon size={16} />
                            <span className="text-sm font-semibold">{opt.label}</span>
                          </button>
                        )
                      })}
                    </div>

                    {propTipo === 'municipe' && (
                      <Typeahead label="Munícipe proprietário"
                        query={municipeQuery} onQueryChange={q => { setMunicipeQuery(q); if (!q) setForm(p => ({...p, municipeId: null, municipeNome: null, municipeCpf: null})) }}
                        suggestions={municipeSuggs} loading={loadingMunicipe}
                        selected={form.municipeId ? { id: form.municipeId, nome: form.municipeNome ?? '' } : null}
                        onSelect={s => { setForm(p => ({...p, municipeId: s.id, municipeNome: s.nome, municipeCpf: s.doc})); setMunicipeQuery(s.nome); setMunicipeSuggs([]) }}
                        onClear={() => { setForm(p => ({...p, municipeId: null, municipeNome: null, municipeCpf: null})); setMunicipeQuery('') }}
                        icon={User} />
                    )}

                    {propTipo === 'empresa' && (
                      <Typeahead label="Empresa proprietária"
                        query={empresaQuery} onQueryChange={q => { setEmpresaQuery(q); if (!q) setForm(p => ({...p, empresaId: null, empresaRazaoSocial: null, empresaCnpj: null})) }}
                        suggestions={empresaSuggs} loading={loadingEmpresa}
                        selected={form.empresaId ? { id: form.empresaId, nome: form.empresaRazaoSocial ?? '' } : null}
                        onSelect={s => { setForm(p => ({...p, empresaId: s.id, empresaRazaoSocial: s.nome, empresaCnpj: s.doc})); setEmpresaQuery(s.nome); setEmpresaSuggs([]) }}
                        onClear={() => { setForm(p => ({...p, empresaId: null, empresaRazaoSocial: null, empresaCnpj: null})); setEmpresaQuery('') }}
                        icon={Building2} />
                    )}

                    <p className="text-xs text-slate-400">O proprietário é opcional. Um imóvel pode pertencer a um munícipe (pessoa física) ou a uma empresa (pessoa jurídica).</p>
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
                  {TABS.map((t, i) => (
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

      {/* ── Detail modal ── */}
      {showDetail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto" onClick={() => setShowDetail(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
                  <Home size={18} className="text-teal-700" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-sm">{showDetail.inscricao}</h2>
                  <p className="text-xs text-slate-400">{showDetail.tipo} · {showDetail.situacao}</p>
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
            <div className="px-6 py-4 space-y-4 text-sm">
              {[
                { title: 'Imóvel', rows: [['Inscrição', showDetail.inscricao], ['Tipo', showDetail.tipo], ['Situação', showDetail.situacao]] },
                { title: 'Endereço', rows: [
                  ['Logradouro', showDetail.logradouro ? `${showDetail.logradouro}${showDetail.numero ? `, ${showDetail.numero}` : ''}${showDetail.complemento ? ` — ${showDetail.complemento}` : ''}` : null],
                  ['Bairro', showDetail.bairro],
                ]},
                { title: 'Fiscal', rows: [
                  ['Área do terreno', fmtArea(showDetail.areaTerrreno)],
                  ['Área construída', fmtArea(showDetail.areaConstruida)],
                  ['Valor venal', fmtCurrency(showDetail.valorVenal)],
                  ['Alíquota IPTU', fmtAliquota(showDetail.aliquotaIptu)],
                  ['IPTU anual', fmtCurrency(showDetail.iptuAnual)],
                  ['TIP anual', fmtCurrency(showDetail.taxaIluminacao)],
                ]},
                { title: 'Proprietário', rows: [
                  showDetail.municipeNome ? ['Munícipe', `${showDetail.municipeNome}${showDetail.municipeCpf ? ` — CPF: ${showDetail.municipeCpf}` : ''}`] : null,
                  showDetail.empresaRazaoSocial ? ['Empresa', `${showDetail.empresaRazaoSocial}${showDetail.empresaCnpj ? ` — CNPJ: ${showDetail.empresaCnpj}` : ''}`] : null,
                ].filter(Boolean) as [string, string][]},
              ].map(sec => (
                <div key={sec.title}>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{sec.title}</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    {sec.rows.filter(([,v]) => v && v !== '—').map(([label, value]) => (
                      <div key={label as string}>
                        <p className="text-xs text-slate-400">{label as string}</p>
                        <p className="text-sm text-slate-700 font-medium">{value as string}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-slate-100">
              <button onClick={() => setShowDetail(null)} className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">Fechar</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Confirm delete ── */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setConfirmDelete(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center"><Trash2 size={18} className="text-red-600" /></div>
              <button onClick={() => setConfirmDelete(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <h3 className="font-bold text-slate-900 mb-1.5">Excluir imóvel?</h3>
            <p className="text-sm text-slate-500 mb-5">Esta ação não pode ser desfeita.</p>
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
