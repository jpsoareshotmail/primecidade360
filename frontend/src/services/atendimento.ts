import api, { baixarArquivo } from './api'

export type TipoAtendimento = 'PROTOCOLO' | 'OUVIDORIA' | 'ESIC'
export type StatusAtendimento = 'ABERTO' | 'EM_ANALISE' | 'EM_ANDAMENTO' | 'AGUARDANDO_CIDADAO' | 'CONCLUIDO' | 'ARQUIVADO'
export type Prioridade = 'BAIXA' | 'MEDIA' | 'ALTA' | 'URGENTE'
export type Resultado = 'ATENDIDO' | 'PARCIAL' | 'NAO_ATENDIDO'
export type Acao =
  | 'ABERTURA' | 'MENSAGEM_CIDADAO' | 'ENCAMINHAR' | 'RESPONDER' | 'PEDIR_INFORMACAO' | 'NOTA_INTERNA'
  | 'PRIORIZAR' | 'PRORROGAR' | 'CONCLUIR' | 'ARQUIVAR' | 'REABRIR'

export interface Anexo { id: string; nome: string; tipo: string; tamanho: number }

export interface Andamento {
  id: string
  acao: Acao
  status: StatusAtendimento
  setorNome?: string
  comentario?: string
  publico: boolean
  autor?: string
  criadoEm: string
  anexos: Anexo[]
}

export interface Atendimento {
  id?: string
  protocolo: string
  chave?: string
  restrito: boolean
  podeResponder: boolean
  municipioNome: string
  tipo: TipoAtendimento
  assunto?: string
  titulo?: string
  descricao?: string
  status: StatusAtendimento
  prioridade?: Prioridade
  resultado?: Resultado
  prazo: string
  prorrogado?: boolean
  setorId?: string
  setorNome?: string
  bairroNome?: string
  anonimo?: boolean
  nome?: string
  documento?: string
  email?: string
  telefone?: string
  criadoEm: string
  concluidoEm?: string
  andamentos?: Andamento[]
}

export interface NovoAtendimento {
  municipioId: string
  tipo: TipoAtendimento
  assunto: string
  titulo: string
  descricao: string
  anonimo: boolean
  nome: string
  documento: string
  email: string
  telefone: string
}

export interface NovoAndamento {
  acao: Acao
  comentario?: string
  setorId?: string
  resultado?: Resultado
  prioridade?: Prioridade
}

export interface ResumoAtendimentos {
  total: number
  pendentes: number
  vencidos: number
  vencendo: number
  concluidosNoMes: number
  porStatus: Record<string, number>
  porAssunto: Record<string, number>
}

export interface Setor { id: string; nome: string; ativo: boolean }

export interface FiltroAtendimentos { tipo: string; situacao: string; setorId: string; busca: string; page: number }

export const TIPOS: Record<TipoAtendimento, { nome: string; resumo: string; prazo: string; assuntos: string[] }> = {
  PROTOCOLO: {
    nome: 'Protocolo digital',
    resumo: 'Peça um serviço ou documento à prefeitura.',
    prazo: 'Prazo de resposta: 30 dias',
    assuntos: ['Certidão', 'Alvará', 'Iluminação pública', 'Pavimentação', 'Limpeza e poda', 'Água e esgoto',
      'Tributos e taxas', 'Cadastro imobiliário', 'Trânsito', 'Outros'],
  },
  OUVIDORIA: {
    nome: 'Ouvidoria',
    resumo: 'Denuncie, reclame, sugira ou elogie.',
    prazo: 'Prazo de resposta: 30 dias (Lei 13.460/2017)',
    assuntos: ['Denúncia', 'Reclamação', 'Solicitação', 'Sugestão', 'Elogio'],
  },
  ESIC: {
    nome: 'Pedido de informação (e-SIC)',
    resumo: 'Peça dados e documentos públicos.',
    prazo: 'Prazo de resposta: 20 dias (Lei de Acesso à Informação)',
    assuntos: ['Orçamento e despesas', 'Contratos e licitações', 'Servidores e folha', 'Obras', 'Saúde', 'Educação', 'Outros'],
  },
}

export const STATUS: Record<StatusAtendimento, { nome: string; cor: string }> = {
  ABERTO:             { nome: 'Aberto',              cor: 'bg-blue-100 text-blue-700' },
  EM_ANALISE:         { nome: 'Em análise',          cor: 'bg-purple-100 text-purple-700' },
  EM_ANDAMENTO:       { nome: 'Em andamento',        cor: 'bg-amber-100 text-amber-800' },
  AGUARDANDO_CIDADAO: { nome: 'Aguardando cidadão',  cor: 'bg-cyan-100 text-cyan-800' },
  CONCLUIDO:          { nome: 'Concluído',           cor: 'bg-green-100 text-green-700' },
  ARQUIVADO:          { nome: 'Arquivado',           cor: 'bg-slate-100 text-slate-600' },
}

export const RESULTADOS: Record<Resultado, string> = {
  ATENDIDO: 'Atendido', PARCIAL: 'Atendido em parte', NAO_ATENDIDO: 'Não atendido',
}

export const PRIORIDADES: Record<Prioridade, string> = { BAIXA: 'Baixa', MEDIA: 'Média', ALTA: 'Alta', URGENTE: 'Urgente' }

export const encerrado = (s: StatusAtendimento) => s === 'CONCLUIDO' || s === 'ARQUIVADO'

/** Datas sem hora ("2026-12-27") são locais; new Date() as leria em UTC e mostraria o dia anterior. */
export const dataBr = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/')

export function diasAte(prazo: string) {
  const [a, m, d] = prazo.split('-').map(Number)
  const hoje = new Date()
  return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())) / 86400000)
}

/** Mensagem do backend ({"erro": "..."}) ou um texto padrão. */
export const mensagemDeErro = (e: unknown, padrao: string) =>
  (e as { response?: { data?: { erro?: string } } })?.response?.data?.erro ?? padrao

function formulario(dados: object | null, anexos: File[], texto?: string) {
  const form = new FormData()
  if (dados) form.append('dados', new Blob([JSON.stringify(dados)], { type: 'application/json' }))
  if (texto !== undefined) form.append('texto', texto)
  anexos.forEach(a => form.append('anexos', a))
  return form
}
const multipart = (codigo?: string) => ({
  headers: { 'Content-Type': 'multipart/form-data', ...cabecalho(codigo) },
  timeout: 60000,
})
const cabecalho = (codigo?: string): Record<string, string> => (codigo ? { 'X-Codigo-Acesso': codigo } : {})
const consulta = (protocolo: string) => `/atendimentos/consulta/${encodeURIComponent(protocolo)}`

export const atendimentoApi = {
  abrir: async (dados: NovoAtendimento, anexos: File[]) =>
    (await api.post<Atendimento>('/atendimentos', formulario(dados, anexos), multipart())).data,
  consultar: async (protocolo: string, codigo?: string) =>
    (await api.get<Atendimento>(consulta(protocolo), { headers: cabecalho(codigo) })).data,
  enviarMensagem: async (protocolo: string, codigo: string | undefined, texto: string, anexos: File[]) =>
    (await api.post<Atendimento>(`${consulta(protocolo)}/mensagens`, formulario(null, anexos, texto), multipart(codigo))).data,
  baixarComoCidadao: (protocolo: string, codigo: string | undefined, anexo: Anexo) =>
    baixarArquivo(`${consulta(protocolo)}/anexos/${anexo.id}`, anexo.nome, cabecalho(codigo)),
  meus: async () => (await api.get<Atendimento[]>('/atendimentos/meus')).data,

  listar: async (municipioId: string, f: FiltroAtendimentos) => {
    const params = Object.fromEntries(Object.entries({ municipioId, ...f }).filter(([, v]) => v !== ''))
    return (await api.get<{ content: Atendimento[]; totalElements: number; totalPages: number }>('/atendimentos', { params })).data
  },
  resumo: async (municipioId: string) =>
    (await api.get<ResumoAtendimentos>('/atendimentos/resumo', { params: { municipioId } })).data,
  buscar: async (id: string) => (await api.get<Atendimento>(`/atendimentos/${id}`)).data,
  movimentar: async (id: string, dados: NovoAndamento, anexos: File[]) =>
    (await api.post<Atendimento>(`/atendimentos/${id}/andamentos`, formulario(dados, anexos), multipart())).data,
  baixarComoPrefeitura: (id: string, anexo: Anexo) => baixarArquivo(`/atendimentos/${id}/anexos/${anexo.id}`, anexo.nome),

  setores: async (municipioId: string) => (await api.get<Setor[]>('/setores', { params: { municipioId } })).data,
  criarSetor: (municipioId: string, nome: string) => api.post('/setores', { nome }, { params: { municipioId } }),
  desativarSetor: (id: string) => api.delete(`/setores/${id}`),
}
