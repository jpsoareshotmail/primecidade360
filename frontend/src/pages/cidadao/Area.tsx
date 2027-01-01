import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle, FilePlus2, Home, Inbox, LogOut, MessagesSquare, MessageSquareWarning, Receipt, ShieldAlert } from 'lucide-react'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { Aviso } from '../../components/ui/AtendimentoPartes'
import { useAuth } from '../../context/AuthContext'
import { useCidade } from '../../context/CidadeContext'
import { isCidadao } from '../../services/perfil'
import { TIPOS, atendimentoApi, dataBr, encerrado, mensagemDeErro, type TipoAtendimento } from '../../services/atendimento'
import Chat from '../../components/ui/Chat'
import { chatApi } from '../../services/chat'
import { cidadaoApi, reais, type ContaCidadao } from '../../services/cidadao'
import { MeusPedidos, NovoPedido } from '../Atendimento'
import { Servicos } from '../Inicio'
import FotosVistoria from '../../components/ui/FotosVistoria'
import { avisosImoveisApi, metros, type AvisoImovel } from '../../services/medicoes'

const useConta = () => useOutletContext<ContaCidadao>()
const novoPedido = (assunto: string, titulo = '') =>
  `/cidadao/pedidos/novo?tipo=PROTOCOLO&assunto=${encodeURIComponent(assunto)}&titulo=${encodeURIComponent(titulo)}`

const MENU = [
  { to: '/cidadao/inicio', nome: 'Início' },
  { to: '/cidadao/pedidos', nome: 'Meus pedidos' },
  { to: '/cidadao/chat', nome: 'Falar com a prefeitura' },
  { to: '/cidadao/impostos', nome: 'Impostos' },
  { to: '/cidadao/imoveis', nome: 'Imóveis' },
  { to: '/cidadao/dados', nome: 'Meus dados' },
]

export function AreaCidadao() {
  const { user, logout } = useAuth()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const cidadao = isCidadao(user?.perfil)
  const conta = useQuery({ queryKey: ['cidadao', user?.usuarioId], queryFn: cidadaoApi.conta, enabled: cidadao })
  const novas = useQuery({ queryKey: ['chat-novas'], queryFn: chatApi.minhasNovas, refetchInterval: 30000, enabled: cidadao })

  if (!cidadao) return <Navigate to="/cidadao" replace state={{ de: pathname + search }} />
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-300">
        <nav aria-label="Área do cidadão" className="flex overflow-x-auto flex-1 min-w-0">
          {MENU.map(m => (
            <NavLink key={m.to} to={m.to} className={({ isActive }) =>
              `px-4 py-3 font-semibold whitespace-nowrap border-b-4 ${isActive ? 'border-primary-700 text-primary-800' : 'border-transparent text-slate-600 hover:text-primary-800'}`}>{m.nome}{m.to === '/cidadao/chat' && !!novas.data && <span className="ml-2 bg-red-700 text-white text-xs font-bold rounded-full px-2 py-0.5" aria-label={`${novas.data} mensagens novas`}>{novas.data}</span>}</NavLink>
          ))}
        </nav>
        <button className="flex items-center gap-2 px-2 py-3 font-semibold text-slate-700 hover:underline" onClick={() => { navigate('/'); logout() }}><LogOut size={18} /> Sair</button>
      </div>
      {conta.isLoading && <LoadingSpinner size="sm" />}
      {conta.isError && <Aviso>Não foi possível abrir a sua conta agora. Tente novamente em instantes.</Aviso>}
      {conta.data && <Outlet context={conta.data} />}
    </div>
  )
}

/** O que falta para liberar impostos e imóveis. */
function ConfirmarIdentidade() {
  const c = useCidade()
  return (
    <div className="border border-amber-300 bg-amber-50 rounded-xl p-5 flex gap-4">
      <ShieldAlert size={28} className="text-amber-800 flex-shrink-0" />
      <div className="space-y-2 text-slate-800 min-w-0">
        <h2 className="font-bold">Confirme a sua identidade para ver impostos e imóveis</h2>
        <p className="text-sm">Isso protege os seus dados. Vá à prefeitura com um documento com foto{c.endereco && <> ({c.endereco})</>} ou envie uma foto do documento por aqui.</p>
        <Link className="btn-primary inline-block" to={novoPedido('Outros', 'Confirmação de identidade da minha conta')}>Enviar documento</Link>
      </div>
    </div>
  )
}

export function InicioCidadao() {
  const conta = useConta()
  const { user } = useAuth()
  const pedidos = useQuery({ queryKey: ['atendimentos', 'meus', user?.usuarioId], queryFn: atendimentoApi.meus })
  const abertos = pedidos.data?.filter(p => !encerrado(p.status)).length
  const cartoes = [
    { to: '/cidadao/pedidos/novo', icone: FilePlus2, nome: 'Fazer um pedido', texto: 'Serviços e documentos' },
    { to: '/cidadao/pedidos/novo?tipo=OUVIDORIA', icone: MessageSquareWarning, nome: 'Reclamar ou denunciar', texto: 'Ouvidoria, com protocolo' },
    { to: '/cidadao/chat', icone: MessagesSquare, nome: 'Falar com a prefeitura', texto: 'Converse com um servidor' },
    { to: '/cidadao/pedidos', icone: Inbox, nome: 'Meus pedidos', texto: abertos === undefined ? 'Acompanhe as respostas' : abertos === 0 ? 'Nenhum em aberto' : abertos === 1 ? '1 em aberto' : `${abertos} em aberto` },
    { to: '/cidadao/impostos', icone: Receipt, nome: 'Impostos', texto: 'IPTU em aberto e pago' },
    { to: '/cidadao/imoveis', icone: Home, nome: 'Imóveis', texto: 'Inscrição e valor venal' },
  ]
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-primary-900 break-words">Olá, {conta.nome.split(' ')[0]}</h2>
      {!conta.verificado && <ConfirmarIdentidade />}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cartoes.map(x => (
          <Link key={x.nome} to={x.to} className="bg-white border border-slate-200 rounded-lg p-5 hover:border-primary-600 hover:bg-primary-50">
            <x.icone size={28} strokeWidth={1.6} className="text-primary-700" />
            <span className="block font-semibold text-primary-900 mt-3">{x.nome}</span>
            <span className="block text-sm text-slate-600">{x.texto}</span>
          </Link>
        ))}
      </div>
      {/* A seção já tem as margens da página inicial */}
      <div className="-mx-4 sm:-mx-6 lg:-mx-8"><Servicos /></div>
    </div>
  )
}

export function PedidosCidadao() {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-primary-900">Meus pedidos</h2>
        <Link to="/cidadao/pedidos/novo" className="btn-primary">Fazer um pedido</Link>
      </div>
      <div className="card"><MeusPedidos /></div>
      <p className="text-sm text-slate-600">Fez um pedido sem entrar na conta? <Link className="underline text-primary-700" to="/atendimento?aba=acompanhar">Consulte pelo protocolo</Link>.</p>
    </div>
  )
}

export function ChatCidadao() {
  const { user } = useAuth()
  const c = useCidade()
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div>
        <h2 className="text-xl font-bold text-primary-900">Falar com a prefeitura</h2>
        <p className="text-slate-700">Um servidor responde no horário de atendimento{c.horario && ` (${c.horario})`}. Avisamos por e-mail quando chegar a resposta.</p>
      </div>
      <Chat chave={['cidadao', user!.usuarioId, 'chat']} buscar={chatApi.minha} enviar={chatApi.perguntar} daPrefeitura={false} vazio="Escreva a sua mensagem para começar." />
      <p className="text-sm text-slate-600">
        Precisa de protocolo e prazo de resposta? <Link className="underline text-primary-700" to="/cidadao/pedidos/novo">Faça um pedido ou reclamação</Link>. Em emergências, ligue 190, 192 ou 193.
      </p>
    </div>
  )
}

export function NovoPedidoCidadao() {
  const conta = useConta()
  const [params] = useSearchParams()
  const pedido = params.get('tipo') ?? ''
  const tipo = pedido in TIPOS ? (pedido as TipoAtendimento) : 'PROTOCOLO'
  return (
    <div className="card max-w-3xl mx-auto">
      <NovoPedido key={params.toString()} tipoInicial={tipo} assuntoInicial={TIPOS[tipo].assuntos.find(a => a === params.get('assunto')) ?? ''}
        inicio={{ titulo: params.get('titulo') ?? '', nome: conta.nome, email: conta.email, documento: conta.cpf, telefone: conta.telefone ?? '' }} />
    </div>
  )
}

/** Impostos e imóveis: só com a identidade confirmada. */
function DadosDoRegistro<T>({ chave, buscar, vazio, children }: { chave: string; buscar: () => Promise<T[]>; vazio: string; children: (lista: T[]) => ReactNode }) {
  const conta = useConta()
  const { user } = useAuth()
  const { data, isLoading, isError } = useQuery({ queryKey: ['cidadao', user?.usuarioId, chave], queryFn: buscar, enabled: conta.verificado })
  if (!conta.verificado) return <ConfirmarIdentidade />
  if (isLoading) return <LoadingSpinner size="sm" />
  if (isError || !data) return <Aviso>Não foi possível carregar agora. Tente novamente em instantes.</Aviso>
  if (!data.length) return (
    <p className="card text-slate-700">{conta.temCadastro ? vazio : 'Não há cadastro municipal com o seu CPF.'}{' '}
      Se algo estiver errado, <Link className="underline text-primary-700" to={novoPedido('Cadastro imobiliário')}>avise a prefeitura</Link>.</p>
  )
  return <>{children(data)}</>
}

export function ImpostosCidadao() {
  return (
    <DadosDoRegistro chave="impostos" buscar={cidadaoApi.impostos} vazio="Nenhum imposto em seu nome.">
      {lista => {
        const hoje = new Date().toLocaleDateString('sv-SE')
        const abertos = lista.filter(i => i.status !== 'PAGO' && i.status !== 'CANCELADO')
        const linhas = [...abertos, ...lista.filter(i => !abertos.includes(i))]
        return (
          <div className="space-y-4">
            <div className="card flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-primary-900">Impostos</h2>
              <p className="text-slate-700">Em aberto, sem juros e multa: <strong className="text-lg">{reais(abertos.reduce((s, i) => s + i.valor, 0))}</strong></p>
            </div>
            <ul className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {linhas.map(i => {
                const aberto = abertos.includes(i)
                const nome = i.descricao || i.tipo
                return (
                  <li key={i.id} className="p-4 flex flex-wrap items-center gap-x-6 gap-y-2">
                    <div className="flex-1 min-w-[12rem]">
                      <p className="font-semibold text-primary-900 break-words">{nome}</p>
                      <p className="text-sm text-slate-600">
                        {aberto ? i.vencimento && `${i.vencimento < hoje ? 'Venceu' : 'Vence'} em ${dataBr(i.vencimento)}` : i.dataPagamento ? `Pago em ${dataBr(i.dataPagamento)}` : i.status === 'PAGO' ? 'Pago' : 'Cancelado'}
                      </p>
                    </div>
                    <p className="font-bold text-slate-900">{reais(aberto ? i.valor : i.valorPago ?? i.valor)}</p>
                    {aberto && <Link className="btn-secondary" to={novoPedido('Tributos e taxas', `Guia de pagamento: ${nome}`)}>Pedir guia</Link>}
                  </li>
                )
              })}
            </ul>
          </div>
        )
      }}
    </DadosDoRegistro>
  )
}

function textoDoAviso(a: AvisoImovel): string {
  if (a.situacao === 'APLICADA') return 'O cadastro foi atualizado com a área da vistoria.'
  if (a.situacao === 'DESCARTADA') return 'A prefeitura encerrou este aviso sem mudar o seu cadastro.'
  if (a.situacao === 'CONTESTADA') return 'A prefeitura está analisando a sua contestação. O cadastro não mudou.'
  if (a.situacao === 'VISTORIADA') return 'A prefeitura fez nova vistoria depois da sua contestação. Aguarde o novo aviso.'
  if (a.aceitaEm) return 'Você concordou com a área encontrada. A prefeitura vai atualizar o cadastro.'
  return a.podeResponder ? `Confira a diferença. Você pode contestar até ${dataBr(a.prazo!)}.` : `O prazo para contestar terminou em ${dataBr(a.prazo!)}.`
}

/** Diferença de área encontrada pela prefeitura em um imóvel da pessoa. */
function AvisoDoImovel({ a }: { a: AvisoImovel }) {
  const consultas = useQueryClient()
  const [contestando, setContestando] = useState(false)
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const responder = async (acao: () => Promise<unknown>) => {
    setErro('')
    setEnviando(true)
    try {
      await acao()
    } catch (e) {
      setErro(mensagemDeErro(e, 'A resposta não foi enviada. Tente novamente.'))
    }
    setEnviando(false)
    consultas.invalidateQueries({ queryKey: ['avisos-imoveis'] })
  }
  return (
    <section className={`card space-y-4 ${a.podeResponder ? '!border-amber-400' : ''}`}>
      <div>
        <p className="text-sm text-slate-600">Inscrição {a.inscricao}</p>
        <h2 className="text-lg font-bold text-primary-900">Diferença na área do imóvel</h2>
        <p>{textoDoAviso(a)}</p>
      </div>
      {a.construidaApurada != null && <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        {([['Construção no cadastro', a.construidaCadastrada], ['Construção na vistoria', a.construidaApurada], ...(a.terrenoApurado != null ? [['Terreno no cadastro', a.terrenoCadastrado], ['Terreno na vistoria', a.terrenoApurado]] : [])] as [string, number | undefined][])
          .map(([nome, valor]) => <div key={nome}><dt className="text-slate-600">{nome}</dt><dd className="font-semibold">{metros(valor)}</dd></div>)}
      </dl>}
      {a.observacao && <p className="text-sm whitespace-pre-wrap break-words"><strong>Vistoria:</strong> {a.observacao}</p>}
      <FotosVistoria base={`/cidadao/avisos-imoveis/${a.id}`} fotos={a.fotos} />
      {a.contestacao && <p className="text-sm whitespace-pre-wrap break-words"><strong>Sua contestação:</strong> {a.contestacao}</p>}
      {a.resposta && <p className="text-sm whitespace-pre-wrap break-words"><strong>Resposta da prefeitura:</strong> {a.resposta}</p>}
      {erro && <Aviso>{erro}</Aviso>}
      {a.podeResponder && !contestando && <div className="flex flex-wrap gap-2">
        <button className="btn-primary" onClick={() => setContestando(true)}>Contestar</button>
        <button className="btn-secondary" disabled={enviando} onClick={() => window.confirm('Concordar com a área encontrada? Depois disso não será possível contestar por aqui.') && responder(() => avisosImoveisApi.aceitar(a.id))}>Concordo com a área</button>
      </div>}
      {a.podeResponder && contestando && <form className="space-y-3" onSubmit={e => { e.preventDefault(); responder(() => avisosImoveisApi.contestar(a.id, texto)) }}>
        <div><label className="label" htmlFor={`contestar-${a.id}`}>O que está errado?</label>
          <textarea id={`contestar-${a.id}`} className="input !text-base" rows={4} required maxLength={2000} value={texto} onChange={e => setTexto(e.target.value)} /></div>
        <div className="flex flex-wrap gap-2"><button className="btn-primary" disabled={enviando}>Enviar contestação</button>
          <button type="button" className="btn-secondary" onClick={() => setContestando(false)}>Cancelar</button></div>
      </form>}
    </section>
  )
}

function AvisosDosImoveis() {
  const { user } = useAuth()
  const { data, isError } = useQuery({ queryKey: ['avisos-imoveis', user?.usuarioId], queryFn: avisosImoveisApi.listar })
  if (isError) return <Aviso>Não foi possível verificar se há avisos sobre os seus imóveis. Atualize a página.</Aviso>
  return <>{data?.map(a => <AvisoDoImovel key={a.id} a={a} />)}</>
}

export function ImoveisCidadao() {
  const conta = useConta()
  return (
    <div className="space-y-4">
    {conta.verificado && <AvisosDosImoveis />}
    <DadosDoRegistro chave="imoveis" buscar={cidadaoApi.imoveis} vazio="Nenhum imóvel em seu nome.">
      {lista => (
        <div className="grid gap-4 md:grid-cols-2">
          {lista.map(i => (
            <div key={i.inscricao} className="card space-y-3 min-w-0">
              <div>
                <p className="text-sm text-slate-600">Inscrição {i.inscricao}</p>
                <h2 className="font-bold text-lg text-primary-900 break-words">{i.endereco}</h2>
                <p className="text-sm text-slate-600">{[i.bairro, i.tipo].filter(Boolean).join(' · ')}</p>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {([['Área construída', i.areaConstruida != null && `${i.areaConstruida.toLocaleString('pt-BR')} m²`], ['Valor venal', i.valorVenal != null && reais(i.valorVenal)],
                  ['IPTU por ano', i.iptuAnual != null && reais(i.iptuAnual)]] as const).map(([nome, valor]) =>
                  valor && <div key={nome}><dt className="text-slate-600">{nome}</dt><dd className="font-semibold">{valor}</dd></div>)}
              </dl>
              <Link className="btn-secondary inline-block" to={novoPedido('Cadastro imobiliário', `Correção do imóvel ${i.inscricao}`)}>Pedir correção</Link>
            </div>
          ))}
        </div>
      )}
    </DadosDoRegistro>
    </div>
  )
}

export function DadosCidadao() {
  const conta = useConta()
  const { user } = useAuth()
  const consultas = useQueryClient()
  const [telefone, setTelefone] = useState(conta.telefone ?? '')
  const [erro, setErro] = useState('')
  const [salvo, setSalvo] = useState(false)

  const salvar = async (e: FormEvent) => {
    e.preventDefault()
    setErro('')
    setSalvo(false)
    try {
      consultas.setQueryData(['cidadao', user?.usuarioId], await cidadaoApi.mudarTelefone(telefone))
      setSalvo(true)
    } catch (err) {
      setErro(mensagemDeErro(err, 'O telefone não foi salvo. Tente novamente.'))
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {!conta.verificado && <ConfirmarIdentidade />}
      <div className="card space-y-5">
        <dl className="grid gap-4 sm:grid-cols-2">
          {[['Nome', conta.nome], ['CPF', conta.cpf], ['E-mail', conta.email], ['Nascimento', dataBr(conta.dataNascimento)]].map(([nome, valor]) =>
            <div key={nome} className="min-w-0"><dt className="text-sm text-slate-600">{nome}</dt><dd className="font-semibold break-words">{valor}</dd></div>)}
        </dl>
        {conta.verificado && <p className="flex items-center gap-2 text-green-800 font-semibold"><CheckCircle size={18} /> Identidade confirmada</p>}
        <form onSubmit={salvar} className="flex flex-wrap items-end gap-3 border-t border-slate-200 pt-5">
          <div className="flex-1 min-w-[12rem]"><label className="label" htmlFor="telefone">Telefone</label>
            <input id="telefone" type="tel" maxLength={30} className="input !py-2.5" value={telefone} onChange={e => { setTelefone(e.target.value); setSalvo(false) }} /></div>
          <button className="btn-primary !py-2.5">Salvar</button>
        </form>
        {salvo && <p role="status" className="text-green-800">Telefone salvo.</p>}
        {erro && <Aviso>{erro}</Aviso>}
        <p className="text-sm text-slate-600 border-t border-slate-200 pt-4">
          Nome, CPF ou e-mail errado, ou quer encerrar a conta? <Link className="underline text-primary-700" to={novoPedido('Outros', 'Alteração da minha conta no site')}>Peça à prefeitura</Link>.{' '}
          Para trocar a senha, <Link className="underline text-primary-700" to="/esqueci-senha">receba um código por e-mail</Link>.
        </p>
      </div>
    </div>
  )
}
