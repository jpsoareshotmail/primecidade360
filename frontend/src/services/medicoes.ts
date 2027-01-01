import type { MultiPolygon, Polygon } from 'geojson'
import api from './api'

export type Grupo = 'SEM_CADASTRO' | 'AREA_MAIOR' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'COMPATIVEL'
export type SituacaoMedicao = 'PENDENTE' | 'VISTORIADA' | 'NOTIFICADA' | 'CONTESTADA' | 'APLICADA' | 'DESCARTADA'
export type AcaoMedicao = 'VINCULO' | 'VISTORIA' | 'NOTIFICACAO' | 'ACEITE' | 'CONTESTACAO' | 'APLICACAO' | 'DESCARTE'

export interface MedicaoNoMapa { id: string; codigo: string; grupo: Grupo; lote?: Polygon; construcoes: Polygon | MultiPolygon }
export interface MedicaoItem {
  id: string; codigo: string; grupo: Grupo; situacao: SituacaoMedicao; inscricao?: string; endereco?: string; proprietario?: string
  areaCadastrada?: number; areaMedida: number; latitude: number; longitude: number
}
export interface Medicao extends MedicaoItem {
  terrenoCadastrado?: number; areaLote?: number; fonte: string; construidaApurada?: number; terrenoApurado?: number; pavimentos?: number
  observacao?: string; notificadaEm?: string; prazo?: string; aceitaEm?: string; contestacao?: string; resposta?: string
  construidaAnterior?: number; podeAplicar: boolean; fotos: string[]
  andamentos: { acao: AcaoMedicao; texto?: string; autor?: string; em: string }[]
}
export interface AvisoImovel {
  id: string; inscricao: string; situacao: SituacaoMedicao; construidaCadastrada?: number; construidaApurada?: number
  terrenoCadastrado?: number; terrenoApurado?: number; observacao?: string; prazo?: string; podeResponder: boolean
  aceitaEm?: string; contestacao?: string; resposta?: string; fotos: string[]
}
/** Construção vista por satélite, ainda não comparada com o cadastro. */
export interface Construcao { id: string; area: number; confianca: number; apareceuEm?: number | null; contorno: Polygon | MultiPolygon }
export interface ConstrucoesNaVista {
  total: number; area: number; construcoes: Construcao[]
  /** Quando são muitas: totais por quadrado de "passo" graus, pelo canto sudoeste. */
  celulas: { latitude: number; longitude: number; total: number; area: number }[]; passo: number
}
export interface ResumoCidade { total: number; area: number; confiaveis: number; novas: number; limites: number[]; centro: number[] }
export interface Vistoria { areaConstruida: string; areaTerreno: string; pavimentos: string; observacao: string; fotos: File[] }
export interface Limites { sul: number; oeste: number; norte: number; leste: number }

/** Cores testadas sobre o mapa claro; a lista sempre traz o nome do grupo, sem depender da cor. */
export const GRUPOS: Record<Grupo, { nome: string; cor: string }> = {
  SEM_CADASTRO: { nome: 'Sem cadastro', cor: '#b91c1c' },
  AREA_MAIOR: { nome: 'Área maior', cor: '#c2570c' },
  EM_ANDAMENTO: { nome: 'Em andamento', cor: '#24609a' },
  CONCLUIDA: { nome: 'Concluídos', cor: '#217246' },
  COMPATIVEL: { nome: 'Sem diferença', cor: '#64748b' },
}
export const SITUACOES: Record<SituacaoMedicao, string> = {
  PENDENTE: 'Falta vistoriar', VISTORIADA: 'Vistoriado', NOTIFICADA: 'Proprietário avisado', CONTESTADA: 'Contestado',
  APLICADA: 'Cadastro atualizado', DESCARTADA: 'Encerrado sem mudança',
}
export const metros = (v?: number | null) => v == null ? '—' : `${v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} m²`

export const areaTotal = (v: number) => v < 100000 ? `${Math.round(v).toLocaleString('pt-BR')} m²` : `${(v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} km²`
/** Abaixo disso o contorno pode ser uma árvore ou sombra. */
export const CONFIAVEL = 0.75

/** Tamanho do telhado, em m². */
export const FAIXAS: { nome: string; min?: number; max?: number }[] = [
  { nome: 'Qualquer tamanho' }, { nome: 'Até 50 m²', max: 50 }, { nome: '50 a 100 m²', min: 50, max: 100 }, { nome: '100 a 200 m²', min: 100, max: 200 },
  { nome: '200 a 500 m²', min: 200, max: 500 }, { nome: '500 a 1.000 m²', min: 500, max: 1000 }, { nome: '1.000 m² ou mais', min: 1000 },
]
export interface Filtro { faixa: number; certas: boolean; desde: number }
export const SEM_FILTRO: Filtro = { faixa: 0, certas: false, desde: 0 }
export const filtrando = (f: Filtro) => f.faixa > 0 || f.certas || f.desde > 0
/** As imagens comparadas vão de 2016 a 2023; nova é a que não aparecia em 2016 e 2017. */
export const ANOS_NOVAS = [2018, 2019, 2020, 2021, 2022]
export const COR_NOVA = '#c2410c'
const naConsulta = (l: Limites, f: Filtro) => ({ ...l, areaMin: FAIXAS[f.faixa].min, areaMax: FAIXAS[f.faixa].max, certeza: f.certas ? CONFIAVEL : undefined, novasDesde: f.desde || undefined })

/** A câmera do celular passa de 5 MB; 1.600 pixels bastam para a vistoria. */
async function reduzir(foto: File): Promise<Blob> {
  try {
    const imagem = await createImageBitmap(foto)
    const escala = Math.min(1, 1600 / Math.max(imagem.width, imagem.height))
    const tela = document.createElement('canvas')
    tela.width = Math.round(imagem.width * escala)
    tela.height = Math.round(imagem.height * escala)
    tela.getContext('2d')!.drawImage(imagem, 0, 0, tela.width, tela.height)
    return await new Promise<Blob>(pronto => tela.toBlob(b => pronto(b ?? foto), 'image/jpeg', 0.85))
  } catch {
    return foto
  }
}

const rota = (id: string) => `/medicoes/${id}`

export const medicoesApi = {
  resumo: async () => (await api.get<{ totais: Partial<Record<Grupo, number>>; limites: number[] }>('/medicoes/resumo')).data,
  mapa: async (l: Limites) => (await api.get<MedicaoNoMapa[]>('/medicoes/mapa', { params: l })).data,
  cidade: async () => (await api.get<ResumoCidade>('/medicoes/construcoes/resumo')).data,
  construcoes: async (l: Limites, f: Filtro) => (await api.get<ConstrucoesNaVista>('/medicoes/construcoes', { params: naConsulta(l, f) })).data,
  listar: async (grupo: string, busca: string, page: number) =>
    (await api.get<{ content: MedicaoItem[]; totalElements: number; totalPages: number }>('/medicoes', { params: { grupo, busca, page } })).data,
  ver: async (id: string) => (await api.get<Medicao>(rota(id))).data,
  vincular: async (id: string, inscricao: string) => (await api.put<Medicao>(`${rota(id)}/vinculo`, { inscricao })).data,
  vistoriar: async (id: string, v: Vistoria) => {
    const dados = new FormData()
    dados.append('areaConstruida', v.areaConstruida.replace(',', '.'))
    if (v.areaTerreno) dados.append('areaTerreno', v.areaTerreno.replace(',', '.'))
    dados.append('pavimentos', v.pavimentos)
    dados.append('observacao', v.observacao)
    for (const foto of v.fotos) dados.append('fotos', await reduzir(foto), 'vistoria.jpg')
    return (await api.post<Medicao>(`${rota(id)}/vistoria`, dados, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120000 })).data
  },
  notificar: async (id: string, dias: number) => (await api.post<Medicao>(`${rota(id)}/notificacao`, { dias })).data,
  aplicar: async (id: string, texto: string) => (await api.post<Medicao>(`${rota(id)}/aplicacao`, { texto })).data,
  descartar: async (id: string, texto: string) => (await api.post<Medicao>(`${rota(id)}/descarte`, { texto })).data,
}

/** Mapa aberto em /mapadoiptu. */
export const mapaPublicoApi = {
  cidades: async () => (await api.get<{ ibge: string; nome: string; estado: string }[]>('/mapa/cidades')).data,
  resumo: async (ibge: string) => (await api.get<ResumoCidade>(`/mapa/${ibge}/resumo`)).data,
  construcoes: async (ibge: string, l: Limites, f: Filtro) => (await api.get<ConstrucoesNaVista>(`/mapa/${ibge}/construcoes`, { params: naConsulta(l, f) })).data,
}

export const avisosImoveisApi = {
  listar: async () => (await api.get<AvisoImovel[]>('/cidadao/avisos-imoveis')).data,
  aceitar: (id: string) => api.post(`/cidadao/avisos-imoveis/${id}/aceite`),
  contestar: (id: string, texto: string) => api.post(`/cidadao/avisos-imoveis/${id}/contestacao`, { texto }),
}
