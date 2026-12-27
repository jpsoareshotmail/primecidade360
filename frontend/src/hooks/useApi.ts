import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  dashboardApi,
  indicadorApi,
  obraApi,
  denunciaApi,
  transparenciaApi,
  noticiaApi,
  mockIndicadores,
  generateMockHistorico,
} from '../services/api'
import { useAuth } from '../context/AuthContext'
import type { DenunciaRequest, StatusObra } from '../types'

const DEMO_MUNICIPIO_ID = '11111111-0000-0000-0000-000000000001'

function useMunicipioId() {
  const { user } = useAuth()
  return user?.municipioId ?? DEMO_MUNICIPIO_ID
}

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
  const isDemo = municipioId === DEMO_MUNICIPIO_ID
  return useQuery({
    queryKey: ['indicadores', 'categorias', municipioId],
    queryFn: () => indicadorApi.getPorCategoria(municipioId),
    placeholderData: isDemo ? mockIndicadores : undefined,
  })
}

export function useIndicadorHistorico(id: string, meses = 12) {
  const municipioId = useMunicipioId()
  const isDemo = municipioId === DEMO_MUNICIPIO_ID
  return useQuery({
    queryKey: ['indicadores', id, 'historico', municipioId, meses],
    queryFn: () => indicadorApi.getHistorico(id, municipioId, meses),
    enabled: !!id,
    placeholderData: isDemo ? () => generateMockHistorico(id) : undefined,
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

export function useDenuncias() {
  const municipioId = useMunicipioId()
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
  const municipioId = useMunicipioId()
  return useMutation({
    mutationFn: (data: DenunciaRequest) => denunciaApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['denuncias', municipioId] })
    },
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
