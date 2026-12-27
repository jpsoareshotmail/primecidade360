import { useState, useEffect, useCallback } from 'react'
import {
  X, Plus, Pencil, Trash2, Loader2, AlertTriangle,
  ChevronLeft, Save, Search,
} from 'lucide-react'
import type { FieldDef, RegistroModulo, RegistroModuloRequest } from '../../types'
import { moduloApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

interface Props {
  modulo: string
  funcionalidade: string
  titulo: string
  accentColor: string
  accentBg: string
  fields: FieldDef[]
  icon: React.ElementType
  onClose: () => void
}

type FormData = Record<string, string>

function emptyForm(fields: FieldDef[]): FormData {
  return Object.fromEntries(fields.map(f => [f.key, '']))
}

function recordToForm(r: RegistroModulo): FormData {
  try { return JSON.parse(r.dados) } catch { return {} }
}

function formToTitulo(data: FormData, fields: FieldDef[]): string {
  const first = fields.find(f => f.type === 'text' || f.type === 'select')
  return (first ? data[first.key] : Object.values(data)[0]) || '—'
}

function fmtDate(iso: string) {
  try { return new Date(iso).toLocaleDateString('pt-BR') } catch { return iso }
}

const COLS_SHOWN = 3 // how many field cols to display in the table

export default function ModuloCrud({ modulo, funcionalidade, titulo, accentColor, accentBg, fields, icon: Icon, onClose }: Props) {
  const { user } = useAuth()
  const municipioId = user?.municipioId ?? '11111111-0000-0000-0000-000000000001'

  const [records, setRecords] = useState<RegistroModulo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<RegistroModulo | null>(null)
  const [form, setForm] = useState<FormData>(emptyForm(fields))
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await moduloApi.listar(municipioId, modulo, funcionalidade)
      setRecords(data)
    } catch {
      setError('Não foi possível carregar os registros. Verifique a conexão com o servidor.')
    } finally {
      setLoading(false)
    }
  }, [municipioId, modulo, funcionalidade])

  useEffect(() => { load() }, [load])

  const openNew = () => {
    setEditing(null)
    setForm(emptyForm(fields))
    setFormError(null)
    setShowForm(true)
  }

  const openEdit = (r: RegistroModulo) => {
    setEditing(r)
    setForm(recordToForm(r))
    setFormError(null)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const missing = fields.filter(f => f.required && !form[f.key]?.trim())
    if (missing.length) {
      setFormError(`Campos obrigatórios: ${missing.map(f => f.label).join(', ')}`)
      return
    }
    setSubmitting(true)
    setFormError(null)
    try {
      const payload: RegistroModuloRequest = {
        municipioId,
        modulo,
        funcionalidade,
        titulo: formToTitulo(form, fields),
        status: form['status'] || undefined,
        dados: JSON.stringify(form),
      }
      if (editing) {
        const updated = await moduloApi.atualizar(editing.id, payload)
        setRecords(prev => prev.map(r => r.id === updated.id ? updated : r))
      } else {
        const created = await moduloApi.criar(payload)
        setRecords(prev => [created, ...prev])
      }
      setShowForm(false)
    } catch {
      setFormError('Erro ao salvar. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await moduloApi.remover(id)
      setRecords(prev => prev.filter(r => r.id !== id))
    } catch {
      setError('Erro ao excluir registro.')
    } finally {
      setConfirmDelete(null)
    }
  }

  const filtered = records.filter(r =>
    r.titulo.toLowerCase().includes(search.toLowerCase()) ||
    (r.status ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const tableCols = fields.slice(0, COLS_SHOWN)

  // ── Form view ────────────────────────────────────────────────
  if (showForm) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setShowForm(false)} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors">
            <ChevronLeft size={16} /> Voltar
          </button>
          <div className="h-4 w-px bg-slate-200" />
          <div className={`w-8 h-8 rounded-lg ${accentBg} flex items-center justify-center flex-shrink-0`}>
            <Icon size={15} className={accentColor} />
          </div>
          <h2 className="font-semibold text-slate-800 text-sm">
            {editing ? `Editar registro` : `Novo registro — ${titulo}`}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map(f => (
              <div key={f.key} className={f.span ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  {f.label}{f.required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
                {f.type === 'select' ? (
                  <select
                    value={form[f.key] ?? ''}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
                  >
                    <option value="">Selecione...</option>
                    {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea
                    rows={3}
                    value={form[f.key] ?? ''}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    placeholder={f.label}
                  />
                ) : (
                  <input
                    type={f.type}
                    value={form[f.key] ?? ''}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder={f.type !== 'date' ? f.label : undefined}
                  />
                )}
              </div>
            ))}
          </div>

          {formError && (
            <div className="mt-4 flex items-start gap-2 bg-red-50 text-red-700 border border-red-200 rounded-lg px-3 py-2.5 text-sm">
              <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
              {formError}
            </div>
          )}

          <div className="flex gap-3 mt-5 justify-end">
            <button type="button" onClick={() => setShowForm(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={submitting}
              className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-60">
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {editing ? 'Salvar alterações' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </div>
    )
  }

  // ── List view ────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onClose} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors">
          <ChevronLeft size={16} /> Módulo
        </button>
        <div className="h-4 w-px bg-slate-200" />
        <div className={`w-8 h-8 rounded-lg ${accentBg} flex items-center justify-center flex-shrink-0`}>
          <Icon size={15} className={accentColor} />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-slate-800 text-sm leading-tight">{titulo}</h2>
          <p className="text-xs text-slate-400">{records.length} registro{records.length !== 1 ? 's' : ''}</p>
        </div>
        <button data-editar onClick={openNew}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors flex-shrink-0">
          <Plus size={14} /> Novo
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar registros..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 size={28} className="animate-spin text-slate-300" />
          <p className="text-sm text-slate-400">Carregando registros...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <AlertTriangle size={28} className="text-amber-400" />
          <p className="text-sm text-slate-500 text-center max-w-xs">{error}</p>
          <button onClick={load} className="text-sm text-primary-600 font-medium hover:underline">Tentar novamente</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 bg-white rounded-2xl border border-slate-100">
          <div className={`w-14 h-14 rounded-2xl ${accentBg} flex items-center justify-center`}>
            <Icon size={24} className={accentColor} />
          </div>
          <p className="font-semibold text-slate-700 text-sm">
            {search ? 'Nenhum resultado encontrado' : 'Nenhum registro cadastrado'}
          </p>
          <p className="text-xs text-slate-400 text-center max-w-xs">
            {search ? 'Tente outra palavra-chave.' : `Clique em "Novo" para cadastrar o primeiro registro de ${titulo.toLowerCase()}.`}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {tableCols.map(f => (
                    <th key={f.key} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      {f.label}
                    </th>
                  ))}
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Data</th>
                  <th className="px-4 py-3 w-20" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => {
                  const data = (() => { try { return JSON.parse(r.dados) } catch { return {} } })()
                  return (
                    <tr key={r.id} className={`border-b border-slate-50 hover:bg-slate-50 transition-colors ${i === filtered.length - 1 ? 'border-0' : ''}`}>
                      {tableCols.map(f => (
                        <td key={f.key} className="px-4 py-3 text-slate-700 max-w-[200px] truncate">
                          {data[f.key] || '—'}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">{fmtDate(r.criadoEm)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          <button data-editar onClick={() => openEdit(r)}
                            className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                            <Pencil size={13} />
                          </button>
                          <button data-editar onClick={() => setConfirmDelete(r.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setConfirmDelete(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                <Trash2 size={18} className="text-red-600" />
              </div>
              <button onClick={() => setConfirmDelete(null)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <h3 className="font-bold text-slate-900 mb-1.5">Excluir registro?</h3>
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
