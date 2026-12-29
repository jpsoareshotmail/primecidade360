import { useCidade } from '../context/CidadeContext'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Search, Settings, X } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { PrioridadeBadge } from '../components/ui/StatusBadge'
import { Aviso, CampoAnexos, Historico, Prazo, StatusAtendimentoBadge } from '../components/ui/AtendimentoPartes'
import { useAuth } from '../context/AuthContext'
import { administrador } from '../services/perfil'
import { PRIORIDADES, RESULTADOS, TIPOS, atendimentoApi, dataBr, encerrado, mensagemDeErro } from '../services/atendimento'
import type { Acao, Atendimento, NovoAndamento, Prioridade, Resultado, Setor, TipoAtendimento } from '../services/atendimento'

const ACOES: { id: Acao; nome: string; texto: string; obrigatorio: boolean }[] = [
  { id: 'ENCAMINHAR',       nome: 'Encaminhar para um setor',  texto: 'Orientação para o setor (só a equipe vê)', obrigatorio: false },
  { id: 'RESPONDER',        nome: 'Responder ao cidadão',      texto: 'Resposta (o cidadão vê)',                  obrigatorio: true },
  { id: 'PEDIR_INFORMACAO', nome: 'Pedir mais informações',    texto: 'O que falta (o cidadão vê)',               obrigatorio: true },
  { id: 'NOTA_INTERNA',     nome: 'Registrar nota interna',    texto: 'Nota (só a equipe vê)',                    obrigatorio: true },
  { id: 'PRIORIZAR',        nome: 'Mudar a prioridade',        texto: 'Motivo (só a equipe vê)',                  obrigatorio: false },
  { id: 'PRORROGAR',        nome: 'Prorrogar o prazo',         texto: 'Justificativa (o cidadão vê)',             obrigatorio: true },
  { id: 'CONCLUIR',         nome: 'Concluir com resposta',     texto: 'Resposta final (o cidadão vê)',            obrigatorio: true },
  { id: 'ARQUIVAR',         nome: 'Arquivar',                  texto: 'Justificativa (o cidadão vê)',             obrigatorio: true },
  { id: 'REABRIR',          nome: 'Reabrir',                   texto: 'Justificativa (o cidadão vê)',             obrigatorio: true },
]

function Tratamento({ atendimento, setores, onFeito }: { atendimento: Atendimento; setores: Setor[]; onFeito: (a: Atendimento) => void }) {
  const fim = encerrado(atendimento.status)
  const opcoes = ACOES.filter(a => fim
    ? a.id === 'REABRIR' || a.id === 'NOTA_INTERNA'
    : a.id !== 'REABRIR' && !(a.id === 'PRORROGAR' && atendimento.prorrogado))
  const [acaoId, setAcaoId] = useState<Acao>(fim ? 'REABRIR' : 'RESPONDER')
  const acao = opcoes.find(a => a.id === acaoId) ?? opcoes[0]
  const [comentario, setComentario] = useState('')
  const [setorId, setSetorId] = useState('')
  const [resultado, setResultado] = useState('')
  const [prioridade, setPrioridade] = useState<string>(atendimento.prioridade ?? 'MEDIA')
  const [anexos, setAnexos] = useState<File[]>([])
  const [erro, setErro] = useState('')

  const salvar = useMutation({
    mutationFn: () => {
      const dados: NovoAndamento = { acao: acao.id, comentario }
      if (acao.id === 'ENCAMINHAR') dados.setorId = setorId
      if (acao.id === 'CONCLUIR') dados.resultado = resultado as Resultado
      if (acao.id === 'PRIORIZAR') dados.prioridade = prioridade as Prioridade
      return atendimentoApi.movimentar(atendimento.id!, dados, anexos)
    },
    onSuccess: a => { setComentario(''); setAnexos([]); setErro(''); onFeito(a) },
    onError: e => setErro(mensagemDeErro(e, 'Não foi possível salvar. Tente novamente.')),
  })

  return (
    <form data-editar onSubmit={e => { e.preventDefault(); salvar.mutate() }} className="card space-y-3">
      <div>
        <label className="label" htmlFor="acao">O que deseja fazer?</label>
        <select id="acao" className="input" value={acao.id} onChange={e => { setAcaoId(e.target.value as Acao); setErro('') }}>
          {opcoes.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
        </select>
      </div>
      {acao.id === 'ENCAMINHAR' && (
        <div>
          <label className="label" htmlFor="setor">Setor *</label>
          <select id="setor" required className="input" value={setorId} onChange={e => setSetorId(e.target.value)}>
            <option value="">Selecione</option>
            {setores.filter(s => s.ativo).map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}
          </select>
        </div>
      )}
      {acao.id === 'CONCLUIR' && (
        <div>
          <label className="label" htmlFor="resultado">O pedido foi atendido? *</label>
          <select id="resultado" required className="input" value={resultado} onChange={e => setResultado(e.target.value)}>
            <option value="">Selecione</option>
            {Object.entries(RESULTADOS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </div>
      )}
      {acao.id === 'PRIORIZAR' && (
        <div>
          <label className="label" htmlFor="prioridade">Prioridade *</label>
          <select id="prioridade" className="input" value={prioridade} onChange={e => setPrioridade(e.target.value)}>
            {Object.entries(PRIORIDADES).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </div>
      )}
      {acao.id === 'PRORROGAR' && (
        <p className="text-xs text-slate-600">Acrescenta {atendimento.tipo === 'ESIC' ? 10 : 30} dias ao prazo. Só pode ser feito uma vez, antes do vencimento.</p>
      )}
      <div>
        <label className="label" htmlFor="comentario">{acao.texto}{acao.obrigatorio && ' *'}</label>
        <textarea id="comentario" required={acao.obrigatorio} maxLength={10000} className="input min-h-24" value={comentario} onChange={e => setComentario(e.target.value)} />
      </div>
      <CampoAnexos arquivos={anexos} onChange={setAnexos} onErro={setErro} />
      {erro && <Aviso>{erro}</Aviso>}
      <button className="btn-primary w-full disabled:opacity-50" disabled={salvar.isPending}>{salvar.isPending ? 'Salvando...' : 'Salvar'}</button>
    </form>
  )
}

function Ficha({ id, setores, onVoltar }: { id: string; setores: Setor[]; onVoltar: () => void }) {
  const cache = useQueryClient()
  const { data: a, isLoading, isError } = useQuery({ queryKey: ['atendimentos', 'ficha', id], queryFn: () => atendimentoApi.buscar(id) })

  const atualizar = (novo: Atendimento) => {
    cache.setQueryData(['atendimentos', 'ficha', id], novo)
    cache.invalidateQueries({ queryKey: ['atendimentos', 'fila'] })
    cache.invalidateQueries({ queryKey: ['atendimentos', 'resumo'] })
    cache.invalidateQueries({ queryKey: ['dashboard'] })
  }

  return (
    <div className="space-y-4">
      <button onClick={onVoltar} className="inline-flex items-center gap-1 text-sm text-primary-700 font-medium hover:underline"><ArrowLeft size={14} /> Voltar para a fila</button>
      {isLoading && <LoadingSpinner />}
      {isError && <Aviso>Não foi possível abrir este atendimento.</Aviso>}
      {a && (
        <div className="grid lg:grid-cols-[1fr_340px] gap-4 items-start">
          <div className="card space-y-4 min-w-0">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs text-slate-500 font-mono">{a.protocolo}</span>
                <StatusAtendimentoBadge atendimento={a} />
                {a.prioridade && <PrioridadeBadge prioridade={a.prioridade} />}
              </div>
              <h2 className="text-lg font-bold text-slate-800 break-words">{a.titulo}</h2>
              <p className="text-xs text-slate-500">{TIPOS[a.tipo].nome} · {a.assunto}{a.bairroNome && ` · ${a.bairroNome}`}</p>
            </div>
            <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">{a.descricao}</p>
            <h3 className="text-sm font-semibold text-slate-700 pt-2 border-t border-slate-100">Histórico</h3>
            <Historico interno andamentos={a.andamentos ?? []} onBaixar={x => atendimentoApi.baixarComoPrefeitura(id, x)} />
          </div>
          <div className="space-y-4">
            <dl className="card text-sm grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 [&_dt]:text-slate-500 [&_dd]:text-slate-800 [&_dd]:break-words [&_dd]:min-w-0">
              <dt>Prazo</dt><dd><Prazo atendimento={a} />{a.prorrogado && <span className="block text-xs text-slate-500">Já prorrogado</span>}</dd>
              <dt>Setor</dt><dd>{a.setorNome ?? 'Ainda não encaminhado'}</dd>
              <dt>Aberto em</dt><dd>{dataBr(a.criadoEm)}</dd>
              <dt>Cidadão</dt><dd>{a.anonimo ? 'Anônimo' : a.nome ?? 'Não informado'}</dd>
              {a.documento && <><dt>Documento</dt><dd>{a.documento}</dd></>}
              {a.email && <><dt>E-mail</dt><dd>{a.email}</dd></>}
              {a.telefone && <><dt>Telefone</dt><dd>{a.telefone}</dd></>}
            </dl>
            <Tratamento key={String(encerrado(a.status))} atendimento={a} setores={setores} onFeito={atualizar} />
          </div>
        </div>
      )}
    </div>
  )
}

function GerenciarSetores({ municipioId, setores, onFechar }: { municipioId: string; setores: Setor[]; onFechar: () => void }) {
  const cache = useQueryClient()
  const [nome, setNome] = useState('')
  const [erro, setErro] = useState('')
  const executar = async (acao: Promise<unknown>) => {
    setErro('')
    try {
      await acao
      setNome('')
      await cache.invalidateQueries({ queryKey: ['setores'] })
    } catch (e) {
      setErro(mensagemDeErro(e, 'Não foi possível salvar o setor.'))
    }
  }
  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">Setores da prefeitura</h2>
        <button aria-label="Fechar" onClick={onFechar} className="text-slate-500 hover:text-slate-800"><X size={16} /></button>
      </div>
      <div className="flex flex-wrap gap-2">
        {setores.filter(s => s.ativo).map(s => (
          <span key={s.id} className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs rounded-full pl-3 pr-2 py-1">
            {s.nome}
            <button aria-label={`Remover ${s.nome}`} onClick={() => executar(atendimentoApi.desativarSetor(s.id))} className="text-slate-500 hover:text-red-600"><X size={12} /></button>
          </span>
        ))}
      </div>
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); executar(atendimentoApi.criarSetor(municipioId, nome)) }}>
        <input required maxLength={100} aria-label="Nome do novo setor" placeholder="Nome do novo setor" className="input" value={nome} onChange={e => setNome(e.target.value)} />
        <button className="btn-secondary whitespace-nowrap">Adicionar</button>
      </form>
      {erro && <Aviso>{erro}</Aviso>}
    </div>
  )
}

export default function Atendimentos() {
  const { user } = useAuth()
  const municipioId = useCidade().municipioId
  const [filtro, setFiltro] = useState({ tipo: '', situacao: 'PENDENTES', setorId: '', busca: '', page: 0 })
  const [texto, setTexto] = useState('')
  const [aberto, setAberto] = useState<string | null>(null)
  const [verSetores, setVerSetores] = useState(false)
  const mudar = (m: Partial<typeof filtro>) => setFiltro(f => ({ ...f, page: 0, ...m }))

  const resumo = useQuery({ queryKey: ['atendimentos', 'resumo', municipioId], queryFn: () => atendimentoApi.resumo(municipioId), enabled: !!municipioId })
  const setores = useQuery({ queryKey: ['setores', municipioId], queryFn: () => atendimentoApi.setores(municipioId), enabled: !!municipioId })
  const fila = useQuery({ queryKey: ['atendimentos', 'fila', municipioId, filtro], queryFn: () => atendimentoApi.listar(municipioId, filtro), enabled: !!municipioId })

  if (aberto) return <Ficha id={aberto} setores={setores.data ?? []} onVoltar={() => setAberto(null)} />

  const cartoes = [
    { situacao: 'PENDENTES', nome: 'Pendentes', valor: resumo.data?.pendentes, cor: 'text-slate-800' },
    { situacao: 'VENCENDO', nome: 'Vencem em até 5 dias', valor: resumo.data?.vencendo, cor: 'text-amber-700' },
    { situacao: 'VENCIDOS', nome: 'Vencidos', valor: resumo.data?.vencidos, cor: 'text-red-700' },
    { situacao: '', nome: 'Todos', valor: resumo.data?.total, cor: 'text-slate-800' },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cartoes.map(c => (
          <button key={c.nome} onClick={() => mudar({ situacao: c.situacao })} aria-pressed={filtro.situacao === c.situacao}
            className={`bg-white rounded-xl border p-4 text-left transition-colors ${filtro.situacao === c.situacao ? 'border-primary-600 ring-1 ring-primary-600' : 'border-slate-200 hover:border-slate-300'}`}>
            <span className="block text-xs text-slate-600">{c.nome}</span>
            <span className={`block text-2xl font-bold tabular-nums ${c.cor}`}>{c.valor ?? '–'}</span>
          </button>
        ))}
      </div>

      {verSetores && <GerenciarSetores municipioId={municipioId} setores={setores.data ?? []} onFechar={() => setVerSetores(false)} />}

      <div className="card !p-0 overflow-hidden">
        <div className="flex flex-wrap gap-2 p-3 border-b border-slate-100">
          <form className="flex gap-2 flex-1 min-w-[220px]" onSubmit={e => { e.preventDefault(); mudar({ busca: texto }) }}>
            <input className="input" aria-label="Buscar" placeholder="Protocolo, título ou nome" value={texto} onChange={e => setTexto(e.target.value)} />
            <button className="btn-secondary" aria-label="Buscar"><Search size={16} /></button>
          </form>
          <select className="input !w-auto" aria-label="Tipo" value={filtro.tipo} onChange={e => mudar({ tipo: e.target.value })}>
            <option value="">Todos os tipos</option>
            {(Object.keys(TIPOS) as TipoAtendimento[]).map(t => <option key={t} value={t}>{TIPOS[t].nome}</option>)}
          </select>
          <select className="input !w-auto" aria-label="Setor" value={filtro.setorId} onChange={e => mudar({ setorId: e.target.value })}>
            <option value="">Todos os setores</option>
            {setores.data?.map(s => <option key={s.id} value={s.id}>{s.nome}{!s.ativo && ' (desativado)'}</option>)}
          </select>
          {administrador(user?.perfil) && (
            <button className="btn-secondary inline-flex items-center gap-1.5 text-sm" onClick={() => setVerSetores(v => !v)}><Settings size={14} /> Setores</button>
          )}
        </div>

        {fila.isLoading && <div className="p-8"><LoadingSpinner /></div>}
        {fila.isError && <div className="p-3"><Aviso>Não foi possível carregar a fila.</Aviso></div>}
        {fila.data && fila.data.content.length === 0 && <p className="text-center text-sm text-slate-500 py-10">Nenhum atendimento com estes filtros.</p>}
        <ul className="divide-y divide-slate-100">
          {fila.data?.content.map(a => (
            <li key={a.id}>
              <button onClick={() => setAberto(a.id!)} className="w-full text-left px-4 py-3 hover:bg-slate-50 grid gap-x-4 gap-y-1 md:grid-cols-[1fr_170px_190px] items-center">
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-800 truncate">{a.titulo}</span>
                  <span className="block text-xs text-slate-500 truncate">
                    <span className="font-mono">{a.protocolo}</span> · {TIPOS[a.tipo].nome} · {a.setorNome ?? 'sem setor'}
                  </span>
                </span>
                <span className="flex flex-wrap gap-1"><StatusAtendimentoBadge atendimento={a} />{a.prioridade === 'URGENTE' && <PrioridadeBadge prioridade="URGENTE" />}</span>
                <Prazo atendimento={a} />
              </button>
            </li>
          ))}
        </ul>
        {fila.data && fila.data.totalPages > 1 && (
          <div className="flex items-center justify-between p-3 border-t border-slate-100 text-sm text-slate-600">
            <button className="btn-secondary disabled:opacity-40" disabled={filtro.page === 0} onClick={() => mudar({ page: filtro.page - 1 })}>Anterior</button>
            <span>Página {filtro.page + 1} de {fila.data.totalPages}</span>
            <button className="btn-secondary disabled:opacity-40" disabled={filtro.page + 1 >= fila.data.totalPages} onClick={() => mudar({ page: filtro.page + 1 })}>Próxima</button>
          </div>
        )}
      </div>
    </div>
  )
}
