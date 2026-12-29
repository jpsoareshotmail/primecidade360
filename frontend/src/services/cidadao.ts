import api from './api'

export interface ContaCidadao {
  nome: string; email: string; cpf: string; dataNascimento: string; telefone?: string
  /** A prefeitura confirmou que a conta é mesmo do dono do CPF. */
  verificado: boolean
  temCadastro: boolean
}
export interface Imposto { id: string; tipo: string; descricao?: string; vencimento?: string; valor: number; status: string; dataPagamento?: string; valorPago?: number }
export interface ImovelCidadao { inscricao: string; tipo?: string; endereco: string; bairro?: string; areaConstruida?: number; valorVenal?: number; iptuAnual?: number; situacao?: string }
export interface Cadastro { nome: string; cpf: string; dataNascimento: string; email: string; telefone: string; aceite: boolean }
export interface ContaVistaPelaPrefeitura {
  id: string; nome: string; email: string; cpf: string; dataNascimento: string; telefone?: string; ativo: boolean
  verificadoEm?: string; criadoEm: string; registroNome?: string; registroNascimento?: string
}

export const contaApi = {
  cadastrar: (dados: Cadastro) => api.post('/auth/cidadao', dados),
  pedirCodigo: (email: string, cidadao: boolean) => api.post('/auth/senha/codigo', { email, cidadao }),
  trocarSenha: (atual: string, nova: string) => api.put('/perfil/senha', { atual, nova }),
  definirSenha: (email: string, codigo: string, senha: string, cidadao: boolean) => api.post('/auth/senha', { email, codigo, senha, cidadao }),
}

export const cidadaoApi = {
  conta: async () => (await api.get<ContaCidadao>('/cidadao')).data,
  mudarTelefone: async (telefone: string) => (await api.put<ContaCidadao>('/cidadao/telefone', { telefone })).data,
  impostos: async () => (await api.get<Imposto[]>('/cidadao/impostos')).data,
  imoveis: async () => (await api.get<ImovelCidadao[]>('/cidadao/imoveis')).data,
}

export const contasCidadaoApi = {
  listar: async (busca: string, pendentes: boolean, page: number) =>
    (await api.get<{ content: ContaVistaPelaPrefeitura[]; totalElements: number; totalPages: number }>('/contas-cidadao', { params: { busca, pendentes, page } })).data,
  verificar: (id: string) => api.post(`/contas-cidadao/${id}/verificacao`),
  desfazer: (id: string) => api.delete(`/contas-cidadao/${id}/verificacao`),
  mudarAcesso: (id: string, ativo: boolean) => api.put(`/contas-cidadao/${id}/acesso`, null, { params: { ativo } }),
}

export function mascaraCpf(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11)
  return d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3}\.\d{3})(\d)/, '$1.$2').replace(/^(\d{3}\.\d{3}\.\d{3})(\d)/, '$1-$2')
}
export const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
