import api from './api'

export interface MensagemChat { id: string; daPrefeitura: boolean; autor?: string; texto: string; criadoEm: string }
export interface Conversa { id: string; nome: string; texto: string; daPrefeitura: boolean; em: string; novas: number }

export const chatApi = {
  minha: async () => (await api.get<MensagemChat[]>('/cidadao/chat')).data,
  minhasNovas: async () => (await api.get<number>('/cidadao/chat/novas')).data,
  perguntar: (texto: string) => api.post('/cidadao/chat', { texto }),
  conversas: async (busca: string, page: number) =>
    (await api.get<{ content: Conversa[]; totalPages: number }>('/conversas', { params: { busca, page } })).data,
  comNovas: async () => (await api.get<number>('/conversas/novas')).data,
  abrir: async (id: string) => (await api.get<MensagemChat[]>(`/conversas/${id}`)).data,
  responder: (id: string, texto: string) => api.post(`/conversas/${id}`, { texto }),
}
