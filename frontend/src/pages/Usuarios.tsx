import { useEffect, useReducer, useState } from 'react'
import {
  UserPlus, Pencil, Trash2, X, Loader2, AlertCircle,
  ShieldCheck, Briefcase, Eye, Users, CheckCircle, XCircle,
  Crown, Building2, Gavel, Mail, SendHorizonal,
} from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

// ── Types ──────────────────────────────────────────────────────

interface UsuarioDto {
  id: string
  nome: string
  email: string
  perfil: string
  ativo: boolean
  criadoEm: string
}

interface FormState {
  nome: string
  email: string
  perfil: string
  ativo: boolean
}

const FORM_INICIAL: FormState = { nome: '', email: '', perfil: 'GESTOR', ativo: true }

// ── Perfil metadata ────────────────────────────────────────────

const ADMIN_TIER = ['PREFEITO', 'VICE_PREFEITO', 'SECRETARIO', 'ADMIN']

const PERFIL_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  PREFEITO:      { label: 'Prefeito(a)',            icon: <Crown      size={12} />, color: 'bg-blue-100 text-blue-800' },
  VICE_PREFEITO: { label: 'Vice-Prefeito(a)',        icon: <Crown      size={12} />, color: 'bg-blue-100 text-blue-700' },
  SECRETARIO:    { label: 'Secretário(a)',            icon: <ShieldCheck size={12} />, color: 'bg-indigo-100 text-indigo-700' },
  ADMIN:         { label: 'Administrador',            icon: <ShieldCheck size={12} />, color: 'bg-blue-100 text-blue-700' },
  DIRETOR:       { label: 'Diretor(a)',               icon: <Briefcase  size={12} />, color: 'bg-violet-100 text-violet-700' },
  COORDENADOR:   { label: 'Coordenador(a)',           icon: <Briefcase  size={12} />, color: 'bg-violet-100 text-violet-600' },
  ASSESSOR:      { label: 'Assessor(a)',              icon: <Briefcase  size={12} />, color: 'bg-purple-100 text-purple-700' },
  GESTOR:        { label: 'Gestor(a)',                icon: <Briefcase  size={12} />, color: 'bg-violet-100 text-violet-700' },
  FISCAL:        { label: 'Fiscal',                  icon: <Eye        size={12} />, color: 'bg-amber-100 text-amber-700' },
  CONTROLADOR:   { label: 'Controlador(a)',           icon: <Eye        size={12} />, color: 'bg-orange-100 text-orange-700' },
  PROCURADOR:    { label: 'Procurador(a)',            icon: <Building2  size={12} />, color: 'bg-orange-100 text-orange-700' },
  VEREADOR:      { label: 'Vereador(a)',              icon: <Gavel      size={12} />, color: 'bg-teal-100 text-teal-700' },
  TECNICO:       { label: 'Técnico(a)',               icon: <Users      size={12} />, color: 'bg-slate-100 text-slate-600' },
  SERVIDOR:      { label: 'Servidor(a)',              icon: <Users      size={12} />, color: 'bg-slate-100 text-slate-600' },
  CIDADAO:       { label: 'Cidadão',                  icon: <Users      size={12} />, color: 'bg-slate-100 text-slate-500' },
}

const GRUPOS_PERFIS = [
  {
    grupo: 'Chefia do Executivo',
    perfis: [
      { value: 'PREFEITO',      label: 'Prefeito(a)',            desc: 'Chefe do Poder Executivo' },
      { value: 'VICE_PREFEITO', label: 'Vice-Prefeito(a)',        desc: 'Substituto do Prefeito' },
      { value: 'SECRETARIO',    label: 'Secretário(a)',           desc: 'Chefe de secretaria municipal' },
      { value: 'ADMIN',         label: 'Administrador do sistema', desc: 'Acesso total à plataforma' },
    ],
  },
  {
    grupo: 'Gestão e Coordenação',
    perfis: [
      { value: 'DIRETOR',      label: 'Diretor(a)',     desc: 'Dirige departamento ou setor' },
      { value: 'COORDENADOR',  label: 'Coordenador(a)', desc: 'Coordena equipes e projetos' },
      { value: 'ASSESSOR',     label: 'Assessor(a)',    desc: 'Assessoria técnica ou jurídica' },
      { value: 'GESTOR',       label: 'Gestor(a)',      desc: 'Gerencia dados do município' },
    ],
  },
  {
    grupo: 'Fiscalização e Controle',
    perfis: [
      { value: 'FISCAL',       label: 'Fiscal',          desc: 'Fiscalização de obras e serviços' },
      { value: 'CONTROLADOR',  label: 'Controlador(a)',   desc: 'Controle interno' },
      { value: 'PROCURADOR',   label: 'Procurador(a)',    desc: 'Procuradoria municipal' },
    ],
  },
  {
    grupo: 'Câmara Municipal',
    perfis: [
      { value: 'VEREADOR', label: 'Vereador(a)', desc: 'Membro do Poder Legislativo' },
    ],
  },
  {
    grupo: 'Servidores',
    perfis: [
      { value: 'TECNICO',  label: 'Técnico(a)',  desc: 'Servidor técnico especializado' },
      { value: 'SERVIDOR', label: 'Servidor(a)', desc: 'Servidor público municipal' },
    ],
  },
]

function PerfilBadge({ perfil }: { perfil: string }) {
  const meta = PERFIL_META[perfil] ?? PERFIL_META.CIDADAO
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${meta.color}`}>
      {meta.icon} {meta.label}
    </span>
  )
}

function StatusBadge({ ativo }: { ativo: boolean }) {
  return ativo
    ? <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><CheckCircle size={12} /> Ativo</span>
    : <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400"><XCircle size={12} /> Pendente</span>
}

// ── Modal ──────────────────────────────────────────────────────

interface ModalProps {
  editando: UsuarioDto | null
  onClose: () => void
  onSalvo: (u: UsuarioDto) => void
  solicitanteId: string
}

function UsuarioModal({ editando, onClose, onSalvo, solicitanteId }: ModalProps) {
  const [form, setForm] = useState<FormState>(
    editando
      ? { nome: editando.nome, email: editando.email, perfil: editando.perfil, ativo: editando.ativo }
      : FORM_INICIAL
  )
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  const set = (k: keyof FormState, v: string | boolean) => setForm(f => ({ ...f, [k]: v }))

  const salvar = async () => {
    if (!form.nome.trim() || !form.email.trim()) { setErro('Nome e e-mail são obrigatórios'); return }
    setErro('')
    setSalvando(true)
    try {
      const payload = editando
        ? { nome: form.nome, email: form.email, perfil: form.perfil, ativo: form.ativo }
        : { nome: form.nome, email: form.email, perfil: form.perfil }
      const res = editando
        ? await api.put<UsuarioDto>(`/usuarios/${editando.id}`, payload)
        : await api.post<UsuarioDto>('/usuarios', payload)
      onSalvo(res.data)
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { erro?: string } } })?.response?.data?.erro
      setErro(msg ?? 'Erro ao salvar. Tente novamente.')
    } finally {
      setSalvando(false)
    }
  }

  const ehSiMesmo = editando?.id === solicitanteId

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-900">{editando ? 'Editar usuário' : 'Convidar usuário'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 overflow-y-auto">
          {erro && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              <AlertCircle size={14} /> {erro}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Nome completo</label>
            <input
              className="input"
              placeholder="Ex: João da Silva"
              value={form.nome}
              onChange={e => set('nome', e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">E-mail</label>
            <input
              type="email"
              className="input"
              placeholder="joao@prefeitura.gov.br"
              value={form.email}
              onChange={e => set('email', e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Cargo / Perfil de acesso</label>
            <div className="space-y-3">
              {GRUPOS_PERFIS.map(grupo => (
                <div key={grupo.grupo}>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">{grupo.grupo}</p>
                  <div className="space-y-1">
                    {grupo.perfis.map(p => (
                      <label
                        key={p.value}
                        className={`flex items-center gap-3 px-3 py-2 rounded-xl border cursor-pointer transition-colors ${
                          form.perfil === p.value
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="perfil"
                          value={p.value}
                          checked={form.perfil === p.value}
                          onChange={() => set('perfil', p.value)}
                          className="accent-primary-600 flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800 leading-tight">{p.label}</p>
                          <p className="text-xs text-slate-400 leading-tight">{p.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {!editando && (
            <div className="flex items-start gap-2.5 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
              <Mail size={15} className="flex-shrink-0 mt-0.5" />
              <p>Um link de ativação e criação de senha será enviado ao e-mail do usuário.</p>
            </div>
          )}

          {editando && !ehSiMesmo && (
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
              <input
                type="checkbox"
                checked={form.ativo}
                onChange={e => set('ativo', e.target.checked)}
                className="accent-primary-600 w-4 h-4"
              />
              <div>
                <p className="text-sm font-semibold text-slate-800">Conta ativa</p>
                <p className="text-xs text-slate-400">Desmarque para suspender o acesso</p>
              </div>
            </label>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100">
          <button onClick={onClose} className="btn-secondary">Cancelar</button>
          <button onClick={salvar} disabled={salvando} className="btn-primary flex items-center gap-2">
            {salvando && <Loader2 size={14} className="animate-spin" />}
            {editando ? 'Salvar alterações' : 'Enviar convite'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Confirm Delete ─────────────────────────────────────────────

function ConfirmDelete({ usuario, onConfirm, onCancel }: { usuario: UsuarioDto; onConfirm: () => void; onCancel: () => void }) {
  const [excluindo, setExcluindo] = useState(false)
  const confirmar = async () => {
    setExcluindo(true)
    await onConfirm()
    setExcluindo(false)
  }
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trash2 size={20} className="text-red-600" />
        </div>
        <h3 className="text-center font-bold text-slate-900 mb-1">Remover usuário</h3>
        <p className="text-center text-sm text-slate-500 mb-6">
          Tem certeza que deseja remover <strong>{usuario.nome}</strong>? Esta ação não pode ser desfeita.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-secondary flex-1">Cancelar</button>
          <button onClick={confirmar} disabled={excluindo} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
            {excluindo && <Loader2 size={14} className="animate-spin" />}
            Remover
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Page ───────────────────────────────────────────────────────

type Action =
  | { type: 'set'; payload: UsuarioDto[] }
  | { type: 'upsert'; payload: UsuarioDto }
  | { type: 'remove'; id: string }

function reducer(state: UsuarioDto[], action: Action): UsuarioDto[] {
  switch (action.type) {
    case 'set':    return action.payload
    case 'upsert': return state.some(u => u.id === action.payload.id)
      ? state.map(u => u.id === action.payload.id ? action.payload : u)
      : [...state, action.payload]
    case 'remove': return state.filter(u => u.id !== action.id)
  }
}

export default function Usuarios() {
  const { user } = useAuth()
  const [usuarios, dispatch] = useReducer(reducer, [])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(false)
  const [modalAberto, setModalAberto] = useState(false)
  const [editando, setEditando] = useState<UsuarioDto | null>(null)
  const [confirmando, setConfirmando] = useState<UsuarioDto | null>(null)
  const [reenviando, setReenviando] = useState<string | null>(null)
  const [reenviados, setReenviados] = useState<Set<string>>(new Set())

  useEffect(() => {
    api.get<UsuarioDto[]>('/usuarios')
      .then(r => dispatch({ type: 'set', payload: r.data }))
      .catch(() => setErro(true))
      .finally(() => setLoading(false))
  }, [])

  const abrirNovo = () => { setEditando(null); setModalAberto(true) }
  const abrirEditar = (u: UsuarioDto) => { setEditando(u); setModalAberto(true) }
  const fecharModal = () => { setModalAberto(false); setEditando(null) }

  const aoSalvar = (u: UsuarioDto) => {
    dispatch({ type: 'upsert', payload: u })
    fecharModal()
  }

  const reenviarConvite = async (u: UsuarioDto) => {
    setReenviando(u.id)
    try {
      await api.post(`/usuarios/${u.id}/reenviar-convite`)
      setReenviados(prev => new Set(prev).add(u.id))
      setTimeout(() => setReenviados(prev => { const s = new Set(prev); s.delete(u.id); return s }), 3000)
    } catch {
      // silently fail — backend will still log the link
    } finally {
      setReenviando(null)
    }
  }

  const confirmarRemocao = async () => {
    if (!confirmando) return
    try {
      await api.delete(`/usuarios/${confirmando.id}`)
      dispatch({ type: 'remove', id: confirmando.id })
    } finally {
      setConfirmando(null)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 size={28} className="animate-spin text-primary-600" />
    </div>
  )

  if (erro) return (
    <div className="flex flex-col items-center justify-center py-24 text-slate-400">
      <AlertCircle size={40} className="mb-3 opacity-40" />
      <p className="text-slate-600 font-medium">Não foi possível carregar os usuários</p>
    </div>
  )

  const admins = usuarios.filter(u => ADMIN_TIER.includes(u.perfil)).length
  const ativos = usuarios.filter(u => u.ativo).length

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400 mt-0.5">
            {usuarios.length} usuário{usuarios.length !== 1 ? 's' : ''} · {ativos} ativo{ativos !== 1 ? 's' : ''} · {admins} admin{admins !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={abrirNovo} className="btn-primary flex items-center gap-2">
          <UserPlus size={16} /> Convidar usuário
        </button>
      </div>

      {/* Tabela */}
      <div className="card overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Usuário</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 hidden sm:table-cell">E-mail</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">Cargo</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 hidden md:table-cell">Status</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 hidden lg:table-cell">Adicionado em</th>
              <th className="w-20 px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {usuarios.map(u => (
              <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${u.ativo ? 'bg-primary-600' : 'bg-slate-300'}`}>
                      {u.nome.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate">{u.nome}</p>
                      <p className="text-xs text-slate-400 sm:hidden truncate">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-slate-500 hidden sm:table-cell">{u.email}</td>
                <td className="px-4 py-3.5"><PerfilBadge perfil={u.perfil} /></td>
                <td className="px-4 py-3.5 hidden md:table-cell"><StatusBadge ativo={u.ativo} /></td>
                <td className="px-4 py-3.5 text-xs text-slate-400 hidden lg:table-cell">
                  {u.criadoEm ? new Date(u.criadoEm).toLocaleDateString('pt-BR') : '—'}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    {!u.ativo && (
                      <button
                        onClick={() => reenviarConvite(u)}
                        disabled={reenviando === u.id}
                        className={`p-1.5 rounded-lg transition-colors ${
                          reenviados.has(u.id)
                            ? 'text-emerald-600 bg-emerald-50'
                            : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
                        }`}
                        title="Reenviar convite"
                      >
                        {reenviando === u.id
                          ? <Loader2 size={14} className="animate-spin" />
                          : reenviados.has(u.id)
                            ? <CheckCircle size={14} />
                            : <SendHorizonal size={14} />}
                      </button>
                    )}
                    <button
                      onClick={() => abrirEditar(u)}
                      className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="Editar"
                    >
                      <Pencil size={14} />
                    </button>
                    {u.id !== user?.usuarioId && (
                      <button
                        onClick={() => setConfirmando(u)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remover"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {usuarios.length === 0 && (
              <tr>
                <td colSpan={6} className="py-16 text-center text-slate-400">
                  <Users size={36} className="mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Nenhum usuário cadastrado</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modais */}
      {modalAberto && (
        <UsuarioModal
          editando={editando}
          onClose={fecharModal}
          onSalvo={aoSalvar}
          solicitanteId={user?.usuarioId ?? ''}
        />
      )}
      {confirmando && (
        <ConfirmDelete
          usuario={confirmando}
          onConfirm={confirmarRemocao}
          onCancel={() => setConfirmando(null)}
        />
      )}
    </div>
  )
}
