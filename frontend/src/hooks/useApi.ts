import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  dashboardApi,
  indicadorApi,
  obraApi,
  denunciaApi,
  transparenciaApi,
  noticiaApi,
} from '../services/api'
import type { DenunciaRequest, StatusObra } from '../types'

export function useDashboardSummary(municipioId?: string) {
  return useQuery({
    queryKey: ['dashboard', 'summary', municipioId],
    queryFn: () => dashboardApi.getSummary(municipioId),
  })
}

export function useDashboardIndicadores() {
  return useQuery({
    queryKey: ['dashboard', 'indicadores'],
    queryFn: () => dashboardApi.getIndicadores(),
  })
}

export function useIndicadoresPorCategoria() {
  return useQuery({
    queryKey: ['indicadores', 'categorias'],
    queryFn: () => indicadorApi.getPorCategoria(),
  })
}

export function useIndicadorHistorico(id: string, meses = 12) {
  return useQuery({
    queryKey: ['indicadores', id, 'historico', meses],
    queryFn: () => indicadorApi.getHistorico(id, meses),
    enabled: !!id,
  })
}

export function useObras(municipioId?: string, status?: StatusObra) {
  return useQuery({
    queryKey: ['obras', municipioId, status],
    queryFn: () => obraApi.getAll(municipioId, status),
  })
}

export function useObra(id: string) {
  return useQuery({
    queryKey: ['obras', id],
    queryFn: () => obraApi.getById(id),
    enabled: !!id,
  })
}

export function useDenuncias(municipioId?: string) {
  return useQuery({
    queryKey: ['denuncias', municipioId],
    queryFn: () => denunciaApi.getAll(municipioId),
  })
}

export function useDenunciaByProtocolo(protocolo: string) {
  return useQuery({
    queryKey: ['denuncias', 'protocolo', protocolo],
    queryFn: () => denunciaApi.getByProtocolo(protocolo),
    enabled: protocolo.length > 5,
  })
}

export function useCreateDenuncia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: DenunciaRequest) => denunciaApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['denuncias'] })
    },
  })
}

export function useContratos(municipioId?: string) {
  return useQuery({
    queryKey: ['transparencia', 'contratos', municipioId],
    queryFn: () => transparenciaApi.getContratos(municipioId),
  })
}

export function useDespesas(municipioId?: string) {
  return useQuery({
    queryKey: ['transparencia', 'despesas', municipioId],
    queryFn: () => transparenciaApi.getDespesas(municipioId),
  })
}

export function useReceitas(municipioId?: string) {
  return useQuery({
    queryKey: ['transparencia', 'receitas', municipioId],
    queryFn: () => transparenciaApi.getReceitas(municipioId),
  })
}

export function useNoticias(municipioId?: string) {
  return useQuery({
    queryKey: ['noticias', municipioId],
    queryFn: () => noticiaApi.getAll(municipioId),
  })
}
