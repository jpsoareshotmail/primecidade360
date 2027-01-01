import api from './api'
import type { NoticiaResponse } from '../types'

export interface Portal {
  municipioId: string
  demonstracao: boolean
  assistente: boolean
  /** Há construções mapeadas por imagem aérea. */
  mapeamento: boolean
  nome: string
  estado: string
  populacao?: number
  areaKm2?: number
  titulo?: string
  mensagem?: string
  aviso?: string
  sobre?: string
  prefeito?: string
  endereco?: string
  telefone?: string
  email?: string
  horario?: string
  instagram?: string
  facebook?: string
  brasaoUrl?: string
  capaUrl?: string
  cidadeUrl?: string
  creditoCapa?: string
  creditoCidade?: string
}

export const CAMPOS_PORTAL = ['titulo', 'mensagem', 'aviso', 'sobre', 'prefeito', 'endereco', 'telefone', 'email',
  'horario', 'instagram', 'facebook', 'creditoCapa', 'creditoCidade'] as const
export type DadosPortal = Record<(typeof CAMPOS_PORTAL)[number], string>
export type TipoImagem = 'BRASAO' | 'CAPA' | 'CIDADE'
export type DadosNoticia = Pick<NoticiaResponse, 'titulo' | 'resumo' | 'conteudo' | 'categoria' | 'publicado'> & { imagemCredito: string }

export type TipoItem = 'SERVICO' | 'EVENTO' | 'TELEFONE' | 'PUBLICACAO' | 'PERGUNTA' | 'VAGA'
export interface ItemPortal {
  id: string
  tipo: TipoItem
  titulo: string
  grupo?: string
  descricao?: string
  local?: string
  telefone?: string
  horario?: string
  data?: string
  link?: string
}
export type DadosItem = Omit<ItemPortal, 'id'>

export const portalApi = {
  ver: async () => (await api.get<Portal>('/portal')).data,
  itens: async () => (await api.get<ItemPortal[]>('/portal/itens')).data,
}

export const conteudoApi = {
  ver: async () => (await api.get<Portal>('/conteudo')).data,
  salvar: async (dados: DadosPortal) => (await api.put<Portal>('/conteudo', dados)).data,
  salvarImagem: async (tipo: TipoImagem, arquivo: File) => {
    const form = new FormData()
    form.append('arquivo', arquivo)
    return (await api.put<Portal>(`/conteudo/imagens/${tipo}`, form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 })).data
  },
  removerImagem: async (tipo: TipoImagem) => (await api.delete<Portal>(`/conteudo/imagens/${tipo}`)).data,
  noticias: async () => (await api.get<NoticiaResponse[]>('/conteudo/noticias')).data,
  salvarNoticia: async (dados: DadosNoticia, id?: string) =>
    id ? (await api.put<NoticiaResponse>(`/conteudo/noticias/${id}`, dados)).data
       : (await api.post<NoticiaResponse>('/conteudo/noticias', dados)).data,
  salvarFoto: async (id: string, arquivo: File) => {
    const form = new FormData()
    form.append('arquivo', arquivo)
    return (await api.put<NoticiaResponse>(`/conteudo/noticias/${id}/imagem`, form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 })).data
  },
  removerFoto: (id: string) => api.delete(`/conteudo/noticias/${id}/imagem`),
  itens: async () => (await api.get<ItemPortal[]>('/conteudo/itens')).data,
  salvarItem: (dados: DadosItem, id?: string) => id ? api.put(`/conteudo/itens/${id}`, dados) : api.post('/conteudo/itens', dados),
  excluirItem: (id: string) => api.delete(`/conteudo/itens/${id}`),
  excluirNoticia: (id: string) => api.delete(`/conteudo/noticias/${id}`),
}
