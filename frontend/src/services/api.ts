import axios from 'axios'
import type {
  LoginRequest,
  LoginResponse,
  DashboardSummary,
  IndicadorCategoriaResponse,
  ValorIndicadorResponse,
  ObraResponse,
  ContratoResponse,
  DespesaResponse,
  ReceitaResponse,
  NoticiaResponse,
  StatusObra,
  RegistroModulo,
  RegistroModuloRequest,
} from '../types'

// Axios instance
const api = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('primecidade360_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/** Disparado quando uma consulta falha, para o Layout avisar que há dados faltando. */
export const EVENTO_FALHA_API = 'cidade360:falha-api'

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const rotaDeLogin = error.config?.url?.startsWith('/auth/')
    if (status === 401 && !rotaDeLogin) {
      const tinhaSessao = !!localStorage.getItem('primecidade360_token')
      localStorage.removeItem('primecidade360_token')
      localStorage.removeItem('primecidade360_user')
      if (window.location.pathname.startsWith('/administracao')) window.location.href = '/administracao?sessao=expirada'
      else if (window.location.pathname.startsWith('/cidadao/')) window.location.href = '/cidadao?sessao=expirada'
      else if (tinhaSessao) window.location.reload() // no site, o visitante continua sem login
    } else if (error.config?.method === 'get' && status !== 404 && !error.config.url?.includes('/consulta/')) {
      window.dispatchEvent(new Event(EVENTO_FALHA_API))
    }
    return Promise.reject(error)
  }
)

// ============================================================
// API functions
// ============================================================
export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', data)
    return response.data
  },
}

export const dashboardApi = {
  getSummary: async (municipioId: string) =>
    (await api.get<DashboardSummary>(`/dashboard/summary?municipioId=${municipioId}`)).data,
  getIndicadores: async (municipioId: string) =>
    (await api.get<IndicadorCategoriaResponse[]>(`/dashboard/indicadores?municipioId=${municipioId}`)).data,
}

export const indicadorApi = {
  getPorCategoria: async (municipioId: string) =>
    (await api.get<IndicadorCategoriaResponse[]>(`/indicadores/categorias?municipioId=${municipioId}`)).data,
  getHistorico: async (id: string, municipioId: string, meses = 12) =>
    (await api.get<ValorIndicadorResponse[]>(`/indicadores/${id}/valores?municipioId=${municipioId}&meses=${meses}`)).data,
}

export const obraApi = {
  getAll: async (municipioId: string, status?: StatusObra) =>
    (await api.get<ObraResponse[]>(`/obras?municipioId=${municipioId}${status ? `&status=${status}` : ''}`)).data,
  getById: async (id: string) =>
    (await api.get<ObraResponse>(`/obras/${id}`)).data,
}

export const transparenciaApi = {
  getContratos: async (municipioId: string) =>
    (await api.get<ContratoResponse[]>(`/transparencia/contratos?municipioId=${municipioId}`)).data,
  getDespesas: async (municipioId: string) =>
    (await api.get<DespesaResponse[]>(`/transparencia/despesas?municipioId=${municipioId}`)).data,
  getReceitas: async (municipioId: string) =>
    (await api.get<ReceitaResponse[]>(`/transparencia/receitas?municipioId=${municipioId}`)).data,
}

export const noticiaApi = {
  getAll: async (municipioId: string) =>
    (await api.get<NoticiaResponse[]>(`/noticias?municipioId=${municipioId}`)).data,
}

export const moduloApi = {
  listar: (municipioId: string, modulo: string, funcionalidade: string) =>
    api.get<RegistroModulo[]>(
      `/modulos?municipioId=${municipioId}&modulo=${modulo}&funcionalidade=${funcionalidade}`
    ).then(r => r.data),

  stats: (municipioId: string, modulo: string): Promise<Record<string, number>> =>
    api.get<Record<string, number>>(
      `/modulos/stats?municipioId=${municipioId}&modulo=${modulo}`
    ).then(r => r.data).catch(() => ({})),

  criar: (data: RegistroModuloRequest) =>
    api.post<RegistroModulo>('/modulos', data).then(r => r.data),

  atualizar: (id: string, data: RegistroModuloRequest) =>
    api.put<RegistroModulo>(`/modulos/${id}`, data).then(r => r.data),

  remover: (id: string) =>
    api.delete(`/modulos/${id}`),
}

/** Baixa um arquivo protegido: window.open não enviaria o token de acesso. */
export async function baixarArquivo(url: string, nomeArquivo: string, headers: Record<string, string> = {}): Promise<void> {
  try {
    const { data } = await api.get<Blob>(url, { responseType: 'blob', timeout: 60000, headers })
    const href = URL.createObjectURL(data)
    const link = document.createElement('a')
    link.href = href
    link.download = nomeArquivo
    link.click()
    URL.revokeObjectURL(href)
  } catch {
    window.alert('Não foi possível baixar o arquivo. Tente novamente.')
  }
}

export const baixarCsv = (url: string, nomeArquivo: string) => baixarArquivo(url, nomeArquivo)

export default api
