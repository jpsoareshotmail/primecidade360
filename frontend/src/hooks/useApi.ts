import { useQuery } from '@tanstack/react-query'
import {
  dashboardApi,
  indicadorApi,
  obraApi,
  transparenciaApi,
  noticiaApi,
} from '../services/api'
import { atendimentoApi } from '../services/atendimento'
import { useCidade } from '../context/CidadeContext'
import type { StatusObra } from '../types'

const useMunicipioId = () => useCidade().municipioId

export function useDashboardSummary() {
  const municipioId = useMunicipioId()
  return useQuery({
    queryKey: ['dashboard', 'summary', municipioId],
    queryFn: () => dashboardApi.getSummary(municipioId),
  })
}

export function useDashboardIndicadores() {
  const municipioId = useMunicipioId()
  return useQuery({
    queryKey: ['dashboard', 'indicadores', municipioId],
    queryFn: () => dashboardApi.getIndicadores(municipioId),
  })
}

export function useIndicadoresPorCategoria() {
  const municipioId = useMunicipioId()
  return useQuery({
    queryKey: ['indicadores', 'categorias', municipioId],
    queryFn: () => indicadorApi.getPorCategoria(municipioId),
  })
}

export function useIndicadorHistorico(id: string, meses = 12) {
  const municipioId = useMunicipioId()
  return useQuery({
    queryKey: ['indicadores', id, 'historico', municipioId, meses],
    queryFn: () => indicadorApi.getHistorico(id, municipioId, meses),
    enabled: !!id,
  })
}

export function useObras(status?: StatusObra) {
  const municipioId = useMunicipioId()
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

export function useResumoAtendimentos() {
  const municipioId = useMunicipioId()
  return useQuery({
    queryKey: ['atendimentos', 'resumo', municipioId],
    queryFn: () => atendimentoApi.resumo(municipioId),
  })
}

export function useContratos() {
  const municipioId = useMunicipioId()
  return useQuery({
    queryKey: ['transparencia', 'contratos', municipioId],
    queryFn: () => transparenciaApi.getContratos(municipioId),
  })
}

export function useDespesas() {
  const municipioId = useMunicipioId()
  return useQuery({
    queryKey: ['transparencia', 'despesas', municipioId],
    queryFn: () => transparenciaApi.getDespesas(municipioId),
  })
}

export function useReceitas() {
  const municipioId = useMunicipioId()
  return useQuery({
    queryKey: ['transparencia', 'receitas', municipioId],
    queryFn: () => transparenciaApi.getReceitas(municipioId),
  })
}

export function useNoticias() {
  const municipioId = useMunicipioId()
  return useQuery({
    queryKey: ['noticias', municipioId],
    queryFn: () => noticiaApi.getAll(municipioId),
  })
}
