import { useQuery } from '@tanstack/react-query'
import { portalApi } from '../services/portal'

/** Serviços, agenda, telefones, publicações, perguntas e vagas do site. */
export function useItensPortal() {
  // staleTime 0: o que o administrador publica aparece no próximo acesso
  const { data = [], isLoading } = useQuery({ queryKey: ['itens'], queryFn: portalApi.itens, staleTime: 0 })
  return {
    isLoading,
    servicos: data.filter(i => i.tipo === 'SERVICO'),
    eventos: data.filter(i => i.tipo === 'EVENTO'),
    telefones: data.filter(i => i.tipo === 'TELEFONE'),
    publicacoes: data.filter(i => i.tipo === 'PUBLICACAO'),
    perguntas: data.filter(i => i.tipo === 'PERGUNTA'),
    vagas: data.filter(i => i.tipo === 'VAGA'),
  }
}
