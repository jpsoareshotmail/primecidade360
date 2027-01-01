import { lazy, Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import BarraAcessibilidade from '../components/layout/BarraAcessibilidade'
import FiltrosMapa from '../components/ui/FiltrosMapa'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import BuscaEndereco from '../components/ui/BuscaEndereco'
import PainelCidade from '../components/ui/PainelCidade'
import { Aviso } from '../components/ui/AtendimentoPartes'
import type { Local } from '../services/enderecos'
import { SEM_FILTRO, filtrando, mapaPublicoApi, type Construcao, type ConstrucoesNaVista } from '../services/medicoes'

const MapaImoveis = lazy(() => import('../components/ui/MapaImoveis'))

/** Mapa aberto em /mapadoiptu, sem login e separado do site: nenhuma página leva a ele. Mostra só os contornos públicos, de qualquer cidade carregada. */
export default function MapaPublico() {
  const [parametros, setParametros] = useSearchParams()
  const [vista, setVista] = useState<ConstrucoesNaVista>()
  const [construcao, setConstrucao] = useState<Construcao>()
  const [filtro, setFiltro] = useState(SEM_FILTRO)
  const [local, setLocal] = useState<Local>()
  const cidades = useQuery({ queryKey: ['mapa-publico', 'cidades'], queryFn: mapaPublicoApi.cidades })
  const cidade = cidades.data?.find(c => c.ibge === parametros.get('cidade')) ?? cidades.data?.[0]
  const resumo = useQuery({ queryKey: ['mapa-publico', 'resumo', cidade?.ibge], queryFn: () => mapaPublicoApi.resumo(cidade!.ibge), enabled: !!cidade })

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
          <div className="w-full lg:w-96"><BuscaEndereco key={cidade.ibge} ibge={cidade.ibge} cidade={`${cidade.nome} ${cidade.estado}`} onEscolher={l => setLocal({ ...l })} /></div>
          <div className="w-full sm:w-56 flex-shrink-0"><label className="label" htmlFor="cidade">Cidade</label>
          <select id="cidade" className="input !text-base bg-white" value={cidade?.ibge} onChange={e => { setConstrucao(undefined); setLocal(undefined); setFiltro(SEM_FILTRO); setParametros({ cidade: e.target.value }, { replace: true }) }}>
            {cidades.data!.map(c => <option key={c.ibge} value={c.ibge}>{c.nome} - {c.estado}</option>)}
          </select></div>
        </div>}
      </header>
      <main id="conteudo" className="flex-1 min-h-0 p-4 sm:p-6">
        {(cidades.isLoading || resumo.isLoading) && <LoadingSpinner size="sm" />}
        {(cidades.isError || resumo.isError) && <Aviso>Não foi possível carregar o mapa. Atualize a página.</Aviso>}
        {cidades.data?.length === 0 && <p className="card text-slate-600">Ainda não há cidades no mapa.</p>}
        {cidade && resumo.data && <div className="grid gap-4 lg:h-full lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex flex-col gap-3 min-h-0">
          <FiltrosMapa novas={resumo.data.novas > 0} filtro={filtro} onMudar={f => { setFiltro(f); setConstrucao(undefined) }} />
          <div className="flex-1 min-h-0"><Suspense fallback={<LoadingSpinner size="sm" />}>
            <MapaImoveis ibge={cidade.ibge} limites={resumo.data.limites} centro={resumo.data.centro} cidade grupo="" onEscolher={() => {}}
              construcao={construcao?.id} onConstrucao={setConstrucao} onVista={setVista} local={local} filtro={filtro} />
          </Suspense></div>
          </div>
          <div className="lg:overflow-y-auto space-y-4">
            <PainelCidade cidade={resumo.data} vista={vista} construcao={construcao} filtrado={filtrando(filtro)} />
            <p className="text-sm text-slate-600">O mapa não mostra proprietários nem dados do cadastro.</p>
          </div>
        </div>}
      </main>
    </div>
  )
}
