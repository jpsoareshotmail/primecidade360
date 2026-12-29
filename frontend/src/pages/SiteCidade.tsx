import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ExternalLink, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ErroCarregamento from '../components/ui/ErroCarregamento'
import { Aviso } from '../components/ui/AtendimentoPartes'
import { dataBr, mensagemDeErro } from '../services/atendimento'
import { CAMPOS_PORTAL, conteudoApi } from '../services/portal'
import type { DadosItem, DadosNoticia, DadosPortal, ItemPortal, Portal, TipoImagem, TipoItem } from '../services/portal'
import type { NoticiaResponse } from '../types'

const FALHA = 'Não foi possível salvar agora. Tente novamente em instantes.'
const CATEGORIAS = ['Geral', 'Saúde', 'Educação', 'Segurança', 'Finanças', 'Infraestrutura', 'Meio Ambiente', 'Cultura e Esporte']
const NOVA: DadosNoticia = { titulo: '', resumo: '', conteudo: '', categoria: 'Geral', publicado: true, imagemCredito: '' }

const extrair = (p: Portal) => Object.fromEntries(CAMPOS_PORTAL.map(c => [c, p[c] ?? ''])) as DadosPortal

function Imagem({ tipo, nome, dica, url, onMudar }: { tipo: TipoImagem; nome: string; dica: string; url?: string; onMudar: (p: Portal) => void }) {
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  const executar = async (acao: () => Promise<Portal>) => {
    setErro('')
    setOcupado(true)
    try { onMudar(await acao()) } catch (e) { setErro(mensagemDeErro(e, FALHA)) } finally { setOcupado(false) }
  }
  return (
    <div>
      <p className="label">{nome}</p>
      <div className="h-36 border border-slate-200 rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden">
        {url ? <img src={url} alt={nome} className={`h-full ${tipo === 'BRASAO' ? 'object-contain p-2' : 'w-full object-cover'}`} />
          : <span className="text-sm text-slate-500">Nenhuma imagem</span>}
      </div>
      <div className="flex items-center gap-4 mt-2 text-sm">
        <label className="inline-flex items-center gap-1.5 text-primary-700 font-semibold cursor-pointer hover:underline focus-within:underline">
          <Upload size={15} /> {ocupado ? 'Enviando...' : url ? 'Trocar' : 'Enviar'}
          <input type="file" accept="image/png,image/jpeg" className="sr-only" disabled={ocupado} aria-label={`Enviar ${nome}`}
            onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) executar(() => conteudoApi.salvarImagem(tipo, f)) }} />
        </label>
        {url && <button type="button" disabled={ocupado} className="text-red-700 hover:underline" onClick={() => executar(() => conteudoApi.removerImagem(tipo))}>Remover</button>}
      </div>
      <p className="text-xs text-slate-600 mt-1">{dica}</p>
      {erro && <Aviso>{erro}</Aviso>}
    </div>
  )
}

function Pagina({ portal, onMudar }: { portal: Portal; onMudar: (p: Portal) => void }) {
  const [form, setForm] = useState(() => extrair(portal))
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [salvo, setSalvo] = useState(false)
  const alterado = CAMPOS_PORTAL.some(c => form[c].trim() !== (portal[c] ?? ''))

  // Evita perder o texto ao fechar a aba sem publicar
  useEffect(() => {
    if (!alterado) return
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [alterado])

  const campo = (nome: keyof DadosPortal, maxLength: number) => ({
    id: nome, maxLength, value: form[nome], className: 'input',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setSalvo(false); setForm(f => ({ ...f, [nome]: e.target.value })) },
  })
  const publicar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    setSalvando(true)
    try {
      const p = await conteudoApi.salvar(form)
      onMudar(p)
      setForm(extrair(p))
      setSalvo(true)
    } catch (err) { setErro(mensagemDeErro(err, FALHA)) } finally { setSalvando(false) }
  }

  return (
    <div className="space-y-4">
      <section className="card">
        <h2 className="font-bold text-primary-900 mb-3">Imagens</h2>
        <div className="grid gap-5 sm:grid-cols-[10rem_1fr_1fr]">
          <Imagem tipo="BRASAO" nome="Brasão" dica="PNG com fundo transparente fica melhor. Até 5 MB." url={portal.brasaoUrl} onMudar={onMudar} />
          <Imagem tipo="CAPA" nome="Foto da capa" dica="Fica no topo do site. Horizontal, até 5 MB." url={portal.capaUrl} onMudar={onMudar} />
          <Imagem tipo="CIDADE" nome="Foto da cidade" dica="Fica na parte &quot;A cidade&quot;. Horizontal, até 5 MB." url={portal.cidadeUrl} onMudar={onMudar} />
        </div>
        <p className="text-xs text-slate-600 mt-3">As imagens são publicadas assim que você envia.</p>
      </section>

      <form onSubmit={publicar} className="space-y-4">
        <section className="card space-y-4">
          <h2 className="font-bold text-primary-900">Destaque da página</h2>
          <div><label className="label" htmlFor="titulo">Título</label><input {...campo('titulo', 120)} placeholder={`Bem-vindo a ${portal.nome}`} /></div>
          <div><label className="label" htmlFor="mensagem">Mensagem</label><textarea rows={2} {...campo('mensagem', 400)} /></div>
          <div>
            <label className="label" htmlFor="aviso">Aviso importante</label>
            <input {...campo('aviso', 300)} placeholder="Ex.: Vacinação contra a gripe até sexta-feira" />
            <p className="text-xs text-slate-600 mt-1">Aparece em uma faixa amarela no topo. Deixe em branco para retirar.</p>
          </div>
        </section>
        <section className="card space-y-4">
          <h2 className="font-bold text-primary-900">A cidade</h2>
          <div><label className="label" htmlFor="sobre">Sobre a cidade</label><textarea rows={6} {...campo('sobre', 10000)} placeholder="História, turismo, cultura e economia" /></div>
          <div><label className="label" htmlFor="prefeito">Prefeito(a)</label><input {...campo('prefeito', 150)} /></div>
        </section>
        <section className="card">
          <h2 className="font-bold text-primary-900 mb-4">Autoria das fotos</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="creditoCapa">Foto da capa</label><input {...campo('creditoCapa', 200)} placeholder="Nome do autor" /></div>
            <div><label className="label" htmlFor="creditoCidade">Foto da cidade</label><input {...campo('creditoCidade', 200)} placeholder="Nome do autor" /></div>
          </div>
        </section>
        <section className="card">
          <h2 className="font-bold text-primary-900 mb-4">Contato</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="endereco">Endereço da prefeitura</label><input {...campo('endereco', 250)} /></div>
            <div><label className="label" htmlFor="telefone">Telefone</label><input type="tel" {...campo('telefone', 40)} /></div>
            <div><label className="label" htmlFor="email">E-mail</label><input type="email" {...campo('email', 200)} /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="horario">Horário de atendimento</label><input {...campo('horario', 150)} placeholder="Segunda a sexta, das 8h às 17h" /></div>
            <div><label className="label" htmlFor="instagram">Instagram</label><input {...campo('instagram', 300)} placeholder="https://www.instagram.com/..." /></div>
            <div><label className="label" htmlFor="facebook">Facebook</label><input {...campo('facebook', 300)} placeholder="https://www.facebook.com/..." /></div>
          </div>
        </section>
        {erro && <Aviso><strong>Nada foi publicado.</strong> {erro}</Aviso>}
        <div className="sticky bottom-0 bg-white border border-slate-200 rounded-lg px-4 py-3 flex flex-wrap items-center gap-4">
          <button className="btn-primary disabled:opacity-50" disabled={salvando || !alterado}>{salvando ? 'Publicando...' : 'Salvar e publicar'}</button>
          <span role="status" className="text-sm text-slate-600">{salvo ? 'Publicado. Já aparece no site.' : alterado ? 'Há alterações não publicadas.' : ''}</span>
        </div>
      </form>
    </div>
  )
}

function Noticias() {
  const cliente = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['conteudo', 'noticias'], queryFn: conteudoApi.noticias, staleTime: 0 })
  const [edicao, setEdicao] = useState<{ id?: string; dados: DadosNoticia; fotoUrl?: string | null; foto?: File; removerFoto?: boolean } | null>(null)
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const executar = async (acao: () => Promise<unknown>) => {
    setErro('')
    setOcupado(true)
    try {
      await acao()
      setEdicao(null)
      await refetch()
      cliente.invalidateQueries({ queryKey: ['noticias'] })
    } catch (e) { setErro(mensagemDeErro(e, FALHA)) } finally { setOcupado(false) }
  }
  const editar = (n: NoticiaResponse) => {
    setErro('')
    setEdicao({ id: n.id, dados: { titulo: n.titulo, resumo: n.resumo ?? '', conteudo: n.conteudo ?? '', categoria: n.categoria ?? 'Geral', publicado: n.publicado, imagemCredito: n.imagemCredito ?? '' }, fotoUrl: n.imagemUrl })
  }

  const salvar = async (e: NonNullable<typeof edicao>) => {
    const { id } = await conteudoApi.salvarNoticia(e.dados, e.id)
    // Se a foto falhar, a próxima tentativa altera esta notícia em vez de criar outra
    setEdicao(atual => atual && { ...atual, id })
    if (e.foto) await conteudoApi.salvarFoto(id, e.foto)
    else if (e.removerFoto) await conteudoApi.removerFoto(id)
  }

  if (isLoading) return <LoadingSpinner />
  if (isError || !data) return <ErroCarregamento onRetry={refetch} />
  if (edicao) {
    const mudar = (parte: Partial<DadosNoticia>) => setEdicao(e => e && { ...e, dados: { ...e.dados, ...parte } })
    const d = edicao.dados
    const categorias = CATEGORIAS.includes(d.categoria) ? CATEGORIAS : [d.categoria, ...CATEGORIAS]
    return (
      <form className="card space-y-4" onSubmit={e => { e.preventDefault(); executar(() => salvar(edicao)) }}>
        <h2 className="font-bold text-primary-900">{edicao.id ? 'Editar notícia' : 'Nova notícia'}</h2>
        <div><label className="label" htmlFor="n-titulo">Título *</label><input id="n-titulo" required maxLength={300} className="input" value={d.titulo} onChange={e => mudar({ titulo: e.target.value })} /></div>
        <div><label className="label" htmlFor="n-categoria">Categoria *</label>
          <select id="n-categoria" className="input" value={d.categoria} onChange={e => mudar({ categoria: e.target.value })}>{categorias.map(c => <option key={c}>{c}</option>)}</select></div>
        <div><label className="label" htmlFor="n-resumo">Resumo</label><textarea id="n-resumo" rows={2} maxLength={500} className="input" value={d.resumo} onChange={e => mudar({ resumo: e.target.value })} /></div>
        <div><label className="label" htmlFor="n-texto">Texto *</label><textarea id="n-texto" required rows={10} maxLength={20000} className="input" value={d.conteudo} onChange={e => mudar({ conteudo: e.target.value })} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="n-foto">Foto</label>
            <input id="n-foto" type="file" accept="image/png,image/jpeg" className="block w-full text-sm" onChange={e => { const foto = e.target.files?.[0]; setEdicao(x => x && { ...x, foto }) }} />
            {edicao.fotoUrl && !edicao.foto && !edicao.removerFoto ? (
              <p className="text-sm mt-2 flex items-center gap-3">
                <span className="text-slate-600">Esta notícia já tem foto.</span>
                <button type="button" className="text-red-700 hover:underline" onClick={() => setEdicao(x => x && { ...x, removerFoto: true })}>Remover</button>
              </p>
            ) : <p className="text-xs text-slate-600 mt-1">{edicao.removerFoto && !edicao.foto ? 'A foto sai do site quando você salvar.' : 'Horizontal, JPG ou PNG, até 5 MB.'}</p>}
          </div>
          <div><label className="label" htmlFor="n-credito">Autoria da foto</label><input id="n-credito" maxLength={200} className="input" value={d.imagemCredito} onChange={e => mudar({ imagemCredito: e.target.value })} /></div>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={d.publicado} onChange={e => mudar({ publicado: e.target.checked })} /> Mostrar no site (desmarque para guardar como rascunho)</label>
        {erro && <Aviso><strong>Não foi possível salvar tudo.</strong> {erro}</Aviso>}
        <div className="flex gap-3">
          <button className="btn-primary disabled:opacity-50" disabled={ocupado}>{ocupado ? 'Salvando...' : d.publicado ? 'Salvar e publicar' : 'Salvar rascunho'}</button>
          <button type="button" className="btn-secondary" onClick={() => { setErro(''); setEdicao(null) }}>Cancelar</button>
        </div>
      </form>
    )
  }
  return (
    <section className="card">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="font-bold text-primary-900">Notícias</h2>
        <button className="btn-primary text-sm inline-flex items-center gap-2" onClick={() => { setErro(''); setEdicao({ dados: NOVA }) }}><Plus size={16} /> Nova notícia</button>
      </div>
      {erro && <Aviso>{erro}</Aviso>}
      {data.length === 0 && <p className="text-sm text-slate-600 py-6 text-center">Nenhuma notícia ainda.</p>}
      <ul className="divide-y divide-slate-200">
        {data.map(n => (
          <li key={n.id} className="py-3 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-800 break-words">{n.titulo}</p>
              <p className="text-xs text-slate-600 mt-0.5">
                {n.publicado ? `No site desde ${new Date(n.dataPublicacao).toLocaleDateString('pt-BR')}` : 'Rascunho, fora do site'} · {n.categoria}
              </p>
            </div>
            <button className="p-2 text-primary-700 hover:bg-primary-50 rounded" aria-label={`Editar ${n.titulo}`} onClick={() => editar(n)}><Pencil size={17} /></button>
            <button className="p-2 text-red-700 hover:bg-red-50 rounded" disabled={ocupado} aria-label={`Excluir ${n.titulo}`}
              onClick={() => window.confirm(`Excluir a notícia "${n.titulo}"? Não é possível desfazer.`) && executar(() => conteudoApi.excluirNoticia(n.id))}><Trash2 size={17} /></button>
          </li>
        ))}
      </ul>
    </section>
  )
}

type CampoItem = Exclude<keyof DadosItem, 'tipo'>
interface CampoDef { campo: CampoItem; nome: string; max?: number; tipo?: string; obrigatorio?: boolean; opcoes?: string[]; dica?: string; longo?: boolean }
const LINK: CampoDef = { campo: 'link', nome: 'Link', max: 500, dica: 'https://...' }
const LISTAS: Record<TipoItem, { titulo: string; novo: string; vazio: string; ajuda: string; campos: CampoDef[] }> = {
  EVENTO: {
    titulo: 'Agenda', novo: 'Novo evento', vazio: 'Nenhum evento ainda.', ajuda: 'O evento sai do site sozinho no dia seguinte.',
    campos: [
      { campo: 'titulo', nome: 'Evento', max: 200, obrigatorio: true }, { campo: 'data', nome: 'Data', tipo: 'date', obrigatorio: true },
      { campo: 'horario', nome: 'Horário', max: 150, dica: 'Das 9h às 17h' }, { campo: 'local', nome: 'Local', max: 250 },
      { campo: 'descricao', nome: 'Descrição', max: 500 }, LINK,
    ],
  },
  PUBLICACAO: {
    titulo: 'Publicações oficiais', novo: 'Nova publicação', vazio: 'Nenhuma publicação ainda.', ajuda: 'Informe o link do documento para o cidadão abrir.',
    campos: [
      { campo: 'titulo', nome: 'Título', max: 200, obrigatorio: true },
      { campo: 'grupo', nome: 'Tipo', obrigatorio: true, opcoes: ['Diário Oficial', 'Licitação', 'Concurso', 'Lei ou decreto', 'Outros'] },
      { campo: 'data', nome: 'Data', tipo: 'date', obrigatorio: true }, { campo: 'descricao', nome: 'Descrição', max: 500 }, LINK,
    ],
  },
  TELEFONE: {
    titulo: 'Telefones úteis', novo: 'Novo telefone', vazio: 'Nenhum telefone ainda.', ajuda: 'No site, os da área Emergência vêm primeiro e depois os da área Prefeitura. Separe dois números com uma barra.',
    campos: [
      { campo: 'titulo', nome: 'Nome', max: 200, obrigatorio: true }, { campo: 'telefone', nome: 'Telefone', max: 40, tipo: 'tel', obrigatorio: true },
      { campo: 'grupo', nome: 'Secretaria ou área', max: 100 }, { campo: 'local', nome: 'Endereço', max: 250 },
      { campo: 'horario', nome: 'Horário', max: 150, dica: 'Segunda a sexta, das 8h às 17h' },
    ],
  },
  SERVICO: {
    titulo: 'Serviços', novo: 'Novo serviço', vazio: 'Nenhum serviço cadastrado.', ajuda: 'Some aos serviços do site os que ficam em outros endereços, como nota fiscal e segunda via do IPTU.',
    campos: [
      { campo: 'titulo', nome: 'Serviço', max: 200, obrigatorio: true }, { campo: 'grupo', nome: 'Para quem', obrigatorio: true, opcoes: ['Cidadão', 'Empresas'] },
      { campo: 'descricao', nome: 'Descrição', max: 500 }, { ...LINK, obrigatorio: true },
    ],
  },
  PERGUNTA: {
    titulo: 'Perguntas frequentes', novo: 'Nova pergunta', vazio: 'Nenhuma pergunta ainda.', ajuda: 'Aparecem no site e ajudam o assistente a responder.',
    campos: [
      { campo: 'titulo', nome: 'Pergunta', max: 200, obrigatorio: true }, { campo: 'grupo', nome: 'Assunto', max: 100 },
      { campo: 'descricao', nome: 'Resposta', max: 2000, obrigatorio: true, longo: true },
    ],
  },
  VAGA: {
    titulo: 'Vagas de emprego', novo: 'Nova vaga', vazio: 'Nenhuma vaga ainda.', ajuda: 'Com data limite, a vaga sai do site sozinha no dia seguinte.',
    campos: [
      { campo: 'titulo', nome: 'Cargo', max: 200, obrigatorio: true }, { campo: 'grupo', nome: 'Empresa', max: 100, obrigatorio: true },
      { campo: 'descricao', nome: 'Quantidade e requisitos', max: 500 }, { campo: 'local', nome: 'Local de trabalho', max: 250 },
      { campo: 'data', nome: 'Data limite', tipo: 'date' }, LINK,
    ],
  },
}

function Itens({ tipo }: { tipo: TipoItem }) {
  const def = LISTAS[tipo]
  const cliente = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['conteudo', 'itens'], queryFn: conteudoApi.itens, staleTime: 0 })
  const [edicao, setEdicao] = useState<{ id?: string; dados: DadosItem } | null>(null)
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const executar = async (acao: () => Promise<unknown>) => {
    setErro('')
    setOcupado(true)
    try {
      await acao()
      setEdicao(null)
      await refetch()
      cliente.invalidateQueries({ queryKey: ['itens'] })
    } catch (e) { setErro(mensagemDeErro(e, FALHA)) } finally { setOcupado(false) }
  }
  const abrir = (item?: ItemPortal) => {
    setErro('')
    const { id, ...dados } = item ?? { id: undefined, tipo, titulo: '' }
    setEdicao({ id, dados })
  }

  if (isLoading) return <LoadingSpinner />
  if (isError || !data) return <ErroCarregamento onRetry={refetch} />
  if (edicao) {
    const mudar = (campo: CampoItem, valor: string) => setEdicao(e => e && { ...e, dados: { ...e.dados, [campo]: valor } })
    return (
      <form className="card" onSubmit={e => { e.preventDefault(); executar(() => conteudoApi.salvarItem({ ...edicao.dados, data: edicao.dados.data || undefined }, edicao.id)) }}>
        <h2 className="font-bold text-primary-900 mb-4">{edicao.id ? `Editar ${edicao.dados.titulo}` : def.novo}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {def.campos.map(c => {
            const props = { id: `i-${c.campo}`, required: c.obrigatorio, className: 'input', value: edicao.dados[c.campo] ?? '' }
            return (
              <div key={c.campo} className={c.longo ? 'sm:col-span-2' : ''}>
                <label className="label" htmlFor={props.id}>{c.nome}{c.obrigatorio && ' *'}</label>
                {c.opcoes
                  ? <select {...props} onChange={e => mudar(c.campo, e.target.value)}><option value="">Selecione</option>{c.opcoes.map(o => <option key={o}>{o}</option>)}</select>
                  : c.longo ? <textarea {...props} className="input min-h-32" maxLength={c.max} onChange={e => mudar(c.campo, e.target.value)} />
                  : <input {...props} type={c.tipo ?? 'text'} maxLength={c.max} placeholder={c.dica} onChange={e => mudar(c.campo, e.target.value)} />}
              </div>
            )
          })}
        </div>
        {erro && <Aviso><strong>Nada foi publicado.</strong> {erro}</Aviso>}
        <div className="flex gap-3 mt-5">
          <button className="btn-primary disabled:opacity-50" disabled={ocupado}>{ocupado ? 'Publicando...' : 'Salvar e publicar'}</button>
          <button type="button" className="btn-secondary" onClick={() => { setErro(''); setEdicao(null) }}>Cancelar</button>
        </div>
      </form>
    )
  }
  const lista = data.filter(i => i.tipo === tipo)
  const hoje = new Date().toLocaleDateString('sv-SE')
  return (
    <section className="card">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold text-primary-900">{def.titulo}</h2>
        <button className="btn-primary text-sm inline-flex items-center gap-2" onClick={() => abrir()}><Plus size={16} /> {def.novo}</button>
      </div>
      <p className="text-sm text-slate-600 mt-1 mb-3">{def.ajuda}</p>
      {erro && <Aviso>{erro}</Aviso>}
      {lista.length === 0 && <p className="text-sm text-slate-600 py-6 text-center">{def.vazio}</p>}
      <ul className="divide-y divide-slate-200">
        {lista.map(i => (
          <li key={i.id} className="py-3 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-800 break-words">{i.titulo}</p>
              <p className="text-xs text-slate-600 mt-0.5 break-words">
                {[(tipo === 'EVENTO' || tipo === 'VAGA') && i.data && i.data < hoje && 'Já passou, fora do site', i.data && dataBr(i.data), i.grupo, i.telefone, i.local].filter(Boolean).join(' · ')}
              </p>
            </div>
            <button className="p-2 text-primary-700 hover:bg-primary-50 rounded" aria-label={`Editar ${i.titulo}`} onClick={() => abrir(i)}><Pencil size={17} /></button>
            <button className="p-2 text-red-700 hover:bg-red-50 rounded" disabled={ocupado} aria-label={`Excluir ${i.titulo}`}
              onClick={() => window.confirm(`Excluir "${i.titulo}"? Não é possível desfazer.`) && executar(() => conteudoApi.excluirItem(i.id))}><Trash2 size={17} /></button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Edição do site público da prefeitura. */
export default function SiteCidade() {
  const cliente = useQueryClient()
  const { data: portal, isLoading, isError, refetch } = useQuery({
    queryKey: ['conteudo', 'pagina'], queryFn: conteudoApi.ver, staleTime: Infinity, refetchOnMount: 'always',
  })
  const [aba, setAba] = useState<'pagina' | 'noticias' | TipoItem>('pagina')

  if (isLoading) return <LoadingSpinner size="lg" />
  if (isError || !portal) return <ErroCarregamento onRetry={refetch} />

  const mudar = (p: Portal) => {
    cliente.setQueryData(['conteudo', 'pagina'], p)
    cliente.invalidateQueries({ queryKey: ['portal'] })
  }
  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">O que você salvar aqui aparece na hora na página pública de {portal.nome}.</p>
        <a href="/" target="_blank" rel="noopener" className="btn-secondary text-sm inline-flex items-center gap-2"><ExternalLink size={16} /> Ver o site</a>
      </div>
      <div className="flex border-b border-slate-300 overflow-x-auto">
        {([['pagina', 'Página da cidade'], ['noticias', 'Notícias'], ['EVENTO', 'Agenda'], ['PUBLICACAO', 'Publicações'],
          ['TELEFONE', 'Telefones'], ['SERVICO', 'Serviços'], ['PERGUNTA', 'Perguntas'], ['VAGA', 'Vagas']] as const).map(([id, nome]) => (
          <button key={id} aria-pressed={aba === id} onClick={() => setAba(id)}
            className={`px-4 py-3 text-sm font-semibold border-b-4 whitespace-nowrap ${aba === id ? 'border-primary-700 text-primary-800' : 'border-transparent text-slate-600 hover:text-primary-800'}`}>{nome}</button>
        ))}
      </div>
      {/* Só esconde: trocar de aba não descarta o que foi digitado */}
      <div className={aba === 'pagina' ? '' : 'hidden'}><Pagina portal={portal} onMudar={mudar} /></div>
      {aba === 'noticias' && <Noticias />}
      {aba !== 'pagina' && aba !== 'noticias' && <Itens key={aba} tipo={aba} />}
    </div>
  )
}
