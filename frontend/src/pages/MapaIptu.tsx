import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Camera, Search, X } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import FotosVistoria from '../components/ui/FotosVistoria'
import { Aviso } from '../components/ui/AtendimentoPartes'
import { useAuth } from '../context/AuthContext'
import { useCidade } from '../context/CidadeContext'
import { administrador } from '../services/perfil'
import { dataBr, mensagemDeErro } from '../services/atendimento'
import { CONFIAVEL, GRUPOS, SITUACOES, areaTotal, medicoesApi, metros, type AcaoMedicao, type Construcao, type ConstrucoesNaVista, type Grupo, type Medicao, type MedicaoItem, type ResumoCidade } from '../services/medicoes'

const MapaImoveis = lazy(() => import('../components/ui/MapaImoveis'))

const ACOES: Record<AcaoMedicao, string> = {
  VINCULO: 'Vinculado ao cadastro', VISTORIA: 'Vistoria', NOTIFICACAO: 'Proprietário avisado', ACEITE: 'Proprietário concordou',
  CONTESTACAO: 'Proprietário contestou', APLICACAO: 'Cadastro atualizado', DESCARTE: 'Encerrado sem mudança',
}

function Marca({ grupo }: { grupo: Grupo }) {
  return <span className="inline-block w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: GRUPOS[grupo].cor }} />
}

function Dados({ itens }: { itens: [string, ReactNode][] }) {
  return <dl className="grid grid-cols-2 gap-3 text-sm">{itens.map(([nome, valor]) => <div key={nome} className="min-w-0"><dt className="text-slate-600">{nome}</dt><dd className="font-semibold break-words">{valor}</dd></div>)}</dl>
}

type Fazer = (acao: () => Promise<Medicao>) => Promise<void>

function FormVistoria({ m, fazer, ocupado }: { m: Medicao; fazer: Fazer; ocupado: boolean }) {
  const inicial = m.construidaApurada ?? m.areaMedida
  const [v, setV] = useState({
    areaConstruida: inicial.toFixed(2).replace('.', ','), areaTerreno: m.terrenoApurado != null ? m.terrenoApurado.toFixed(2).replace('.', ',') : '',
    pavimentos: String(m.pavimentos ?? 1), observacao: m.observacao ?? '',
  })
  const [fotos, setFotos] = useState<File[]>([])
  const campo = (nome: keyof typeof v) => ({ id: nome, value: v[nome], onChange: (e: { target: { value: string } }) => setV({ ...v, [nome]: e.target.value }) })
  const salvar = (e: FormEvent) => {
    e.preventDefault()
    fazer(() => medicoesApi.vistoriar(m.id, { ...v, fotos }))
  }
  return (
    <form onSubmit={salvar} className="space-y-4">
      <h3 className="font-bold text-slate-900">{m.construidaApurada == null ? 'Registrar vistoria' : 'Refazer vistoria'}</h3>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="areaConstruida">Área construída (m²)</label><input className="input !text-base" inputMode="decimal" required pattern="\d+([.,]\d{1,2})?" title="Somente números, como 120,50" {...campo('areaConstruida')} /></div>
        <div><label className="label" htmlFor="pavimentos">Pavimentos</label><input className="input !text-base" type="number" min={0} max={60} required {...campo('pavimentos')} /></div>
        <div className="col-span-2"><label className="label" htmlFor="areaTerreno">Área do terreno (m²), se foi medida</label><input className="input !text-base" inputMode="decimal" pattern="\d+([.,]\d{1,2})?" title="Somente números, como 250" {...campo('areaTerreno')} /></div>
      </div>
      <p className="text-sm text-slate-600">A imagem mede só o telhado: {metros(m.areaMedida)}. Some os outros pavimentos e desconte o beiral.</p>
      <div><label className="label" htmlFor="observacao">O que foi encontrado</label>
        <textarea className="input !text-base" rows={3} required maxLength={2000} {...campo('observacao')} />
        <p className="text-sm text-slate-600 mt-1">O proprietário vai ler este texto e ver as fotos.</p></div>
      <div className="space-y-2">
        <label className="btn-secondary inline-flex items-center gap-2 cursor-pointer focus-within:ring-2 focus-within:ring-primary-500"><Camera size={18} /> Tirar ou escolher fotos
          <input type="file" accept="image/*" multiple className="sr-only" onChange={e => { setFotos([...fotos, ...Array.from(e.target.files ?? [])].slice(0, 10)); e.target.value = '' }} /></label>
        {fotos.map((f, i) => <p key={i} className="flex items-center gap-2 text-sm"><span className="truncate">{f.name}</span><button type="button" aria-label={`Remover ${f.name}`} onClick={() => setFotos(fotos.filter((_, j) => j !== i))}><X size={16} /></button></p>)}
      </div>
      <button className="btn-primary w-full sm:w-auto disabled:opacity-50" disabled={ocupado}>{ocupado ? 'Salvando…' : 'Salvar vistoria'}</button>
    </form>
  )
}

function Etapas({ m, fazer, ocupado }: { m: Medicao; fazer: Fazer; ocupado: boolean }) {
  const admin = administrador(useAuth().user?.perfil)
  const [inscricao, setInscricao] = useState('')
  const [dias, setDias] = useState('30')
  const [texto, setTexto] = useState('')
  const [refazer, setRefazer] = useState(false)
  const [encerrar, setEncerrar] = useState(false)
  if (m.situacao === 'APLICADA' || m.situacao === 'DESCARTADA') {
    return m.situacao === 'APLICADA' ? <p className="text-sm text-slate-600">O valor do IPTU não muda sozinho: recalcule com a planta de valores da cidade e salve em Imóveis.</p> : null
  }
  const contestada = m.situacao === 'CONTESTADA'
  const soAdmin = <p className="text-sm text-slate-600">O próximo passo cabe a quem administra a prefeitura no sistema.</p>
  return (
    <div className="space-y-5">
      {!m.inscricao && (
        <form className="space-y-2" onSubmit={e => { e.preventDefault(); fazer(() => medicoesApi.vincular(m.id, inscricao)) }}>
          <label className="label" htmlFor="inscricao">Inscrição deste imóvel</label>
          <div className="flex gap-2"><input id="inscricao" className="input !text-base" required maxLength={30} value={inscricao} onChange={e => setInscricao(e.target.value)} />
            <button className="btn-secondary" disabled={ocupado}>Vincular</button></div>
          <p className="text-sm text-slate-600">Se ele não existe, cadastre antes em Imóveis.</p>
        </form>
      )}
      {m.situacao === 'PENDENTE' && <FormVistoria m={m} fazer={fazer} ocupado={ocupado} />}
      {m.situacao === 'VISTORIADA' && m.inscricao && (admin ? (
        <form className="space-y-2" onSubmit={e => { e.preventDefault(); fazer(() => medicoesApi.notificar(m.id, Number(dias))) }}>
          <label className="label" htmlFor="dias">Prazo para contestar, em dias</label>
          <div className="flex gap-2"><input id="dias" className="input !text-base !w-28" type="number" min={15} max={180} required value={dias} onChange={e => setDias(e.target.value)} />
            <button className="btn-primary" disabled={ocupado}>Avisar proprietário</button></div>
          <p className="text-sm text-slate-600">Use o prazo da lei municipal.</p>
        </form>
      ) : soAdmin)}
      {m.situacao === 'NOTIFICADA' && !m.podeAplicar && <p className="text-sm">O proprietário pode contestar até <strong>{dataBr(m.prazo!)}</strong>. Depois disso, ou se concordar antes, o cadastro pode ser atualizado.</p>}
      {m.podeAplicar && (admin ? (
        <form className="space-y-3" onSubmit={e => {
          e.preventDefault()
          if (window.confirm(`Mudar a área construída da inscrição ${m.inscricao} para ${metros(m.construidaApurada)}?`)) fazer(() => medicoesApi.aplicar(m.id, texto))
        }}>
          {contestada && <div><label className="label" htmlFor="resposta">Resposta à contestação</label><textarea id="resposta" className="input !text-base" rows={3} required maxLength={2000} value={texto} onChange={e => setTexto(e.target.value)} /></div>}
          <button className="btn-primary" disabled={ocupado}>{contestada ? 'Responder e atualizar cadastro' : 'Atualizar cadastro'}</button>
        </form>
      ) : soAdmin)}
      <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
        {(m.situacao === 'VISTORIADA' || contestada) && <button className="btn-secondary" onClick={() => setRefazer(!refazer)}>{refazer ? 'Cancelar nova vistoria' : 'Refazer vistoria'}</button>}
        {admin && <button className="btn-secondary" onClick={() => setEncerrar(!encerrar)}>{encerrar ? 'Cancelar encerramento' : 'Encerrar sem mudar o cadastro'}</button>}
      </div>
      {refazer && <FormVistoria m={m} fazer={fazer} ocupado={ocupado} />}
      {encerrar && (
        <form className="space-y-2" onSubmit={e => { e.preventDefault(); fazer(() => medicoesApi.descartar(m.id, texto)) }}>
          <label className="label" htmlFor="motivo">Motivo{m.notificadaEm && ', que o proprietário vai ler'}</label>
          <textarea id="motivo" className="input !text-base" rows={2} required maxLength={2000} value={texto} onChange={e => setTexto(e.target.value)} />
          <button className="btn-primary" disabled={ocupado}>Encerrar</button>
        </form>
      )}
    </div>
  )
}

function Detalhe({ id, voltar }: { id: string; voltar: () => void }) {
  const consultas = useQueryClient()
  const { data: m, isLoading, isError } = useQuery({ queryKey: ['medicoes', 'uma', id], queryFn: () => medicoesApi.ver(id) })
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const fazer: Fazer = async acao => {
    setErro('')
    setOcupado(true)
    try {
      consultas.setQueryData(['medicoes', 'uma', id], await acao())
    } catch (e) {
      setErro(mensagemDeErro(e, 'Não foi salvo. Tente novamente.'))
    }
    setOcupado(false)
    consultas.invalidateQueries({ queryKey: ['medicoes'] })
  }
  const topo = useRef<HTMLDivElement>(null)
  // No celular o detalhe fica abaixo do mapa
  useEffect(() => { if (window.innerWidth < 1024) topo.current?.scrollIntoView() }, [])
  const diferenca = m ? m.areaMedida - (m.areaCadastrada ?? 0) : 0
  return (
    <div ref={topo} className="card space-y-5 scroll-mt-2">
      <button className="flex items-center gap-2 text-sm font-semibold text-primary-800 hover:underline" onClick={voltar}><ArrowLeft size={16} /> Voltar à lista</button>
      {isLoading && <LoadingSpinner size="sm" />}
      {isError && <Aviso>Não foi possível abrir este imóvel.</Aviso>}
      {m && <>
        <div>
          <p className="flex items-center gap-2 text-sm text-slate-600"><Marca grupo={m.grupo} /> {m.grupo === 'SEM_CADASTRO' || m.grupo === 'AREA_MAIOR' ? `${GRUPOS[m.grupo].nome} · ` : ''}{SITUACOES[m.situacao]}</p>
          <h2 className="text-lg font-bold text-slate-900 break-words">{m.inscricao ? `Inscrição ${m.inscricao}` : `Construção ${m.codigo}`}</h2>
          <p className="text-sm text-slate-600 break-words">{m.inscricao ? [m.endereco, m.proprietario ?? 'Sem proprietário no cadastro'].filter(Boolean).join(' · ') : 'Não está no cadastro de imóveis'}</p>
        </div>
        <Dados itens={[
          ['Construção no cadastro', metros(m.areaCadastrada)], ['Telhado na imagem', metros(m.areaMedida)],
          ...(m.construidaApurada != null ? [['Construção na vistoria', metros(m.construidaApurada)]] as [string, ReactNode][] : m.inscricao ? [['Diferença', `${diferenca > 0 ? '+' : ''}${metros(diferenca)}`]] as [string, ReactNode][] : []),
          ['Terreno no cadastro', metros(m.terrenoCadastrado)], ...(m.terrenoApurado != null ? [['Terreno na vistoria', metros(m.terrenoApurado)]] as [string, ReactNode][] : []),
          ['Terreno no mapa', metros(m.areaLote)],
        ]} />
        {erro && <Aviso>{erro}</Aviso>}
        {m.contestacao && <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm"><p className="font-semibold">Contestação do proprietário</p><p className="whitespace-pre-wrap break-words">{m.contestacao}</p></div>}
        <Etapas key={m.situacao + !!m.inscricao} m={m} fazer={fazer} ocupado={ocupado} />
        <FotosVistoria base={`/medicoes/${m.id}`} fotos={m.fotos} />
        {m.andamentos.length > 0 && <div className="border-t border-slate-200 pt-4 space-y-3">
          <h3 className="font-bold text-slate-900">Histórico</h3>
          {m.andamentos.map((a, i) => <div key={i} className="text-sm"><p className="font-semibold">{ACOES[a.acao]}</p><p className="text-slate-600">{[new Date(a.em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }), a.autor].filter(Boolean).join(' · ')}</p>{a.texto && <p className="whitespace-pre-wrap break-words">{a.texto}</p>}</div>)}
        </div>}
        <p className="text-xs text-slate-600">Fonte: {m.fonte}</p>
      </>}
    </div>
  )
}

function Lista({ grupo, abrir }: { grupo: Grupo | ''; abrir: (m: MedicaoItem) => void }) {
  const [busca, setBusca] = useState('')
  const [pagina, setPagina] = useState(0)
  const { data, isLoading, isError } = useQuery({ queryKey: ['medicoes', 'lista', grupo, busca, pagina], queryFn: () => medicoesApi.listar(grupo, busca, pagina), placeholderData: keepPreviousData })
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input type="search" className="input !pl-10" placeholder="Inscrição, rua ou proprietário" aria-label="Buscar imóvel" value={busca} onChange={e => { setBusca(e.target.value); setPagina(0) }} />
      </div>
      {isLoading && <LoadingSpinner size="sm" />}
      {isError && <Aviso>Não foi possível carregar os imóveis.</Aviso>}
      {data?.content.length === 0 && <p className="card text-slate-600">Nenhum imóvel encontrado.</p>}
      {!!data?.content.length && <ul className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        {data.content.map(m => (
          <li key={m.id}><button className="w-full text-left px-4 py-3 hover:bg-slate-50 flex gap-3" onClick={() => abrir(m)}>
            <span className="mt-1"><Marca grupo={m.grupo} /></span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="block font-semibold text-slate-900">{m.inscricao ?? `Construção ${m.codigo}`}</span>
              <span className="block text-slate-600 break-words">{m.endereco ?? 'Não está no cadastro'}</span>
              <span className="block text-slate-600">{m.grupo === 'EM_ANDAMENTO' || m.grupo === 'CONCLUIDA' ? SITUACOES[m.situacao] : GRUPOS[m.grupo].nome}</span>
            </span>
            <span className="text-sm text-right whitespace-nowrap"><span className="block text-slate-600">{metros(m.areaCadastrada)}</span><span className="block font-semibold">{metros(m.areaMedida)}</span></span>
          </button></li>
        ))}
      </ul>}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <button className="btn-secondary disabled:opacity-50" disabled={pagina === 0} onClick={() => setPagina(p => p - 1)}>Anterior</button>
          <span className="text-sm">Página {pagina + 1} de {data.totalPages}</span>
          <button className="btn-secondary disabled:opacity-50" disabled={pagina + 1 >= data.totalPages} onClick={() => setPagina(p => p + 1)}>Próxima</button>
        </div>
      )}
      <p className="text-sm text-slate-600">À direita: área no cadastro e, abaixo, o telhado medido na imagem.</p>
    </div>
  )
}

/** O que o satélite vê na cidade toda, sem comparar com o cadastro. */
function PainelCidade({ cidade, vista, construcao }: { cidade: ResumoCidade; vista?: ConstrucoesNaVista; construcao?: Construcao }) {
  return (
    <div className="space-y-4">
      {construcao && <div className="card space-y-2">
        <h2 className="text-lg font-bold text-slate-900">Construção escolhida</h2>
        <Dados itens={[['Telhado na imagem', metros(construcao.area)], ['Certeza do contorno', `${Math.round(construcao.confianca * 100)}%`]]} />
        <p className="text-sm text-slate-600">{construcao.confianca < CONFIAVEL ? 'O contorno é incerto: pode ser uma árvore ou sombra. ' : ''}Ainda não foi comparada com o cadastro.</p>
      </div>}
      <div className="card space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Construções vistas por satélite</h2>
        <Dados itens={[
          ['Na cidade', cidade.total.toLocaleString('pt-BR')], ['Área de telhado', areaTotal(cidade.area)],
          ...(vista ? [['Nesta parte do mapa', vista.total.toLocaleString('pt-BR')], ['Área nesta parte', areaTotal(vista.area)]] as [string, ReactNode][] : []),
        ]} />
        <p className="text-sm text-slate-700">{vista?.celulas.length ? 'Quanto mais escuro o quadrado, mais construções. Toque nele ou aproxime para ver cada uma.' : 'Toque em uma construção para ver a área. O contorno tracejado é incerto.'}</p>
        <p className="text-sm text-slate-600">{cidade.confiaveis.toLocaleString('pt-BR')} contornos têm boa certeza. Para achar diferenças de IPTU, falta cruzar com os lotes e o cadastro da prefeitura.</p>
      </div>
    </div>
  )
}

export default function MapaIptu() {
  const cidade = useCidade()
  const [id, setId] = useState(() => new URLSearchParams(window.location.search).get('imovel') ?? undefined)
  const [grupo, setGrupo] = useState<Grupo | ''>('')
  const [verCidade, setVerCidade] = useState(!id)
  const [vista, setVista] = useState<ConstrucoesNaVista>()
  const [construcao, setConstrucao] = useState<Construcao>()
  const [alvo, setAlvo] = useState<MedicaoItem>()
  const medicoes = useQuery({ queryKey: ['medicoes', 'resumo'], queryFn: medicoesApi.resumo })
  const todas = useQuery({ queryKey: ['construcoes', 'resumo'], queryFn: medicoesApi.cidade })
  const resumo = medicoes.data
  const temCidade = !!todas.data?.total
  const naCidade = temCidade && (verCidade || !resumo?.limites.length)
  // Guarda o imóvel no endereço, para recarregar ou enviar o link. Navegar de verdade recriaria a tela e o mapa.
  const abrir = (novo?: string) => {
    setConstrucao(undefined)
    setId(novo)
    window.history.replaceState(window.history.state, '', window.location.pathname + (novo ? `?imovel=${novo}` : ''))
  }
  const total = Object.values(resumo?.totais ?? {}).reduce((a, b) => a + b, 0)
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mapa do IPTU</h1>
        <p className="text-slate-600">Compara a construção vista na imagem aérea com o cadastro. O cadastro só muda depois da vistoria e do prazo do proprietário.</p>
      </div>
      {cidade.demonstracao && <p className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm">Demonstração: o contorno das construções vem do Google. Nos imóveis comparados, lotes, inscrições, proprietários e diferenças são fictícios.</p>}
      {(medicoes.isLoading || todas.isLoading) && <LoadingSpinner size="sm" />}
      {(medicoes.isError || todas.isError) && <Aviso>Não foi possível carregar o mapa. Seu perfil pode não ter acesso a esta tela.</Aviso>}
      {resumo && todas.data && !resumo.limites.length && !temCidade && <p className="card text-slate-600">Ainda não há medições para esta cidade.</p>}
      {resumo && todas.data && (temCidade || !!resumo.limites.length) && <>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar imóveis">
          {temCidade && <button aria-pressed={naCidade} onClick={() => { setVerCidade(true); setGrupo(''); setAlvo(undefined); abrir() }}
            className={`px-3 py-2 rounded-lg border text-sm font-medium ${naCidade ? 'bg-primary-50 border-primary-700 text-primary-900' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}>Cidade toda <strong>{todas.data.total.toLocaleString('pt-BR')}</strong></button>}
          {!!resumo.limites.length && ([['', temCidade ? 'Comparados com o cadastro' : 'Todos', total], ...Object.entries(GRUPOS).map(([g, v]) => [g, v.nome, resumo.totais[g as Grupo] ?? 0])] as [Grupo | '', string, number][]).map(([g, nome, n]) => (
            <button key={g} aria-pressed={!naCidade && grupo === g} onClick={() => { setVerCidade(false); setGrupo(g); abrir() }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium ${!naCidade && grupo === g ? 'bg-primary-50 border-primary-700 text-primary-900' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
              {g && <Marca grupo={g} />}{nome} <strong>{n}</strong>
            </button>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_25rem] items-start">
          <div className="lg:sticky lg:top-4 lg:h-[calc(100vh-7rem)]">
            <Suspense fallback={<LoadingSpinner size="sm" />}>
              <MapaImoveis limites={naCidade ? todas.data.limites : resumo.limites} centro={todas.data.centro} cidade={naCidade} grupo={grupo} selecionado={id} alvo={alvo} onEscolher={abrir}
                construcao={construcao?.id} onConstrucao={c => { abrir(); setConstrucao(c) }} onVista={setVista} />
            </Suspense>
          </div>
          <div className="min-w-0">
            {id && <Detalhe key={id} id={id} voltar={() => abrir()} />}
            {/* Continua montada: ao voltar, a busca e a página estão como antes */}
            <div hidden={!!id}>{naCidade ? <PainelCidade cidade={todas.data} vista={vista} construcao={construcao} /> : <Lista key={grupo} grupo={grupo} abrir={m => { setAlvo(m); abrir(m.id) }} />}</div>
          </div>
        </div>
      </>}
    </div>
  )
}
