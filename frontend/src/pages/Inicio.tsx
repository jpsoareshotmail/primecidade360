import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Building2, ChevronRight, Clock, DollarSign, ExternalLink, FileSearch, FileText, Info, MapPin, MessageSquareWarning, Newspaper, Phone, Search } from 'lucide-react'
import SiteCabecalho from '../components/layout/SiteCabecalho'
import SiteRodape from '../components/layout/SiteRodape'
import NoticiaModal, { dataNoticia } from '../components/ui/NoticiaModal'
import { noticiaApi, obraApi } from '../services/api'
import { dataBr } from '../services/atendimento'
import { useCidade } from '../context/CidadeContext'
import { useItensPortal } from '../hooks/useItensPortal'
import type { NoticiaResponse } from '../types'
import type { ItemPortal } from '../services/portal'
import mapaConstrucoes from '../assets/mapa-construcoes.svg'

const ATALHOS = [
  { icone: FileText,             nome: 'Fazer um pedido',     to: '/atendimento?tipo=PROTOCOLO' },
  { icone: MessageSquareWarning, nome: 'Ouvidoria',           to: '/atendimento?tipo=OUVIDORIA' },
  { icone: FileSearch,           nome: 'Acesso à informação', to: '/atendimento?tipo=ESIC' },
  { icone: Search,               nome: 'Acompanhar pedido',   to: '/atendimento?aba=acompanhar' },
  { icone: DollarSign,           nome: 'Transparência',       to: '/transparencia' },
  { icone: Building2,            nome: 'Obras',               to: '/obras' },
]
type Servico = { nome: string; detalhe?: string; to?: string; href?: string }
const pedido = (nome: string, assunto: string, detalhe: string): Servico =>
  ({ nome, detalhe, to: `/atendimento?tipo=PROTOCOLO&assunto=${encodeURIComponent(assunto)}` })

/** O que o sistema já atende. Os demais serviços o administrador cadastra em "Site da cidade". */
export const SERVICOS: Record<'Cidadão' | 'Empresas', Servico[]> = {
  'Cidadão': [
    pedido('IPTU e taxas', 'Tributos e taxas', 'Dúvidas, revisão e segunda via'),
    pedido('Certidões', 'Certidão', 'Peça certidões municipais'),
    pedido('Iluminação pública', 'Iluminação pública', 'Lâmpada apagada ou acesa de dia'),
    pedido('Limpeza e poda', 'Limpeza e poda', 'Coleta, entulho e poda de árvores'),
    pedido('Buracos e pavimentação', 'Pavimentação', 'Conserto de ruas e calçadas'),
    pedido('Água e esgoto', 'Água e esgoto', 'Vazamentos e ligações'),
    pedido('Trânsito', 'Trânsito', 'Sinalização, vagas e lombadas'),
    pedido('Cadastro do imóvel', 'Cadastro imobiliário', 'Atualize os dados do imóvel'),
  ],
  'Empresas': [
    pedido('Alvará de funcionamento', 'Alvará', 'Pedido e renovação'),
    pedido('Certidão de débitos', 'Certidão', 'Situação da empresa com o município'),
    pedido('ISS e taxas', 'Tributos e taxas', 'Dúvidas, revisão e segunda via'),
    { nome: 'Contratos da prefeitura', detalhe: 'Fornecedores, valores e prazos', to: '/transparencia' },
  ],
}
export const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const LARGURA = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
const TITULO = 'text-2xl font-bold text-primary-900'

/** "(11) 4604-3025 / 4419-2552" vira dois números para discar, o segundo com o mesmo DDD. */
function separarNumeros(telefone: string) {
  const ddd = telefone.match(/^\((\d{2})\)/)?.[1] ?? ''
  return telefone.split('/').map(p => p.trim()).filter(Boolean).map(p => {
    const texto = ddd && !p.startsWith('(') ? `(${ddd}) ${p}` : p
    return { texto, discar: texto.replace(/[^\d+]/g, '') }
  })
}

function CampoBusca({ nome, valor, onMudar }: { nome: string; valor: string; onMudar: (v: string) => void }) {
  return (
    <div className="relative w-full sm:w-80">
      <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
      <input type="search" className="input !pl-10 !py-2.5" placeholder={nome} aria-label={nome} value={valor} onChange={e => onMudar(e.target.value)} />
    </div>
  )
}

/** Usada também na área do cidadão. */
export function Servicos() {
  const { servicos } = useItensPortal()
  const [publico, setPublico] = useState<'Cidadão' | 'Empresas'>('Cidadão')
  const [busca, setBusca] = useState('')
  const de = (p: 'Cidadão' | 'Empresas'): Servico[] => [
    ...SERVICOS[p],
    ...servicos.filter(s => (s.grupo === 'Empresas') === (p === 'Empresas')).map(s => ({ nome: s.titulo, detalhe: s.descricao, href: s.link })),
  ]
  const termo = semAcento(busca.trim())
  // A busca olha os dois públicos
  const lista = termo ? [...de('Cidadão'), ...de('Empresas')].filter(s => semAcento(`${s.nome} ${s.detalhe ?? ''}`).includes(termo)) : de(publico)
  const { visiveis, botao } = useVerTodos(lista, 12)
  const estilo = 'flex items-center gap-3 border border-slate-200 bg-white rounded-lg p-4 hover:border-primary-600 hover:bg-primary-50 min-w-0'

  return (
    <section id="servicos" className="py-12 scroll-mt-28">
      <div className={LARGURA}>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <h2 className={TITULO}>Serviços</h2>
          <CampoBusca nome="Buscar um serviço" valor={busca} onMudar={setBusca} />
        </div>
        {!termo && (
          <div className="flex border-b border-slate-300 mb-5">
            {(['Cidadão', 'Empresas'] as const).map(p => (
              <button key={p} aria-pressed={publico === p} onClick={() => setPublico(p)}
                className={`px-5 py-3 font-semibold border-b-4 -mb-px ${publico === p ? 'border-primary-700 text-primary-800' : 'border-transparent text-slate-600 hover:text-primary-800'}`}>{p}</button>
            ))}
          </div>
        )}
        {lista.length === 0 && <p className="text-slate-600">Nenhum serviço com esse nome. <Link className="underline text-primary-800" to="/atendimento?tipo=PROTOCOLO">Faça um pedido à prefeitura</Link>.</p>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(termo ? lista : visiveis).map((s, i) => {
            const texto = (
              <span className="flex-1 min-w-0"><span className="block font-semibold text-primary-900 break-words">{s.nome}</span>
                {s.detalhe && <span className="block text-sm text-slate-600 break-words">{s.detalhe}</span>}</span>
            )
            return s.href
              ? <a key={i} href={s.href} target="_blank" rel="noopener noreferrer" className={estilo}>{texto}<ExternalLink size={16} className="text-primary-700 flex-shrink-0" /></a>
              : <Link key={i} to={s.to!} className={estilo}>{texto}<ChevronRight size={18} className="text-primary-700 flex-shrink-0" /></Link>
          })}
        </div>
        {!termo && botao}
      </div>
    </section>
  )
}

function CartaoNoticia({ n, destaque, onAbrir }: { n: NoticiaResponse; destaque?: boolean; onAbrir: () => void }) {
  return (
    <button onClick={onAbrir} className={`group flex flex-col text-left bg-white border border-slate-200 rounded-lg overflow-hidden hover:border-primary-600 min-w-0 ${destaque ? 'md:col-span-2 lg:row-span-2' : ''}`}>
      {n.imagemUrl
        ? <img src={n.imagemUrl} alt="" loading="lazy" className={`w-full object-cover ${destaque ? 'h-56 lg:h-0 lg:flex-1 lg:min-h-[18rem]' : 'h-40'}`} />
        : <span className={`w-full flex items-center justify-center bg-primary-50 ${destaque ? 'h-56 lg:flex-1' : 'h-40'}`}><Newspaper size={36} className="text-primary-300" /></span>}
      <span className="block p-5 w-full">
        <span className="block text-xs text-slate-600">{n.categoria} · {dataNoticia(n)}</span>
        <span className={`block font-semibold text-primary-900 mt-1 group-hover:underline break-words ${destaque ? 'text-xl' : ''}`}>{n.titulo}</span>
        {n.resumo && <span className="text-sm text-slate-600 mt-2 line-clamp-2 break-words">{n.resumo}</span>}
      </span>
    </button>
  )
}

/** Mostra os primeiros itens e abre o restante no mesmo lugar. */
function useVerTodos<T>(lista: T[], inicio: number) {
  const [todos, setTodos] = useState(false)
  return {
    visiveis: todos ? lista : lista.slice(0, inicio),
    botao: lista.length > inicio && !todos && <button className="btn-secondary mt-5" onClick={() => setTodos(true)}>Ver todos ({lista.length})</button>,
  }
}

function AgendaEPublicacoes() {
  const { eventos, publicacoes } = useItensPortal()
  const agenda = useVerTodos(eventos, 4)
  const [tipo, setTipo] = useState('')
  const tipos = [...new Set(publicacoes.map(p => p.grupo).filter(Boolean))] as string[]
  const oficiais = useVerTodos(publicacoes.filter(p => !tipo || p.grupo === tipo), 5)
  if (!eventos.length && !publicacoes.length) return null
  return (
    <section className="py-12">
      <div className={`${LARGURA} grid gap-10 ${eventos.length && publicacoes.length ? 'lg:grid-cols-2' : ''}`}>
        {eventos.length > 0 && (
          <div id="agenda" className="scroll-mt-28 min-w-0">
            <h2 className={`${TITULO} mb-5`}>Agenda</h2>
            <ul className="space-y-3">
              {agenda.visiveis.map(e => {
                const dia = new Date(`${e.data}T12:00:00`)
                return (
                  <li key={e.id} className="flex gap-4 border border-slate-200 rounded-lg p-4">
                    <span className="flex-shrink-0 w-14 text-center bg-primary-800 text-white rounded py-2 self-start">
                      <span className="block text-2xl font-bold leading-none">{dia.getDate()}</span>
                      <span className="block text-xs mt-1">{dia.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-primary-900 break-words">{e.link ? <a href={e.link} target="_blank" rel="noopener noreferrer" className="hover:underline">{e.titulo}</a> : e.titulo}</p>
                      {e.descricao && <p className="text-sm text-slate-600 break-words">{e.descricao}</p>}
                      <p className="text-sm text-slate-600 mt-1 break-words">{[e.horario, e.local].filter(Boolean).join(' · ')}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
            {agenda.botao}
          </div>
        )}
        {publicacoes.length > 0 && (
          <div id="publicacoes" className="scroll-mt-28 min-w-0">
            <h2 className={`${TITULO} mb-5`}>Publicações oficiais</h2>
            {tipos.length > 1 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {['', ...tipos].map(x => (
                  <button key={x} aria-pressed={tipo === x} onClick={() => setTipo(x)}
                    className={`px-3 py-1.5 text-sm font-semibold rounded border ${tipo === x ? 'bg-primary-800 border-primary-800 text-white' : 'border-slate-300 text-slate-700 hover:border-primary-600'}`}>{x || 'Todas'}</button>
                ))}
              </div>
            )}
            <ul className="border border-slate-200 rounded-lg divide-y divide-slate-200">
              {oficiais.visiveis.map(p => (
                <li key={p.id} className="p-4 flex gap-4 items-center">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-600">{[p.grupo, dataBr(p.data!)].filter(Boolean).join(' · ')}</p>
                    <p className="font-semibold text-primary-900 break-words">{p.titulo}</p>
                    {p.descricao && <p className="text-sm text-slate-600 break-words">{p.descricao}</p>}
                  </div>
                  {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${p.titulo}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline"><ExternalLink size={16} /> Abrir</a>}
                </li>
              ))}
            </ul>
            {oficiais.botao}
          </div>
        )}
      </div>
    </section>
  )
}

function Obras() {
  const { municipioId } = useCidade()
  const { data = [] } = useQuery({ queryKey: ['obras', municipioId, 'inicio'], queryFn: () => obraApi.getAll(municipioId, 'EM_EXECUCAO') })
  if (!data.length) return null
  return (
    <section id="obras" className="py-12 bg-primary-900 text-white scroll-mt-28">
      <div className={LARGURA}>
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-2xl font-bold">Obras em andamento</h2>
          <Link to="/obras" className="font-semibold underline">Ver todas</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[...data].sort((a, b) => b.percentualExecucao - a.percentualExecucao).slice(0, 3).map(o => (
            <div key={o.id} className="bg-primary-800 rounded-lg p-5 min-w-0">
              <p className="text-xs text-primary-100">{[o.categoria, o.bairroNome].filter(Boolean).join(' · ')}</p>
              <p className="font-semibold text-lg mt-1 break-words">{o.titulo}</p>
              <div className="mt-4 h-2 bg-primary-950 rounded" role="progressbar" aria-label={`Andamento de ${o.titulo}`} aria-valuenow={Number(o.percentualExecucao)} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-2 bg-ouro rounded" style={{ width: `${o.percentualExecucao}%` }} />
              </div>
              <p className="text-sm mt-2 text-primary-100">{Number(o.percentualExecucao)}% concluída{o.dataPrevistaFim >= new Date().toLocaleDateString('sv-SE') && ` · entrega prevista em ${dataBr(o.dataPrevistaFim)}`}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const ETAPAS_DO_MAPA = [
  ['O satélite mostra', 'A imagem revela o contorno das construções e a área do telhado.'],
  ['A equipe confere', 'Quando a área é diferente do cadastro, um servidor vai ao local medir.'],
  ['Você é avisado', 'O dono com conta no site vê as medidas e as fotos na área do cidadão.'],
  ['Você pode contestar', 'O cadastro só muda depois do prazo de resposta do dono.'],
]

function Mapeamento() {
  const { mapeamento } = useCidade()
  if (!mapeamento) return null
  return (
    <section id="mapeamento" className="py-12 bg-bg-page border-y border-slate-200 scroll-mt-28">
      <div className={`${LARGURA} grid gap-8 lg:gap-12 items-center lg:grid-cols-2`}>
        <div className="min-w-0">
          <h2 className={`${TITULO} mb-4`}>A cidade mapeada por satélite</h2>
          <p className="text-slate-700 leading-relaxed">A prefeitura compara as construções vistas do alto com o cadastro de imóveis. Assim o IPTU acompanha a área real de cada terreno e construção.</p>
          <ol className="mt-6 grid gap-5 sm:grid-cols-2">
            {ETAPAS_DO_MAPA.map(([nome, texto], i) => (
              <li key={nome} className="flex gap-3">
                <span aria-hidden="true" className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-800 text-white font-bold flex items-center justify-center">{i + 1}</span>
                <div className="min-w-0"><h3 className="font-semibold text-primary-900">{nome}</h3><p className="text-sm text-slate-700">{texto}</p></div>
              </li>
            ))}
          </ol>
          <Link to="/cidadao/imoveis" className="btn-primary inline-block mt-7">Ver meus imóveis</Link>
        </div>
        <figure>
          <img src={mapaConstrucoes} alt="Contorno das construções de um bairro, visto do alto" loading="lazy" className="w-full aspect-[4/3] object-cover rounded-lg" />
          <figcaption className="text-xs text-slate-600 mt-2">Contornos: <a className="underline" href="https://sites.research.google/gr/open-buildings/" target="_blank" rel="noopener noreferrer">Google Open Buildings</a> (CC BY 4.0)</figcaption>
        </figure>
      </div>
    </section>
  )
}

export function Telefone({ t }: { t: ItemPortal }) {
  return (
    <>
      {t.grupo && <p className="text-xs text-slate-600">{t.grupo}</p>}
      <p className="font-semibold text-primary-900 break-words">{t.titulo}</p>
      <p className="mt-1 flex gap-2 text-lg font-bold text-primary-700"><Phone size={17} className="mt-1.5 flex-shrink-0" />
        <span>{separarNumeros(t.telefone!).map(n => <a key={n.texto} href={`tel:${n.discar}`} className="block hover:underline">{n.texto}</a>)}</span></p>
      {t.local && <p className="text-sm text-slate-600 mt-1 flex gap-2"><MapPin size={15} className="mt-0.5 flex-shrink-0" /> <span className="min-w-0 break-words">{t.local}</span></p>}
      {t.horario && <p className="text-sm text-slate-600 mt-1 flex gap-2"><Clock size={15} className="mt-0.5 flex-shrink-0" /> <span className="min-w-0 break-words">{t.horario}</span></p>}
    </>
  )
}

function Vagas() {
  const { vagas } = useItensPortal()
  const { visiveis, botao } = useVerTodos(vagas, 4)
  if (!vagas.length) return null
  return (
    <section id="vagas" className="py-12 border-t border-slate-200 scroll-mt-28">
      <div className={LARGURA}>
        <h2 className={`${TITULO} mb-5`}>Vagas de emprego</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {visiveis.map(v => (
            <div key={v.id} className="border border-slate-200 border-l-4 border-l-primary-700 rounded-lg p-4 min-w-0">
              <p className="font-semibold text-primary-900 break-words">{v.titulo}</p>
              <p className="text-sm text-slate-600 break-words">{[v.grupo, v.local].filter(Boolean).join(' · ')}</p>
              {v.descricao && <p className="text-sm text-slate-700 mt-2 break-words">{v.descricao}</p>}
              {v.data && <p className="text-sm text-slate-600 mt-2">Até {dataBr(v.data)}</p>}
              {v.link && <a href={v.link} target="_blank" rel="noopener noreferrer" aria-label={`Candidatar-se a ${v.titulo}`} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline"><ExternalLink size={16} /> Candidatar-se</a>}
            </div>
          ))}
        </div>
        {botao}
      </div>
    </section>
  )
}

function Perguntas() {
  const { perguntas } = useItensPortal()
  const { visiveis, botao } = useVerTodos(perguntas, 8)
  if (!perguntas.length) return null
  return (
    <section id="perguntas" className="py-12 border-t border-slate-200 scroll-mt-28">
      <div className={LARGURA}>
        <h2 className={`${TITULO} mb-5`}>Perguntas frequentes</h2>
        <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 max-w-4xl">
          {visiveis.map(p => (
            <details key={p.id} className="group">
              <summary className="flex items-center justify-between gap-4 p-4 cursor-pointer list-none font-semibold text-primary-900 hover:bg-primary-50">
                <span className="min-w-0 break-words">{p.titulo}</span><ChevronRight size={18} className="flex-shrink-0 transition-transform group-open:rotate-90" />
              </summary>
              <p className="px-4 pb-4 text-slate-700 whitespace-pre-line break-words">{p.descricao}</p>
            </details>
          ))}
        </div>
        {botao}
      </div>
    </section>
  )
}

function Telefones() {
  const { telefones } = useItensPortal()
  const [busca, setBusca] = useState('')
  const { visiveis, botao } = useVerTodos(telefones, 8)
  const termo = semAcento(busca.trim())
  const lista = termo ? telefones.filter(t => semAcento([t.titulo, t.grupo, t.local, t.telefone].join(' ')).includes(termo)) : visiveis
  if (!telefones.length) return null
  return (
    <section id="telefones" className="py-12 bg-bg-page border-t border-slate-200 scroll-mt-28">
      <div className={LARGURA}>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <h2 className={TITULO}>Telefones úteis</h2>
          {telefones.length > 8 && <CampoBusca nome="Buscar telefone, escola ou posto" valor={busca} onMudar={setBusca} />}
        </div>
        {lista.length === 0 && <p className="text-slate-600">Nenhum telefone com esse nome.</p>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {lista.map(t => (
            <div key={t.id} className="bg-white border border-slate-200 rounded-lg p-4 min-w-0"><Telefone t={t} /></div>
          ))}
        </div>
        {!termo && botao}
      </div>
    </section>
  )
}

/** Site público da prefeitura, com o conteúdo editado pelo administrador em "Site da cidade". */
export default function Inicio() {
  const c = useCidade()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const [busca, setBusca] = useState('')
  const { isLoading: carregandoItens } = useItensPortal()
  const noticias = useQuery({
    queryKey: ['noticias', c.municipioId], queryFn: () => noticiaApi.getAll(c.municipioId), staleTime: 0,
  })
  const [aberta, setAberta] = useState<NoticiaResponse | null>(null)

  // O conteúdo chega depois e empurra a página: volta à seção pedida no endereço
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, noticias.isLoading, carregandoItens])

  const fatos = [
    { nome: 'Prefeito(a)', valor: c.prefeito },
    { nome: 'População', valor: c.populacao && `${c.populacao.toLocaleString('pt-BR')} habitantes` },
    { nome: 'Área', valor: c.areaKm2 && `${Number(c.areaKm2).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km²` },
  ].filter(x => x.valor)
  const lista = noticias.data ?? []

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteCabecalho />

      {c.aviso && (
        <div role="status" className="bg-amber-100 border-b border-amber-300 text-amber-950">
          <p className={`${LARGURA} py-3 text-sm font-medium flex gap-2`}>
            <Info size={18} className="flex-shrink-0" /> <span className="break-words min-w-0">{c.aviso}</span>
          </p>
        </div>
      )}

      <main id="conteudo" className="flex-1">
        <section className="relative bg-primary-900 text-white overflow-hidden">
          {c.capaUrl && <>
            <img src={c.capaUrl} alt={`Foto de ${c.nome}`} className="absolute inset-0 w-full h-full object-cover" />
            {/* Escurece o lado do texto para manter a leitura sobre qualquer foto */}
            <div className="absolute inset-0 bg-primary-950/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-primary-950/90 lg:via-primary-950/70 lg:to-primary-950/10" />
          </>}
          <div className={`relative ${LARGURA} pt-16 pb-28 lg:pt-24 lg:pb-36`}>
            <div className="max-w-2xl min-w-0">
              <h1 className="text-4xl sm:text-5xl font-bold leading-tight break-words">{c.titulo || `Bem-vindo a ${c.nome}`}</h1>
              <p className="mt-4 text-lg leading-relaxed break-words">
                {c.mensagem || 'Faça pedidos à prefeitura, acompanhe as respostas e consulte as contas públicas.'}
              </p>
              <form role="search" className="mt-7 flex max-w-xl" onSubmit={e => { e.preventDefault(); navigate(`/busca?q=${encodeURIComponent(busca.trim())}`) }}>
                <input type="search" aria-label="Buscar no site" placeholder="O que você procura?" className="flex-1 min-w-0 rounded-l-lg px-4 py-3 text-slate-900" value={busca} onChange={e => setBusca(e.target.value)} />
                <button className="bg-ouro text-primary-950 font-semibold px-5 rounded-r-lg flex items-center gap-2"><Search size={18} /> Buscar</button>
              </form>
            </div>
            {c.capaUrl && c.creditoCapa && <p className="absolute right-4 sm:right-6 lg:right-8 bottom-16 lg:bottom-20 text-xs bg-primary-950/70 rounded px-2 py-1">Foto: {c.creditoCapa}</p>}
          </div>
        </section>

        <div className={`relative ${LARGURA} -mt-12`}>
          <nav aria-label="Mais usados" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 bg-white border border-slate-200 rounded-lg shadow-card overflow-hidden">
            {ATALHOS.map(a => (
              <Link key={a.nome} to={a.to} className="flex flex-col items-center gap-2 px-3 py-5 text-center text-sm font-semibold text-primary-900 hover:bg-primary-50 focus-visible:-outline-offset-2">
                <a.icone size={30} strokeWidth={1.6} className="text-primary-700" /> {a.nome}
              </Link>
            ))}
          </nav>
        </div>

        <Servicos />

        {(lista.length > 0 || noticias.isError) && (
          <section id="noticias" className="py-12 bg-bg-page border-y border-slate-200 scroll-mt-28">
            <div className={LARGURA}>
              <div className="flex items-center justify-between gap-4 mb-5">
                <h2 className={TITULO}>Notícias</h2>
                {lista.length > 5 && <Link to="/noticias" className="font-semibold text-primary-800 underline">Ver todas</Link>}
              </div>
              {noticias.isError && <p className="text-slate-600">Não foi possível carregar as notícias agora.</p>}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {lista.slice(0, 5).map((n, i) => <CartaoNoticia key={n.id} n={n} destaque={i === 0 && lista.length > 2} onAbrir={() => setAberta(n)} />)}
              </div>
            </div>
          </section>
        )}

        <AgendaEPublicacoes />
        <Obras />
        <Mapeamento />

        {(c.sobre || c.cidadeUrl || fatos.length > 0) && (
          <section id="cidade" className="py-12 scroll-mt-28">
            <div className={`${LARGURA} grid gap-8 lg:gap-12 items-center ${c.cidadeUrl ? 'lg:grid-cols-2' : ''}`}>
              {c.cidadeUrl && (
                <figure>
                  <img src={c.cidadeUrl} alt={`Vista de ${c.nome}`} loading="lazy" className="w-full h-64 sm:h-96 object-cover rounded-lg" />
                  {c.creditoCidade && <figcaption className="text-xs text-slate-600 mt-2">Foto: {c.creditoCidade}</figcaption>}
                </figure>
              )}
              <div className="min-w-0">
                <h2 className={`${TITULO} mb-4`}>A cidade</h2>
                {c.sobre && <p className="text-slate-700 leading-relaxed whitespace-pre-line break-words max-w-3xl">{c.sobre}</p>}
                <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                  {fatos.map(f => (
                    <div key={f.nome} className="min-w-0">
                      <dt className="text-sm text-slate-600">{f.nome}</dt><dd className="font-bold text-lg text-primary-900 break-words">{f.valor}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>
        )}
        <Vagas />
        <Telefones />
        <Perguntas />
      </main>

      <SiteRodape />
      {aberta && <NoticiaModal noticia={aberta} onClose={() => setAberta(null)} />}
    </div>
  )
}
