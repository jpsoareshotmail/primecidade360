import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Users, UserPlus, Search, Pencil, Trash2, X, Loader2,
  AlertTriangle, CheckCircle, Upload, Download, ChevronLeft,
  ChevronRight, FileText, User, Phone, MapPin, CreditCard,
  Heart, Eye, EyeOff, RefreshCw, Receipt, DollarSign,
} from 'lucide-react'
import api, { baixarCsv } from '../services/api'
import { useAuth } from '../context/AuthContext'

// ── Types ──────────────────────────────────────────────────────
interface Municipe {
  id: string
  municipioId: string
  nome: string
  cpf: string | null
  dataNascimento: string | null
  sexo: string | null
  estadoCivil: string | null
  naturalidade: string | null
  nacionalidade: string | null
  telefone: string | null
  celular: string | null
  email: string | null
  cep: string | null
  logradouro: string | null
  numero: string | null
  complemento: string | null
  bairro: string | null
  cidade: string | null
  uf: string | null
  rg: string | null
  rgOrgaoEmissor: string | null
  rgDataEmissao: string | null
  tituloEleitor: string | null
  zonaEleitoral: string | null
  secaoEleitoral: string | null
  pisPasep: string | null
  nis: string | null
  cns: string | null
  deficiencia: string | null
  escolaridade: string | null
  rendaFamiliar: number | null
  situacaoOcupacional: string | null
  observacoes: string | null
  ativo: boolean
  criadoEm: string
}

interface PageResult {
  content: Municipe[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

interface ImportResult {
  totalLinhas: number
  importados: number
  atualizados: number
  ignorados: number
  erros: string[]
}

type FormData = Omit<Municipe, 'id' | 'municipioId' | 'criadoEm'>

const FORM_VAZIO: FormData = {
  nome: '', cpf: '', dataNascimento: '', sexo: '', estadoCivil: '',
  naturalidade: '', nacionalidade: 'Brasileiro(a)',
  telefone: '', celular: '', email: '',
  cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '',
  rg: '', rgOrgaoEmissor: '', rgDataEmissao: '', tituloEleitor: '', zonaEleitoral: '',
  secaoEleitoral: '', pisPasep: '',
  nis: '', cns: '', deficiencia: '', escolaridade: '',
  rendaFamiliar: null, situacaoOcupacional: '', observacoes: '',
  ativo: true,
}

type Tab = 'pessoal' | 'contato' | 'endereco' | 'documentos' | 'social' | 'extrato'

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'pessoal',    label: 'Dados Pessoais', icon: User },
  { id: 'contato',    label: 'Contato',        icon: Phone },
  { id: 'endereco',   label: 'Endereço',       icon: MapPin },
  { id: 'documentos', label: 'Documentos',     icon: CreditCard },
  { id: 'social',     label: 'Social',         icon: Heart },
  { id: 'extrato',    label: 'Extrato',        icon: Receipt },
]

// ── Helpers ────────────────────────────────────────────────────
function maskCpf(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 3) return d
  if (d.length <= 6) return `${d.slice(0,3)}.${d.slice(3)}`
  if (d.length <= 9) return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6)}`
  return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6,9)}-${d.slice(9)}`
}
function maskPhone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0,2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`
  return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`
}
function maskCep(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 8)
  if (d.length <= 5) return d
  return `${d.slice(0,5)}-${d.slice(5)}`
}
function fmtDate(iso: string | null) {
  if (!iso) return '—'
  try { return new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') } catch { return iso }
}
function fmtCurrency(v: number | null) {
  if (v == null) return '—'
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
function initials(nome: string) {
  return nome.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

// ── Inputs ────────────────────────────────────────────────────
interface InputProps {
  label: string
  value: string | number | null
  onChange: (v: string) => void
  type?: string
  mask?: (v: string) => string
  required?: boolean
  half?: boolean
  as?: 'select' | 'textarea'
  options?: string[]
  disabled?: boolean
}
function Field({ label, value, onChange, type = 'text', mask, required, half, as: as_, options, disabled }: InputProps) {
  const cls = `${half ? '' : 'sm:col-span-2'} flex flex-col gap-1`
  const inputCls = "border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white disabled:bg-slate-50 disabled:text-slate-400 w-full"
  const handleChange = (raw: string) => onChange(mask ? mask(raw) : raw)
  return (
    <div className={cls}>
      <label className="text-xs font-semibold text-slate-600">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {as_ === 'select' ? (
        <select value={value ?? ''} onChange={e => onChange(e.target.value)} className={inputCls} disabled={disabled}>
          <option value="">Selecione...</option>
          {options?.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : as_ === 'textarea' ? (
        <textarea rows={3} value={value ?? ''} onChange={e => onChange(e.target.value)} className={`${inputCls} resize-none`} disabled={disabled} />
      ) : (
        <input type={type} value={value ?? ''} onChange={e => handleChange(e.target.value)} className={inputCls} disabled={disabled} />
      )}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────
export default function Municipes() {
  const { user } = useAuth()
  const municipioId = user?.municipioId ?? '11111111-0000-0000-0000-000000000001'

  const [data, setData] = useState<PageResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [page, setPage] = useState(0)
  const [stats, setStats] = useState({ total: 0, ativos: 0 })

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Municipe | null>(null)
  const [form, setForm] = useState<FormData>(FORM_VAZIO)
  const [activeTab, setActiveTab] = useState<Tab>('pessoal')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [showDetail, setShowDetail]   = useState<Municipe | null>(null)
  const [detailTab, setDetailTab]     = useState<'dados' | 'extrato'>('dados')

  // extrato state
  interface ImpostoMunicipe { id: string; tipo: string; descricao: string | null; competencia: string; dataPagamento: string | null; valor: number; valorPago: number | null; status: string }
  const [extrato, setExtrato]         = useState<ImpostoMunicipe[]>([])
  const [extratoSoma, setExtratoSoma] = useState(0)
  const [extratoLoading, setExtratoLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const [showImport, setShowImport] = useState(false)
  const [importFile, setImportFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadStats = useCallback(() => {
    api.get(`/municipes/stats?municipioId=${municipioId}`)
      .then(r => setStats(r.data))
      .catch(() => {})
  }, [municipioId])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await api.get<PageResult>(
        `/municipes?municipioId=${municipioId}&search=${encodeURIComponent(search)}&page=${page}&size=20`
      )
      setData(r.data)
    } catch {
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [municipioId, search, page])

  useEffect(() => { load(); loadStats() }, [load, loadStats])

  const loadExtrato = useCallback((municipeId: string) => {
    setExtratoLoading(true)
    Promise.all([
      api.get(`/impostos-municipe?municipeId=${municipeId}&status=PAGO&size=100`),
      api.get(`/impostos-municipe/stats?municipeId=${municipeId}`),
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

  const f = (key: keyof FormData) => (v: string) =>
    setForm(prev => ({ ...prev, [key]: v || null }))

  const openNew = () => {
    setEditing(null)
    setForm(FORM_VAZIO)
    setActiveTab('pessoal')
    setFormError(null)
    setShowForm(true)
  }
  const openEdit = (m: Municipe) => {
    setEditing(m)
    setForm({
      nome: m.nome, cpf: m.cpf ?? '', dataNascimento: m.dataNascimento ?? '',
      sexo: m.sexo ?? '', estadoCivil: m.estadoCivil ?? '',
      naturalidade: m.naturalidade ?? '', nacionalidade: m.nacionalidade ?? 'Brasileiro(a)',
      telefone: m.telefone ?? '', celular: m.celular ?? '', email: m.email ?? '',
      cep: m.cep ?? '', logradouro: m.logradouro ?? '', numero: m.numero ?? '',
      complemento: m.complemento ?? '', bairro: m.bairro ?? '',
      cidade: m.cidade ?? '', uf: m.uf ?? '',
      rg: m.rg ?? '', rgOrgaoEmissor: m.rgOrgaoEmissor ?? '',
      rgDataEmissao: m.rgDataEmissao ?? '', tituloEleitor: m.tituloEleitor ?? '',
      zonaEleitoral: m.zonaEleitoral ?? '', secaoEleitoral: m.secaoEleitoral ?? '',
      pisPasep: m.pisPasep ?? '',
      nis: m.nis ?? '', cns: m.cns ?? '', deficiencia: m.deficiencia ?? '',
      escolaridade: m.escolaridade ?? '', rendaFamiliar: m.rendaFamiliar,
      situacaoOcupacional: m.situacaoOcupacional ?? '',
      observacoes: m.observacoes ?? '', ativo: m.ativo,
    })
    setActiveTab('pessoal')
    setFormError(null)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nome?.trim()) { setFormError('Nome é obrigatório'); setActiveTab('pessoal'); return }
    setSubmitting(true); setFormError(null)
    try {
      const payload = { ...form, municipioId }
      if (editing) {
        const r = await api.put<Municipe>(`/municipes/${editing.id}`, payload)
        setData(prev => prev ? { ...prev, content: prev.content.map(m => m.id === r.data.id ? r.data : m) } : prev)
      } else {
        const r = await api.post<Municipe>('/municipes', payload)
        setData(prev => prev ? { ...prev, content: [r.data, ...prev.content], totalElements: prev.totalElements + 1 } : prev)
      }
      setShowForm(false)
      loadStats()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setFormError(msg ?? 'Erro ao salvar. Verifique os dados e tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/municipes/${id}`)
      setData(prev => prev ? { ...prev, content: prev.content.filter(m => m.id !== id), totalElements: prev.totalElements - 1 } : prev)
      loadStats()
    } catch { /* ignore */ }
    finally { setConfirmDelete(null) }
  }

  const handleImport = async () => {
    if (!importFile) return
    setImporting(true); setImportResult(null)
    try {
      const fd = new FormData()
      fd.append('file', importFile)
      const r = await api.post<ImportResult>(`/municipes/importar-csv?municipioId=${municipioId}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setImportResult(r.data)
      load(); loadStats()
    } catch {
      setImportResult({ totalLinhas: 0, importados: 0, atualizados: 0, ignorados: 0, erros: ['Erro ao importar arquivo.'] })
    } finally {
      setImporting(false)
    }
  }

  const downloadTemplate = () => {
    baixarCsv('/municipes/template-csv', 'template_municipes.csv')
  }

  const exportCsv = () => {
    baixarCsv(`/municipes/exportar-csv?municipioId=${municipioId}`, 'municipes.csv')
  }

  const records = data?.content ?? []
  const total = data?.totalElements ?? 0
  const totalPages = data?.totalPages ?? 0

  // ── Render ────────────────────────────────────────────────────
  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Munícipes</h1>
          <p className="text-xs text-slate-500 mt-0.5">Cadastro completo dos cidadãos do município</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportCsv}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
            <Download size={13} /> Exportar CSV
          </button>
          <button data-editar onClick={() => { setImportFile(null); setImportResult(null); setShowImport(true) }}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
            <Upload size={13} /> Importar CSV
          </button>
          <button data-editar onClick={openNew}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">
            <UserPlus size={13} /> Novo Munícipe
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total cadastrados', value: stats.total,                icon: Users,       color: 'text-primary-600 bg-primary-50' },
          { label: 'Ativos',            value: stats.ativos,               icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Inativos',          value: stats.total - stats.ativos, icon: EyeOff,      color: 'text-slate-500 bg-slate-100' },
        ].map(s => (
          <div key={s.label} className="card flex items-center gap-3 py-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
              <s.icon size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-extrabold text-slate-800 leading-none">{s.value.toLocaleString('pt-BR')}</p>
              <p className="text-xs text-slate-500 mt-0.5 leading-tight">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + actions */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text" placeholder="Buscar por nome, CPF, e-mail ou bairro..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { setSearch(searchInput); setPage(0) } }}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          />
        </div>
        <button onClick={() => { setSearch(searchInput); setPage(0) }}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">
          Buscar
        </button>
        {search && (
          <button onClick={() => { setSearch(''); setSearchInput(''); setPage(0) }}
            className="px-3 py-2 text-sm text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50">
            <X size={14} />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 size={28} className="animate-spin text-slate-300" />
            <p className="text-sm text-slate-400">Carregando munícipes...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Users size={24} className="text-slate-400" />
            </div>
            <p className="font-semibold text-slate-700 text-sm">
              {search ? 'Nenhum resultado encontrado' : 'Nenhum munícipe cadastrado'}
            </p>
            <p className="text-xs text-slate-400 text-center max-w-xs">
              {search ? 'Tente outra palavra-chave.' : 'Clique em "Novo Munícipe" ou importe um arquivo CSV.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Munícipe</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">CPF</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Contato</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Bairro</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 w-24" />
                </tr>
              </thead>
              <tbody>
                {records.map((m, i) => (
                  <tr key={m.id} className={`border-b border-slate-50 hover:bg-slate-50 transition-colors ${i === records.length - 1 ? 'border-0' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-primary-700">{initials(m.nome)}</span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 text-sm truncate max-w-[180px]">{m.nome}</p>
                          {m.dataNascimento && <p className="text-xs text-slate-400">{fmtDate(m.dataNascimento)}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 hidden md:table-cell">{m.cpf ?? '—'}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <p className="text-slate-600 text-xs">{m.celular || m.telefone || '—'}</p>
                      {m.email && <p className="text-slate-400 text-xs truncate max-w-[160px]">{m.email}</p>}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs hidden lg:table-cell">{m.bairro ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${m.ativo ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {m.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => setShowDetail(m)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Ver detalhes">
                          <Eye size={13} />
                        </button>
                        <button data-editar onClick={() => openEdit(m)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Editar">
                          <Pencil size={13} />
                        </button>
                        <button data-editar onClick={() => setConfirmDelete(m.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Excluir">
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50">
            <p className="text-xs text-slate-500">
              {total} registro{total !== 1 ? 's' : ''} — Página {page + 1} de {totalPages}
            </p>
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
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center">
                  <UserPlus size={16} className="text-primary-600" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-sm">{editing ? 'Editar Munícipe' : 'Novo Munícipe'}</h2>
                  <p className="text-xs text-slate-400">Preencha os dados do cidadão</p>
                </div>
              </div>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Tabs */}
            {(() => {
              const visibleTabs = editing ? TABS : TABS.filter(t => t.id !== 'extrato')
              return (
                <div className="flex border-b border-slate-100 overflow-x-auto">
                  {visibleTabs.map(t => {
                    const TIcon = t.icon
                    return (
                      <button key={t.id} onClick={() => setActiveTab(t.id)}
                        className={`flex items-center gap-1.5 px-4 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                          activeTab === t.id
                            ? 'border-primary-600 text-primary-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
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

                {/* Tab: Dados Pessoais */}
                {activeTab === 'pessoal' && (<>
                  <Field label="Nome completo" value={form.nome} onChange={v => setForm(p => ({...p, nome: v}))} required />
                  <Field label="CPF" value={form.cpf} onChange={v => setForm(p => ({...p, cpf: maskCpf(v)}))} half />
                  <Field label="Data de nascimento" value={form.dataNascimento} onChange={f('dataNascimento')} type="date" half />
                  <Field label="Sexo" value={form.sexo} onChange={f('sexo')} half as="select"
                    options={['Masculino','Feminino','Não informado']} />
                  <Field label="Estado civil" value={form.estadoCivil} onChange={f('estadoCivil')} half as="select"
                    options={['Solteiro(a)','Casado(a)','Divorciado(a)','Viúvo(a)','União Estável','Separado(a)']} />
                  <Field label="Naturalidade (cidade)" value={form.naturalidade} onChange={f('naturalidade')} half />
                  <Field label="Nacionalidade" value={form.nacionalidade} onChange={f('nacionalidade')} half />
                  <Field label="Status" value={form.ativo ? 'Ativo' : 'Inativo'} onChange={v => setForm(p => ({...p, ativo: v === 'Ativo'}))} half as="select" options={['Ativo','Inativo']} />
                </>)}

                {/* Tab: Contato */}
                {activeTab === 'contato' && (<>
                  <Field label="Telefone" value={form.telefone} onChange={v => setForm(p => ({...p, telefone: maskPhone(v)}))} half />
                  <Field label="Celular / WhatsApp" value={form.celular} onChange={v => setForm(p => ({...p, celular: maskPhone(v)}))} half />
                  <Field label="E-mail" value={form.email} onChange={f('email')} type="email" />
                </>)}

                {/* Tab: Endereço */}
                {activeTab === 'endereco' && (<>
                  <Field label="CEP" value={form.cep} onChange={v => setForm(p => ({...p, cep: maskCep(v)}))} half />
                  <Field label="UF" value={form.uf} onChange={f('uf')} half />
                  <Field label="Logradouro (rua/avenida)" value={form.logradouro} onChange={f('logradouro')} />
                  <Field label="Número" value={form.numero} onChange={f('numero')} half />
                  <Field label="Complemento" value={form.complemento} onChange={f('complemento')} half />
                  <Field label="Bairro" value={form.bairro} onChange={f('bairro')} half />
                  <Field label="Cidade" value={form.cidade} onChange={f('cidade')} half />
                </>)}

                {/* Tab: Documentos */}
                {activeTab === 'documentos' && (<>
                  <Field label="RG" value={form.rg} onChange={f('rg')} half />
                  <Field label="Órgão emissor" value={form.rgOrgaoEmissor} onChange={f('rgOrgaoEmissor')} half />
                  <Field label="Data de emissão RG" value={form.rgDataEmissao} onChange={f('rgDataEmissao')} type="date" half />
                  <Field label="Título de eleitor" value={form.tituloEleitor} onChange={f('tituloEleitor')} half />
                  <Field label="Zona eleitoral" value={form.zonaEleitoral} onChange={f('zonaEleitoral')} half />
                  <Field label="Seção eleitoral" value={form.secaoEleitoral} onChange={f('secaoEleitoral')} half />
                  <Field label="PIS/PASEP" value={form.pisPasep} onChange={f('pisPasep')} half />
                </>)}

                {/* Tab: Social */}
                {activeTab === 'social' && (<>
                  <Field label="NIS (Bolsa Família)" value={form.nis} onChange={f('nis')} half />
                  <Field label="CNS (Cartão SUS)" value={form.cns} onChange={f('cns')} half />
                  <Field label="Deficiência" value={form.deficiencia} onChange={f('deficiencia')} half as="select"
                    options={['Nenhuma','Física','Visual','Auditiva','Intelectual','Múltipla','Outra']} />
                  <Field label="Escolaridade" value={form.escolaridade} onChange={f('escolaridade')} half as="select"
                    options={['Sem instrução','Fund. Incompleto','Fund. Completo','Médio Incompleto','Médio Completo','Superior Incompleto','Superior Completo','Pós-graduação']} />
                  <Field label="Renda familiar (R$)" value={form.rendaFamiliar?.toString() ?? ''} onChange={v => setForm(p => ({...p, rendaFamiliar: v ? parseFloat(v) : null}))} type="number" half />
                  <Field label="Situação ocupacional" value={form.situacaoOcupacional} onChange={f('situacaoOcupacional')} half as="select"
                    options={['Empregado(a)','Desempregado(a)','Autônomo(a)','Aposentado(a)','Pensionista','Estudante','Do lar','Outros']} />
                  <Field label="Observações" value={form.observacoes} onChange={f('observacoes')} as="textarea" />
                </>)}

                {/* Tab: Extrato (edição) */}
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
                              {(imp.valorPago ?? imp.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </p>
                          </div>
                        ))}
                      </div>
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
                  {(editing ? TABS : TABS.filter(t => t.id !== 'extrato')).map((t, i) => (
                    <button key={t.id} type="button" onClick={() => setActiveTab(t.id)}
                      className={`w-2 h-2 rounded-full transition-colors ${activeTab === t.id ? 'bg-primary-600' : 'bg-slate-300'}`}
                      title={`${i+1}. ${t.label}`}
                    />
                  ))}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowForm(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                    Cancelar
                  </button>
                  <button type="submit" disabled={submitting}
                    className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-60">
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

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-primary-700">{initials(showDetail.nome)}</span>
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-sm">{showDetail.nome}</h2>
                  <p className="text-xs text-slate-400">{showDetail.cpf ?? 'Sem CPF'}</p>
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

            {/* Tabs */}
            <div className="flex border-b border-slate-100">
              <button onClick={() => setDetailTab('dados')}
                className={`flex items-center gap-1.5 px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${detailTab === 'dados' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                <User size={14} /> Dados
              </button>
              <button onClick={() => setDetailTab('extrato')}
                className={`flex items-center gap-1.5 px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${detailTab === 'extrato' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                <Receipt size={14} /> Extrato
              </button>
            </div>

            {/* ── Dados tab ── */}
            {detailTab === 'dados' && (
              <div className="px-6 py-4 space-y-4 text-sm">
                {[
                  { title: 'Dados Pessoais', rows: [
                    ['Data de nascimento', fmtDate(showDetail.dataNascimento)],
                    ['Sexo', showDetail.sexo], ['Estado civil', showDetail.estadoCivil],
                    ['Naturalidade', showDetail.naturalidade], ['Nacionalidade', showDetail.nacionalidade],
                  ]},
                  { title: 'Contato', rows: [
                    ['Telefone', showDetail.telefone], ['Celular', showDetail.celular], ['E-mail', showDetail.email],
                  ]},
                  { title: 'Endereço', rows: [
                    ['Logradouro', showDetail.logradouro ? `${showDetail.logradouro}, ${showDetail.numero ?? 's/n'}${showDetail.complemento ? ` — ${showDetail.complemento}` : ''}` : null],
                    ['Bairro', showDetail.bairro], ['Cidade/UF', showDetail.cidade ? `${showDetail.cidade}/${showDetail.uf}` : null],
                    ['CEP', showDetail.cep],
                  ]},
                  { title: 'Documentos', rows: [
                    ['RG', showDetail.rg ? `${showDetail.rg}${showDetail.rgOrgaoEmissor ? ` — ${showDetail.rgOrgaoEmissor}` : ''}` : null],
                    ['Título de eleitor', showDetail.tituloEleitor], ['PIS/PASEP', showDetail.pisPasep],
                  ]},
                  { title: 'Social', rows: [
                    ['NIS', showDetail.nis], ['CNS (SUS)', showDetail.cns],
                    ['Deficiência', showDetail.deficiencia], ['Escolaridade', showDetail.escolaridade],
                    ['Renda familiar', fmtCurrency(showDetail.rendaFamiliar)],
                    ['Situação ocupacional', showDetail.situacaoOcupacional],
                  ]},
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
                {showDetail.observacoes && (
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Observações</p>
                    <p className="text-sm text-slate-600">{showDetail.observacoes}</p>
                  </div>
                )}
              </div>
            )}

            {/* ── Extrato tab ── */}
            {detailTab === 'extrato' && (
              <div className="px-6 py-4 space-y-4">
                {/* Soma total */}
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
                          {(imp.valorPago ?? imp.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-3 px-6 py-4 border-t border-slate-100">
              <button onClick={() => setShowDetail(null)}
                className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Import modal ── */}
      {showImport && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => !importing && setShowImport(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Upload size={16} className="text-blue-600" />
                </div>
                <h2 className="font-bold text-slate-900 text-sm">Importar Munícipes via CSV</h2>
              </div>
              {!importing && <button onClick={() => setShowImport(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>}
            </div>

            <div className="px-6 py-5 space-y-4">
              {!importResult ? (<>
                <p className="text-sm text-slate-600">
                  Faça upload de um arquivo CSV com os dados dos munícipes.
                  Use ponto-e-vírgula (;) como separador. A primeira linha deve conter os cabeçalhos.
                </p>
                <button onClick={downloadTemplate}
                  className="flex items-center gap-2 text-sm text-primary-600 font-medium hover:underline">
                  <Download size={14} /> Baixar template CSV
                </button>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${importFile ? 'border-primary-400 bg-primary-50' : 'border-slate-200 hover:border-primary-300 hover:bg-slate-50'}`}>
                  <input ref={fileInputRef} type="file" accept=".csv,text/csv" className="hidden"
                    onChange={e => setImportFile(e.target.files?.[0] ?? null)} />
                  {importFile ? (
                    <>
                      <FileText size={28} className="mx-auto text-primary-500 mb-2" />
                      <p className="font-semibold text-primary-700 text-sm">{importFile.name}</p>
                      <p className="text-xs text-primary-500">{(importFile.size / 1024).toFixed(1)} KB</p>
                    </>
                  ) : (
                    <>
                      <Upload size={28} className="mx-auto text-slate-300 mb-2" />
                      <p className="text-sm text-slate-500">Clique para selecionar o arquivo CSV</p>
                      <p className="text-xs text-slate-400 mt-1">Apenas .csv</p>
                    </>
                  )}
                </div>
              </>) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Total de linhas', value: importResult.totalLinhas, color: 'text-slate-700' },
                      { label: 'Importados', value: importResult.importados, color: 'text-emerald-600' },
                      { label: 'Atualizados', value: importResult.atualizados, color: 'text-blue-600' },
                      { label: 'Ignorados', value: importResult.ignorados, color: 'text-amber-600' },
                    ].map(s => (
                      <div key={s.label} className="bg-slate-50 rounded-xl p-3 text-center">
                        <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
                      </div>
                    ))}
                  </div>
                  {importResult.erros.length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3 max-h-32 overflow-y-auto">
                      <p className="text-xs font-semibold text-red-700 mb-1">Erros ({importResult.erros.length})</p>
                      {importResult.erros.map((e, i) => <p key={i} className="text-xs text-red-600">{e}</p>)}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-3 px-6 py-4 border-t border-slate-100">
              {!importResult ? (
                <>
                  <button onClick={handleImport} disabled={!importFile || importing}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-60">
                    {importing ? <><Loader2 size={14} className="animate-spin" /> Importando...</> : <><Upload size={14} /> Importar</>}
                  </button>
                  <button onClick={() => setShowImport(false)} disabled={importing}
                    className="px-4 py-2.5 text-sm text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-60">
                    Cancelar
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => { setImportResult(null); setImportFile(null) }}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors">
                    <RefreshCw size={13} /> Nova importação
                  </button>
                  <button onClick={() => setShowImport(false)}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-primary-600 rounded-xl hover:bg-primary-700 transition-colors">
                    Concluir
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Confirm delete ── */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setConfirmDelete(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                <Trash2 size={18} className="text-red-600" />
              </div>
              <button onClick={() => setConfirmDelete(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <h3 className="font-bold text-slate-900 mb-1.5">Excluir munícipe?</h3>
            <p className="text-sm text-slate-500 mb-5">Esta ação não pode ser desfeita.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
                Cancelar
              </button>
              <button onClick={() => handleDelete(confirmDelete)}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors">
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
