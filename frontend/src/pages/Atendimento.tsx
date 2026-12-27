import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle, FileText, Info, Inbox, MessageSquareWarning, Plus, Search } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { Aviso, CampoAnexos, Historico, Prazo, StatusAtendimentoBadge } from '../components/ui/AtendimentoPartes'
import { usePrefeituras } from '../hooks/useApi'
import { useAuth } from '../context/AuthContext'
import { isCidadao } from '../services/perfil'
import { TIPOS, atendimentoApi, dataBr, mensagemDeErro } from '../services/atendimento'
import type { Atendimento as Pedido, TipoAtendimento } from '../services/atendimento'

const ICONES = { PROTOCOLO: FileText, OUVIDORIA: MessageSquareWarning, ESIC: Info }
const VAZIO = { assunto: '', titulo: '', descricao: '', anonimo: false, nome: '', documento: '', email: '', telefone: '' }

function NovoPedido({ tipoInicial }: { tipoInicial: TipoAtendimento }) {
  const { user } = useAuth()
  // Quem tem conta usa a própria cidade; visitante precisa escolher
  const visitante = !user?.municipioId
  const prefeituras = usePrefeituras(visitante)
  const [municipioId, setMunicipioId] = useState(user?.municipioId ?? '')
  const [tipo, setTipo] = useState(tipoInicial)
  const inicial = { ...VAZIO, ...(user && isCidadao(user.perfil) ? { nome: user.nome, email: user.email } : {}) }
  const [form, setForm] = useState(inicial)
  const [anexos, setAnexos] = useState<File[]>([])
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [criado, setCriado] = useState<Pedido | null>(null)

  const campo = (nome: keyof typeof VAZIO) => ({
    id: nome,
    value: form[nome] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [nome]: e.target.value })),
  })

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      setCriado(await atendimentoApi.abrir({ ...form, municipioId, tipo }, anexos))
    } catch (err) {
      setErro(mensagemDeErro(err, 'Tente enviar novamente em instantes.'))
    } finally {
      setEnviando(false)
    }
  }

  if (criado) {
    return (
      <div className="text-center py-6">
        <CheckCircle size={48} className="text-green-600 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-800">Pedido registrado</h2>
        <p className="text-sm text-slate-600 mt-1">
          Prefeitura de <strong>{criado.municipioNome}</strong>. Resposta prevista até <strong>{dataBr(criado.prazo)}</strong>.
        </p>
        <div className="grid sm:grid-cols-2 gap-3 max-w-md mx-auto mt-4">
          <div className="bg-primary-50 border border-primary-100 rounded-xl p-4">
            <p className="text-xs text-slate-600">Protocolo</p>
            <p className="text-lg font-bold text-primary-800" data-protocolo>{criado.protocolo}</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-xs text-slate-600">Código de acesso</p>
            <p className="text-lg font-bold text-amber-900 font-mono" data-codigo>{criado.chave}</p>
          </div>
        </div>
        <p className="text-sm text-slate-600 mt-4 max-w-md mx-auto">
          <strong>Anote os dois.</strong> O código aparece só agora e é necessário para ler as respostas e enviar mensagens.
        </p>
        <button className="btn-primary mt-4" onClick={() => { setCriado(null); setForm(inicial); setAnexos([]) }}>Fazer outro pedido</button>
      </div>
    )
  }

  const exigeNome = tipo !== 'OUVIDORIA'
  return (
    <form onSubmit={enviar} className="space-y-4">
      <fieldset className="grid sm:grid-cols-3 gap-2">
        <legend className="label">O que você precisa? *</legend>
        {(Object.keys(TIPOS) as TipoAtendimento[]).map(t => {
          const Icone = ICONES[t]
          return (
            <label key={t} className={`border rounded-xl p-3 cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-primary-500 ${
              tipo === t ? 'border-primary-600 bg-primary-50' : 'border-slate-200 hover:border-slate-300'}`}>
              <input type="radio" name="tipo" value={t} checked={tipo === t} className="sr-only"
                onChange={() => { setTipo(t); setForm(f => ({ ...f, assunto: '', anonimo: false })) }} />
              <Icone size={18} className="text-primary-700 mb-1" />
              <span className="block text-sm font-semibold text-slate-800">{TIPOS[t].nome}</span>
              <span className="block text-xs text-slate-600 mt-0.5">{TIPOS[t].resumo}</span>
            </label>
          )
        })}
      </fieldset>
      <p className="text-xs text-slate-600">{TIPOS[tipo].prazo}</p>

      {visitante ? (
        <div>
          <label className="label" htmlFor="prefeitura">Prefeitura *</label>
          <select id="prefeitura" required className="input" value={municipioId} disabled={!prefeituras.data?.length} onChange={e => setMunicipioId(e.target.value)}>
            <option value="">{prefeituras.isLoading ? 'Carregando prefeituras...' : 'Selecione a cidade'}</option>
            {prefeituras.data?.map(p => <option key={p.id} value={p.id}>{p.nome} - {p.estado}</option>)}
          </select>
          {prefeituras.isError ? (
            <p role="alert" className="text-xs text-red-600 mt-1">
              Não foi possível carregar as prefeituras.{' '}
              <button type="button" onClick={() => prefeituras.refetch()} className="font-semibold underline">Tentar novamente</button>
            </p>
          ) : (
            <p className="text-xs text-slate-500 mt-1">Só aparecem as prefeituras que usam o Cidade360.</p>
          )}
        </div>
      ) : user?.municipioNome && (
        <p className="text-sm text-slate-600">Prefeitura: <strong>{user.municipioNome}{user.municipioEstado && ` - ${user.municipioEstado}`}</strong></p>
      )}

      <div>
        <label className="label" htmlFor="assunto">Assunto *</label>
        <select required className="input" {...campo('assunto')}>
          <option value="">Selecione</option>
          {TIPOS[tipo].assuntos.map(a => <option key={a}>{a}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="titulo">Título *</label>
        <input required maxLength={300} className="input" placeholder="Resuma em uma frase" {...campo('titulo')} />
      </div>
      <div>
        <label className="label" htmlFor="descricao">Descrição *</label>
        <textarea required maxLength={10000} className="input min-h-28" placeholder="Conte os detalhes: o quê, onde e quando" {...campo('descricao')} />
      </div>
      <CampoAnexos arquivos={anexos} onChange={setAnexos} onErro={setErro} />

      {tipo === 'OUVIDORIA' && (
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input type="checkbox" className="mt-0.5" checked={form.anonimo} onChange={e => setForm(f => ({ ...f, anonimo: e.target.checked }))} />
          <span>Enviar de forma anônima <span className="block text-xs text-slate-500">Seu nome, contato e conta não são registrados no pedido.</span></span>
        </label>
      )}
      {!form.anonimo && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="nome">Nome {exigeNome ? '*' : '(opcional)'}</label>
            <input required={exigeNome} maxLength={150} className="input" {...campo('nome')} />
          </div>
          <div>
            <label className="label" htmlFor="documento">CPF ou CNPJ {tipo === 'ESIC' ? '*' : '(opcional)'}</label>
            <input required={tipo === 'ESIC'} maxLength={20} className="input" {...campo('documento')} />
          </div>
          <div>
            <label className="label" htmlFor="email">E-mail {exigeNome ? '' : '(opcional)'}</label>
            <input type="email" maxLength={200} className="input" {...campo('email')} />
            <p className="text-xs text-slate-500 mt-1">Avisaremos por e-mail quando houver novidades no pedido.</p>
          </div>
          <div>
            <label className="label" htmlFor="telefone">Telefone {exigeNome ? '' : '(opcional)'}</label>
            <input type="tel" maxLength={30} className="input" {...campo('telefone')} />
          </div>
          {exigeNome && <p className="text-xs text-slate-500 sm:col-span-2">Informe pelo menos um contato: e-mail ou telefone.</p>}
        </div>
      )}

      {erro && <Aviso><strong>O pedido não foi registrado.</strong> {erro}</Aviso>}
      <button type="submit" disabled={enviando || !municipioId} className="btn-primary w-full disabled:opacity-50">
        {enviando ? 'Enviando...' : 'Enviar pedido'}
      </button>
    </form>
  )
}

function Detalhe({ pedido, codigo, onMudar }: { pedido: Pedido; codigo?: string; onMudar: (p: Pedido) => void }) {
  const [texto, setTexto] = useState('')
  const [anexos, setAnexos] = useState<File[]>([])
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      onMudar(await atendimentoApi.enviarMensagem(pedido.protocolo, codigo, texto, anexos))
      setTexto('')
      setAnexos([])
    } catch (err) {
      setErro(mensagemDeErro(err, 'A mensagem não foi enviada. Tente novamente.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="border border-slate-200 rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs text-slate-500"><span className="font-mono">{pedido.protocolo}</span> · {TIPOS[pedido.tipo].nome} · {pedido.municipioNome}</p>
          {pedido.titulo && <h3 className="font-semibold text-slate-800 mt-0.5 break-words">{pedido.titulo}</h3>}
        </div>
        <StatusAtendimentoBadge atendimento={pedido} />
      </div>
      <Prazo atendimento={pedido} />
      {pedido.restrito ? (
        <p className="text-sm text-slate-600 bg-slate-50 rounded-lg p-3">Para ler as respostas, informe também o <strong>código de acesso</strong> recebido na abertura do pedido.</p>
      ) : (
        <>
          <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">{pedido.descricao}</p>
          <Historico andamentos={pedido.andamentos ?? []} onBaixar={x => atendimentoApi.baixarComoCidadao(pedido.protocolo, codigo, x)} />
        </>
      )}
      {pedido.podeResponder && (
        <form onSubmit={enviar} className="space-y-2 border-t border-slate-100 pt-4">
          <label className="label" htmlFor="mensagem">Enviar mensagem à prefeitura</label>
          <textarea id="mensagem" required maxLength={10000} className="input min-h-20" value={texto} onChange={e => setTexto(e.target.value)} />
          <CampoAnexos arquivos={anexos} onChange={setAnexos} onErro={setErro} />
          {erro && <Aviso>{erro}</Aviso>}
          <button className="btn-primary disabled:opacity-50" disabled={enviando}>{enviando ? 'Enviando...' : 'Enviar mensagem'}</button>
        </form>
      )}
    </div>
  )
}

function Acompanhar() {
  const [protocolo, setProtocolo] = useState('')
  const [codigo, setCodigo] = useState('')
  const [pedido, setPedido] = useState<Pedido | null>(null)
  const [erro, setErro] = useState('')
  const [buscando, setBuscando] = useState(false)

  const buscar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    setPedido(null)
    setBuscando(true)
    try {
      setPedido(await atendimentoApi.consultar(protocolo.trim(), codigo.trim() || undefined))
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível consultar agora. Tente novamente em instantes.'))
    } finally {
      setBuscando(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={buscar} className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
        <div>
          <label className="label" htmlFor="protocolo">Protocolo *</label>
          <input id="protocolo" required className="input" placeholder="PRO-2026-000000" value={protocolo} onChange={e => setProtocolo(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="codigo">Código de acesso</label>
          <input id="codigo" className="input font-mono" autoComplete="off" value={codigo} onChange={e => setCodigo(e.target.value)} />
        </div>
        <button className="btn-primary flex items-center justify-center gap-2" disabled={buscando}><Search size={16} /> {buscando ? 'Buscando...' : 'Buscar'}</button>
      </form>
      {erro && <Aviso>{erro}</Aviso>}
      {pedido && <Detalhe pedido={pedido} codigo={codigo.trim() || undefined} onMudar={setPedido} />}
    </div>
  )
}

function MeusPedidos() {
  const { user } = useAuth()
  const { data, isLoading, isError } = useQuery({ queryKey: ['atendimentos', 'meus', user?.usuarioId], queryFn: atendimentoApi.meus })
  const [aberto, setAberto] = useState<Pedido | null>(null)
  const [erro, setErro] = useState('')

  if (isLoading) return <LoadingSpinner size="sm" />
  if (isError) return <Aviso>Não foi possível carregar os seus pedidos.</Aviso>
  if (aberto) return (
    <div className="space-y-3">
      <button className="text-sm text-primary-700 font-medium hover:underline" onClick={() => setAberto(null)}>Voltar para a lista</button>
      <Detalhe pedido={aberto} onMudar={setAberto} />
    </div>
  )
  if (!data?.length) return <p className="text-center text-sm text-slate-500 py-8">Você ainda não fez nenhum pedido com esta conta.</p>
  return (
    <div className="space-y-2">
      {erro && <Aviso>{erro}</Aviso>}
      {data.map(p => (
        <button key={p.protocolo} className="w-full text-left border border-slate-200 rounded-lg p-3 hover:bg-slate-50"
          onClick={() => atendimentoApi.consultar(p.protocolo).then(setAberto).catch(() => setErro('Não foi possível abrir o pedido.'))}>
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-500 font-mono">{p.protocolo}</span><StatusAtendimentoBadge atendimento={p} />
          </span>
          <span className="block font-medium text-sm text-slate-800 mt-1">{p.titulo}</span>
          <Prazo atendimento={p} />
        </button>
      ))}
    </div>
  )
}

export default function Atendimento() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const pedidoTipo = params.get('tipo') ?? ''
  const tipoInicial = pedidoTipo in TIPOS ? (pedidoTipo as TipoAtendimento) : 'PROTOCOLO'
  const [aba, setAba] = useState<'novo' | 'acompanhar' | 'meus'>('novo')
  const abas = [
    { id: 'novo' as const, nome: 'Novo pedido', icone: Plus },
    { id: 'acompanhar' as const, nome: 'Acompanhar', icone: Search },
    ...(isCidadao(user?.perfil) ? [{ id: 'meus' as const, nome: 'Meus pedidos', icone: Inbox }] : []),
  ]
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
        {abas.map(a => (
          <button key={a.id} onClick={() => setAba(a.id)} aria-pressed={aba === a.id}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              aba === a.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}>
            <a.icone size={16} className="hidden sm:block" /> {a.nome}
          </button>
        ))}
      </div>
      <div className="card">
        {aba === 'novo' && <NovoPedido tipoInicial={tipoInicial} />}
        {aba === 'acompanhar' && <Acompanhar />}
        {aba === 'meus' && <MeusPedidos />}
      </div>
    </div>
  )
}
