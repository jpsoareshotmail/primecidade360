import { useState } from 'react'
import { Search, Plus, MessageSquareWarning, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { DenunciaStatusBadge, PrioridadeBadge } from '../components/ui/StatusBadge'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { useCreateDenuncia, usePrefeituras } from '../hooks/useApi'
import { denunciaApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import type { DenunciaResponse } from '../types'

const CATEGORIAS = [
  'Pavimentação', 'Iluminação', 'Saneamento', 'Meio Ambiente', 'Saúde',
  'Educação', 'Segurança', 'Trânsito', 'Transporte', 'Obras Públicas',
  'Ruído/Poluição Sonora', 'Acessibilidade', 'Lazer', 'Outros',
]

function FormNovaDenuncia() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    titulo: '', descricao: '', categoria: '', nomeCidadao: '', emailCidadao: '',
  })
  const [success, setSuccess] = useState<DenunciaResponse | null>(null)
  const mutation = useCreateDenuncia()
  // Quem tem conta denuncia na própria cidade; visitante precisa escolher
  const visitante = !user?.municipioId
  const prefeituras = usePrefeituras(visitante)
  const [municipioId, setMunicipioId] = useState(user?.municipioId ?? '')
  const escolhida = prefeituras.data?.find(p => p.id === municipioId)
  const nomePrefeitura = visitante
    ? escolhida && `${escolhida.nome} - ${escolhida.estado}`
    : user?.municipioNome && `${user.municipioNome}${user.municipioEstado ? ` - ${user.municipioEstado}` : ''}`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSuccess(await mutation.mutateAsync({
        ...form,
        municipioId,
      }))
    } catch {
      // o erro aparece abaixo do formulário, que continua preenchido
    }
  }

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={32} className="text-green-600" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">Denúncia Registrada!</h3>
        <p className="text-slate-500 mb-3">
          Sua denúncia foi registrada{nomePrefeitura && <> para a prefeitura de <strong>{nomePrefeitura}</strong></>}.
        </p>
        <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 inline-block">
          <p className="text-sm text-slate-600">Protocolo de acompanhamento:</p>
          <p className="text-2xl font-bold text-primary-800 mt-1">{success.protocolo}</p>
        </div>
        <p className="text-xs text-slate-400 mt-3">Guarde este protocolo para acompanhar o andamento.</p>
        <button
          onClick={() => { setSuccess(null); setForm({ titulo: '', descricao: '', categoria: '', nomeCidadao: '', emailCidadao: '' }) }}
          className="btn-primary mt-4"
        >
          Nova Denúncia
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {visitante ? (
        <div>
          <label className="label" htmlFor="prefeitura">Prefeitura *</label>
          <select id="prefeitura" required className="input" value={municipioId} disabled={!prefeituras.data?.length} onChange={e => setMunicipioId(e.target.value)}>
            <option value="">{prefeituras.isLoading ? 'Carregando prefeituras...' : 'Selecione a cidade do problema'}</option>
            {prefeituras.data?.map(p => <option key={p.id} value={p.id}>{p.nome} - {p.estado}</option>)}
          </select>
          {prefeituras.isError ? (
            <p role="alert" className="text-xs text-red-600 mt-1">
              Não foi possível carregar as prefeituras.{' '}
              <button type="button" onClick={() => prefeituras.refetch()} className="font-semibold underline">Tentar novamente</button>
            </p>
          ) : (
            <p className="text-xs text-slate-400 mt-1">Só aparecem as prefeituras que usam o Cidade360.</p>
          )}
        </div>
      ) : nomePrefeitura && (
        <p className="text-sm text-slate-600">Prefeitura: <strong>{nomePrefeitura}</strong></p>
      )}
      <div>
        <label className="label">Título *</label>
        <input required className="input" placeholder="Resumo do problema" value={form.titulo} onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))} />
      </div>
      <div>
        <label className="label">Descrição *</label>
        <textarea required className="input min-h-24 resize-none" placeholder="Descreva o problema com detalhes: local, horário, impacto..." value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} />
      </div>
      <div>
        <label className="label">Categoria</label>
        <select className="input" value={form.categoria} onChange={e => setForm(f => ({ ...f, categoria: e.target.value }))}>
          <option value="">Selecione uma categoria</option>
          {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Seu Nome (opcional)</label>
          <input className="input" placeholder="Nome completo" value={form.nomeCidadao} onChange={e => setForm(f => ({ ...f, nomeCidadao: e.target.value }))} />
        </div>
        <div>
          <label className="label">Seu E-mail (opcional)</label>
          <input type="email" className="input" placeholder="para receber atualizações" value={form.emailCidadao} onChange={e => setForm(f => ({ ...f, emailCidadao: e.target.value }))} />
        </div>
      </div>
      {mutation.isError && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          Sua denúncia <strong>não foi registrada</strong>. Os dados continuam preenchidos: tente enviar novamente.
        </div>
      )}

      <button type="submit" disabled={mutation.isPending || !municipioId} className="btn-primary w-full disabled:opacity-50">
        {mutation.isPending ? 'Enviando...' : 'Registrar Denúncia'}
      </button>
    </form>
  )
}

function AcompanharDenuncia() {
  const [erro, setErro] = useState(false)
  const [protocolo, setProtocolo] = useState('')
  const [denuncia, setDenuncia] = useState<DenunciaResponse | null | 'not_found'>(null)
  const [loading, setLoading] = useState(false)

  const buscar = async () => {
    if (!protocolo.trim()) return
    setLoading(true)
    setDenuncia(null)
    setErro(false)
    try {
      setDenuncia(await denunciaApi.getByProtocolo(protocolo.trim().toUpperCase()) ?? 'not_found')
    } catch {
      setErro(true)
    } finally {
      setLoading(false)
    }
  }

  const statusIcon: Record<string, React.ReactNode> = {
    ABERTA:       <AlertCircle size={14} className="text-blue-500" />,
    EM_ANALISE:   <Clock size={14} className="text-purple-500" />,
    EM_ANDAMENTO: <Clock size={14} className="text-amber-500" />,
    RESOLVIDA:    <CheckCircle size={14} className="text-green-500" />,
    ARQUIVADA:    <CheckCircle size={14} className="text-slate-400" />,
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          className="input flex-1"
          placeholder="DEN-2025-XXXXX"
          value={protocolo}
          onChange={e => setProtocolo(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && buscar()}
        />
        <button onClick={buscar} disabled={loading} className="btn-primary flex items-center gap-2">
          <Search size={16} />
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>

      {loading && <LoadingSpinner size="sm" />}

      {erro && (
        <p role="alert" className="text-center py-6 text-sm text-red-600">
          Não foi possível consultar agora. Tente novamente em instantes.
        </p>
      )}

      {denuncia === 'not_found' && (
        <div className="text-center py-6 text-slate-400">
          <MessageSquareWarning size={32} className="mx-auto mb-2 opacity-30" />
          <p>Nenhuma denúncia encontrada para o protocolo informado.</p>
        </div>
      )}

      {denuncia && denuncia !== 'not_found' && (
        <div className="card space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-slate-400 font-mono">{denuncia.protocolo}</p>
              <h3 className="font-semibold text-slate-800 mt-0.5">{denuncia.titulo}</h3>
              <p className="text-sm text-slate-500 mt-1">{denuncia.descricao}</p>
            </div>
            <DenunciaStatusBadge status={denuncia.status} />
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-slate-500">
            {denuncia.categoria && <span className="bg-slate-100 px-2 py-1 rounded">{denuncia.categoria}</span>}
            {denuncia.bairroNome && <span className="bg-slate-100 px-2 py-1 rounded">{denuncia.bairroNome}</span>}
            <PrioridadeBadge prioridade={denuncia.prioridade} />
          </div>

          {denuncia.atualizacoes && denuncia.atualizacoes.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3">Histórico</h4>
              <div className="relative pl-5 space-y-3">
                <div className="absolute left-1.5 top-0 bottom-0 w-px bg-slate-100" />
                {denuncia.atualizacoes.map(atu => (
                  <div key={atu.id} className="relative">
                    <div className="absolute -left-[15px] w-3 h-3 bg-white border-2 border-primary-400 rounded-full top-0.5" />
                    <div className="bg-slate-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        {statusIcon[atu.statusNovo]}
                        <span className="text-xs font-semibold text-slate-700">{atu.statusNovo.replace('_', ' ')}</span>
                        <span className="text-xs text-slate-400 ml-auto">
                          {new Date(atu.criadoEm).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      {atu.comentario && <p className="text-xs text-slate-600">{atu.comentario}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function Denuncias() {
  const [tab, setTab] = useState<'nova' | 'acompanhar'>('nova')

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl p-5 text-white">
        <h1 className="text-lg font-bold">Denúncias dos Cidadãos</h1>
        <p className="text-amber-100 text-sm mt-0.5">
          Registre problemas urbanos ou acompanhe denúncias já registradas.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
        <button
          onClick={() => setTab('nova')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            tab === 'nova' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Plus size={16} />
          Nova Denúncia
        </button>
        <button
          onClick={() => setTab('acompanhar')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            tab === 'acompanhar' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Search size={16} />
          Acompanhar Denúncia
        </button>
      </div>

      {/* Content */}
      <div className="card">
        {tab === 'nova' ? <FormNovaDenuncia /> : <AcompanharDenuncia />}
      </div>
    </div>
  )
}
