// ============================================================
// Tipos TypeScript - Cidade360
// ============================================================

export type Perfil = 'ADMIN' | 'GESTOR' | 'CIDADAO' | 'VEREADOR'

export interface LoginRequest {
  email: string
  senha: string
}

export interface LoginResponse {
  token: string
  tipo: string
  usuarioId: string
  nome: string
  email: string
  perfil: Perfil
  expiracaoMs: number
  municipioId?: string
  municipioNome?: string
  municipioEstado?: string
}

export interface AuthUser {
  usuarioId: string
  nome: string
  email: string
  perfil: Perfil
  token: string
  municipioId?: string
  municipioNome?: string
  municipioEstado?: string
}

// Dashboard
export interface DashboardSummary {
  totalObras: number
  obrasEmExecucao: number
  obrasConcluidas: number
  obrasParalisadas: number
  percentualObrasConcluidas: number
  totalContratos: number
  valorTotalContratos: number
  totalDenuncias: number
  denunciasAbertas: number
  denunciasEmAndamento: number
  denunciasResolvidas: number
  receitaMes: number
  despesaMes: number
  indicadoresAcimaMetа: number
  totalMunicipes: number
  totalEmpresas: number
  totalImoveis: number
  impostosEmpresaPendentes: number
  impostosEmpresaPagos: number
  impostosEmpresaSomaPendente: number
  impostosEmpresaSomaPaga: number
  nomeMunicipio: string
  estadoMunicipio: string
}

// Indicadores
export type Periodicidade = 'MENSAL' | 'TRIMESTRAL' | 'ANUAL'

export interface IndicadorResponse {
  id: string
  nome: string
  descricao: string
  unidadeMedida: string
  metaValor: number | null
  metaAno: number | null
  fonte: string
  periodicidade: Periodicidade
  categoriaNome: string
  categoriaIcone: string
  categoriaCor: string
  ultimoValor: number | null
  ultimaDataReferencia: string | null
  variacaoPercentual: number | null
  acimaMetа: boolean
}

export interface IndicadorCategoriaResponse {
  categoriaId: string
  categoriaNome: string
  categoriaIcone: string
  categoriaCor: string
  indicadores: IndicadorResponse[]
  totalIndicadores: number
  indicadoresAcimaMetа: number
}

export interface ValorIndicadorResponse {
  id: string
  valor: number
  dataReferencia: string
  observacao: string | null
  bairroNome: string | null
}

// Obras
export type StatusObra = 'PLANEJADA' | 'EM_EXECUCAO' | 'CONCLUIDA' | 'PARALISADA' | 'CANCELADA'

export interface ObraResponse {
  id: string
  titulo: string
  descricao: string
  categoria: string
  valorContrato: number
  valorExecutado: number
  percentualExecucao: number
  dataInicio: string
  dataPrevistaFim: string
  dataConclusao: string | null
  status: StatusObra
  latitude: number | null
  longitude: number | null
  responsavel: string
  bairroNome: string | null
  bairroId: string | null
  criadoEm: string
}

// Denúncias
export type StatusDenuncia = 'ABERTA' | 'EM_ANALISE' | 'EM_ANDAMENTO' | 'RESOLVIDA' | 'ARQUIVADA'
export type PrioridadeDenuncia = 'BAIXA' | 'MEDIA' | 'ALTA' | 'URGENTE'

export interface Prefeitura {
  id: string
  nome: string
  estado: string
}

export interface DenunciaRequest {
  titulo: string
  descricao: string
  categoria: string
  municipioId: string
  bairroId?: string
  latitude?: number
  longitude?: number
  nomeCidadao?: string
  emailCidadao?: string
  fotoUrl?: string
}

export interface AtualizacaoDenunciaItem {
  id: string
  statusAnterior: StatusDenuncia | null
  statusNovo: StatusDenuncia
  comentario: string | null
  criadoEm: string
}

export interface DenunciaResponse {
  id: string
  protocolo: string
  titulo: string
  descricao: string
  categoria: string
  status: StatusDenuncia
  prioridade: PrioridadeDenuncia
  fotoUrl: string | null
  latitude: number | null
  longitude: number | null
  nomeCidadao: string | null
  emailCidadao: string | null
  bairroNome: string | null
  bairroId: string | null
  criadoEm: string
  atualizadoEm: string
  atualizacoes: AtualizacaoDenunciaItem[] | null
}

// Transparência
export interface ContratoResponse {
  id: string
  numero: string
  objeto: string
  fornecedorNome: string
  fornecedorCnpj: string
  valor: number
  dataAssinatura: string
  dataInicio: string
  dataFim: string
  modalidade: string
  status: string
  linkDocumento: string | null
  criadoEm: string
}

export interface DespesaResponse {
  id: string
  descricao: string
  categoria: string
  valor: number
  dataDespesa: string
  credor: string
  numeroEmpenho: string
  fonteRecurso: string
  criadoEm: string
}

export interface ReceitaResponse {
  id: string
  descricao: string
  categoria: string
  valor: number
  dataReceita: string
  fonte: string
  criadoEm: string
}

// Notícias
export interface NoticiaResponse {
  id: string
  titulo: string
  resumo: string
  conteudo: string
  imagemUrl: string | null
  publicado: boolean
  dataPublicacao: string
  categoria: string
  criadoEm: string
}

// Bairros
export interface BairroResponse {
  id: string
  nome: string
  populacao: number | null
}

// ── Módulos Setoriais ─────────────────────────────────────────

export type FieldType = 'text' | 'number' | 'date' | 'select' | 'textarea'

export interface FieldDef {
  key: string
  label: string
  type: FieldType
  options?: string[]
  required?: boolean
  span?: boolean // full width in the 2-col form grid
}

export interface RegistroModulo {
  id: string
  municipioId: string
  modulo: string
  funcionalidade: string
  titulo: string
  status: string | null
  dados: string // JSON string
  criadoEm: string
  atualizadoEm: string
}

export interface RegistroModuloRequest {
  municipioId: string
  modulo: string
  funcionalidade: string
  titulo: string
  status?: string
  dados: string
}
