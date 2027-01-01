import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import BarraAcessibilidade from '../components/layout/BarraAcessibilidade'
import FiltrosMapa from '../components/ui/FiltrosMapa'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import BuscaEndereco from '../components/ui/BuscaEndereco'
import EscolhaCidade from '../components/ui/EscolhaCidade'
import PainelCidade from '../components/ui/PainelCidade'
import { Aviso } from '../components/ui/AtendimentoPartes'
import type { EnderecoAchado } from '../components/ui/MapaImoveis'
import type { Local } from '../services/enderecos'
import { carregarLimite, carregarMunicipios, type CidadeDoMapa } from '../services/mapaBrasil'
import { SEM_FILTRO, filtrando, mapaPublicoApi, type Construcao, type ConstrucoesNaVista } from '../services/medicoes'

const MapaImoveis = lazy(() => import('../components/ui/MapaImoveis'))

/** Mapa aberto em /mapadoiptu, sem login e separado do site: nenhuma página leva a ele. Mostra só os contornos públicos, de qualquer cidade do Brasil. */
export default function MapaPublico() {
  const [parametros, setParametros] = useSearchParams()
  const [vista, setVista] = useState<ConstrucoesNaVista>()
  const [construcao, setConstrucao] = useState<Construcao>()
  const [filtro, setFiltro] = useState(SEM_FILTRO)
  const [endereco, setEndereco] = useState<EnderecoAchado>()
  const [local, setLocal] = useState<Local>()
  const cidades = useQuery({ queryKey: ['mapa-publico', 'cidades'], queryFn: mapaPublicoApi.cidades })
  const municipios = useQuery({ queryKey: ['municipios'], queryFn: carregarMunicipios, staleTime: Infinity })
  const todas = useMemo<CidadeDoMapa[]>(() => {
    const completas = (cidades.data ?? []).map(c => ({ ...c, completa: true }))
    return [...completas, ...(municipios.data ?? []).filter(m => !completas.some(c => c.ibge === m.ibge))]
  }, [cidades.data, municipios.data])
  const pedida = parametros.get('cidade')
  const achada = todas.find(c => c.ibge === pedida)
  // Espera as duas listas antes de trocar a cidade do endereço por outra
  const carregando = cidades.isLoading || (!achada && !!pedida && municipios.isLoading)
  const cidade = carregando ? undefined : achada ?? todas[0]
  const resumo = useQuery({ queryKey: ['mapa-publico', 'resumo', cidade?.ibge], queryFn: () => mapaPublicoApi.resumo(cidade!.ibge), enabled: !!cidade?.completa })
  const limite = useQuery({ queryKey: ['mapa-publico', 'limite', cidade?.ibge], queryFn: () => carregarLimite(cidade!.ibge), enabled: !!cidade && !cidade.completa, staleTime: Infinity })
  const dados = cidade?.completa ? resumo.data : undefined
  const contorno = cidade && !cidade.completa ? limite.data : undefined
  // Muda a cada cidade: é o que leva o mapa até ela
  const [lat, lng] = cidade?.centro ?? [0, 0]
  const limites = dados?.limites ?? [lat - 0.05, lng - 0.05, lat + 0.05, lng + 0.05]

  useEffect(() => {
    const anterior = document.title
    document.title = cidade ? `Mapa do IPTU - ${cidade.nome}` : 'Mapa do IPTU'
    return () => { document.title = anterior }
  }, [cidade])

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-bg-page">
      <BarraAcessibilidade aviso="Demonstração. Este não é um site oficial de prefeitura." />
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-primary-900">Mapa do IPTU</h1>
          <p className="text-slate-600">Todas as construções da cidade vistas por satélite, com a área de cada telhado.</p>
        </div>
        {cidade && <div className="w-full lg:w-auto flex flex-wrap sm:flex-nowrap gap-4">
          <div className="w-full sm:w-72 flex-shrink-0"><EscolhaCidade cidades={todas} cidade={cidade}
            onEscolher={c => { setConstrucao(undefined); setVista(undefined); setLocal(undefined); setFiltro(SEM_FILTRO); setParametros({ cidade: c.ibge }, { replace: true }) }} /></div>
          <div className="w-full lg:w-96"><BuscaEndereco key={cidade.ibge} ibge={cidade.ibge} cidade={`${cidade.nome} ${cidade.estado}`} onEscolher={l => { setConstrucao(undefined); if (l.exato) setFiltro(SEM_FILTRO); setLocal({ ...l }) }} /></div>
        </div>}
      </header>
      <main id="conteudo" className="flex-1 min-h-0 p-4 sm:p-6">
        {(carregando || resumo.isLoading || limite.isLoading) && <LoadingSpinner size="sm" />}
        {((cidades.isError && !cidade) || resumo.isError || limite.isError) && <Aviso>Não foi possível carregar o mapa. Atualize a página.</Aviso>}
        {!carregando && !cidade && !cidades.isError && <p className="card text-slate-600">Ainda não há cidades no mapa.</p>}
        {cidade && (dados || contorno) && <div className="grid gap-4 lg:h-full lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex flex-col gap-3 min-h-0">
          <FiltrosMapa novas={!!dados?.novas} filtro={filtro} onMudar={f => { setFiltro(f); setConstrucao(undefined) }} />
          <div className="flex-1 min-h-0"><Suspense fallback={<LoadingSpinner size="sm" />}>
            <MapaImoveis ibge={cidade.ibge} limite={contorno} limites={limites} centro={dados?.centro ?? [lat, lng]} cidade grupo="" onEscolher={() => {}}
              construcao={construcao?.id} onConstrucao={(c, e) => { setConstrucao(c); setEndereco(e) }} onVista={setVista} local={local} filtro={filtro} />
          </Suspense></div>
          </div>
          <div className="lg:overflow-y-auto space-y-4">
            <PainelCidade cidade={dados} vista={vista} construcao={construcao} endereco={endereco} filtrado={filtrando(filtro)} />
            <p className="text-sm text-slate-600">O mapa não mostra proprietários nem dados do cadastro.</p>
          </div>
        </div>}
      </main>
      <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 py-2 text-center text-xs text-slate-600">
        © 2026 <a href="https://www.primety.com.br" target="_blank" rel="noopener" className="underline hover:text-primary-800">Primety Inovações Tecnológicas</a>. Todos os direitos reservados.
      </footer>
    </div>
  )
}
