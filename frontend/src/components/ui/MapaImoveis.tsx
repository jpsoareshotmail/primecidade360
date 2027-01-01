import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { Home, LocateFixed } from 'lucide-react'
import type { MultiPolygon, Polygon } from 'geojson'
import { ZOOM_NA_HORA, construcaoDoPonto, construcoesNaHora } from '../../services/mapaBrasil'
import type { Local } from '../../services/enderecos'
import { CONFIAVEL, COR_NOVA, GRUPOS, SEM_FILTRO, areaTotal, mapaPublicoApi, medicoesApi, type Construcao, type ConstrucoesNaVista, type Filtro, type Grupo, type Limites } from '../../services/medicoes'

const ZOOM_MINIMO = 15
/** Cada construção aparece separada, com o nome das ruas. */
const ZOOM_RUAS = 17

/** Escala de um tom só: quanto mais escuro, mais construções. */
const DENSIDADE = ['#8fb4d6', '#5a8fbf', '#3571a8', '#184e85', '#081f3a']

/** `duvida`: há outra construção quase à mesma distância do ponto. */
export interface EnderecoAchado { nome: string; duvida: boolean }

/** O Leaflet pode deixar uma pintura agendada para depois de o mapa fechar, e ela falharia sem a tela. */
const Tela = L.Canvas.extend({
  _redraw(this: { _ctx?: unknown }) {
    if (this._ctx) (L.Canvas.prototype as unknown as { _redraw: () => void })._redraw.call(this)
  },
}) as unknown as new () => L.Canvas

/** Carregado só na tela do mapa, para não pesar no site. */
export default function MapaImoveis({ ibge, limites, centro, cidade, grupo, selecionado, alvo, onEscolher, construcao, onConstrucao, onVista, local, filtro = SEM_FILTRO, limite }: {
  /** Limite da cidade que não está no nosso banco: as construções são lidas na hora, do arquivo público do Brasil. */
  limite?: Polygon | MultiPolygon
  filtro?: Filtro
  /** Endereço achado na busca. Um objeto novo, mesmo igual, volta o mapa para ele. */
  local?: Local
  /** Mapa aberto: usa só os dados públicos desta cidade. */
  ibge?: string
  limites: number[]; centro: number[]
  /** Mostra todas as construções vistas por satélite, além dos imóveis já comparados. */
  cidade: boolean; construcao?: string; /** Com `endereco`, foi achada pela busca, e não tocada no mapa. */ onConstrucao: (c: Construcao, endereco?: EnderecoAchado) => void; onVista: (v?: ConstrucoesNaVista) => void
  grupo: Grupo | ''; selecionado?: string; alvo?: { id: string; latitude: number; longitude: number }; onEscolher: (id: string) => void
}) {
  const caixa = useRef<HTMLDivElement>(null)
  const mapa = useRef<L.Map>()
  const camada = useRef<L.LayerGroup>()
  const fundo = useRef<L.LayerGroup>()
  const eu = useRef<L.CircleMarker>()
  const achado = useRef<L.CircleMarker>()
  /** Endereço que ainda espera as construções em volta dele. */
  const procurando = useRef<Local>()
  const escolher = useRef(onEscolher)
  escolher.current = onEscolher
  const escolherConstrucao = useRef(onConstrucao)
  escolherConstrucao.current = onConstrucao
  const [vista, setVista] = useState<Limites | null>(null)
  const [longe, setLonge] = useState(false)
  const [zoom, setZoom] = useState(ZOOM_RUAS)
  const naHora = !!limite
  const afastado = naHora && zoom < ZOOM_NA_HORA
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    const m = L.map(caixa.current!, { renderer: new Tela(), maxZoom: 20 })
    m.attributionControl.setPrefix(false)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 20, maxNativeZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
    }).addTo(m)
    fundo.current = L.layerGroup().addTo(m)
    camada.current = L.layerGroup().addTo(m)
    const mover = () => {
      const b = m.getBounds()
      setLonge(m.getZoom() < ZOOM_MINIMO)
      setZoom(m.getZoom())
      setVista({ sul: b.getSouth(), oeste: b.getWest(), norte: b.getNorth(), leste: b.getEast() })
    }
    m.on('moveend', mover)
    mapa.current = m
    // A tela muda de tamanho ao girar o celular
    const tamanho = new ResizeObserver(() => m.invalidateSize())
    tamanho.observe(caixa.current!)
    return () => {
      tamanho.disconnect()
      m.stop()
      m.remove()
      mapa.current = undefined
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Ao abrir ou trocar de cidade, começa no centro, já vendo as construções. O bairro comparado cabe inteiro
  const [sul, oeste, norte, leste] = limites
  useEffect(() => {
    if (cidade && centro.length === 2) mapa.current?.setView([centro[0], centro[1]], ZOOM_RUAS, { animate: false })
    else mapa.current?.fitBounds([[sul, oeste], [norte, leste]], { animate: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sul, oeste, norte, leste])

  useEffect(() => {
    const m = mapa.current
    if (!m) return
    const google = '<a href="https://sites.research.google/gr/open-buildings/" target="_blank" rel="noreferrer">Google Open Buildings</a>'
    const credito = naHora
      ? `Construções: ${google}, por <a href="https://source.coop/vida/google-microsoft-osm-open-buildings" target="_blank" rel="noreferrer">VIDA</a> (ODbL) · Endereços e limite: IBGE`
      : `Construções: ${google} (CC BY 4.0) · Endereços: IBGE, Censo 2022`
    m.attributionControl.addAttribution(credito)
    const borda = limite && L.geoJSON(limite, { interactive: false, style: { color: '#081f3a', weight: 2, dashArray: '6 6', fill: false } }).addTo(m)
    return () => {
      // Ao sair da tela o mapa já foi removido
      if (mapa.current !== m) return
      m.attributionControl.removeAttribution(credito)
      borda?.remove()
    }
  }, [limite, naHora])

  const todas = useQuery({ queryKey: ['construcoes', ibge, vista, filtro], queryFn: () => limite ? construcoesNaHora(limite, vista!, filtro) : ibge ? mapaPublicoApi.construcoes(ibge, vista!, filtro) : medicoesApi.construcoes(vista!, filtro), enabled: cidade && !!vista && !afastado, placeholderData: keepPreviousData })
  const vistas = cidade && !afastado ? todas.data : undefined
  const avisarVista = useRef(onVista)
  avisarVista.current = onVista
  useEffect(() => { avisarVista.current(vistas) }, [vistas])

  useEffect(() => {
    const grupos = fundo.current
    if (!grupos) return
    grupos.clearLayers()
    if (!vistas) return
    for (const c of vistas.construcoes) {
      const marcada = c.id === construcao
      const nova = !!c.apareceuEm
      if (longe) {
        // De longe o contorno some; o ponto mostra onde estão as que passaram no filtro
        const meio = L.geoJSON(c.contorno).getBounds().getCenter()
        L.circleMarker(meio, { radius: marcada ? 7 : 5, color: '#fff', weight: 1, fillColor: marcada ? '#081f3a' : nova ? COR_NOVA : '#184e85', fillOpacity: 0.9 })
          .on('click', () => { escolherConstrucao.current(c); mapa.current?.setView(meio, 18, { animate: false }) }).addTo(grupos)
        continue
      }
      L.geoJSON(c.contorno, { style: { color: marcada ? '#081f3a' : nova ? COR_NOVA : '#3571a8', weight: marcada ? 4 : 1, dashArray: c.confianca < CONFIAVEL ? '3 3' : undefined, fillColor: nova ? COR_NOVA : '#5a8fbf', fillOpacity: c.confianca < CONFIAVEL ? 0.2 : 0.55 } })
        .on('click', () => escolherConstrucao.current(c)).addTo(grupos)
    }
    const maior = Math.max(...vistas.celulas.map(c => c.total), 1)
    for (const c of vistas.celulas) {
      const nivel = Math.min(DENSIDADE.length - 1, Math.floor(Math.sqrt(c.total / maior) * DENSIDADE.length))
      const quadro = L.latLngBounds([c.latitude, c.longitude], [c.latitude + vistas.passo, c.longitude + vistas.passo])
      L.rectangle(quadro, { stroke: false, fillColor: DENSIDADE[nivel], fillOpacity: 0.4 })
        .bindTooltip(`${c.total.toLocaleString('pt-BR')} construções · ${areaTotal(c.area)}`)
        .on('click', () => mapa.current?.setView(quadro.getCenter(), ZOOM_RUAS, { animate: false })).addTo(grupos)
    }
  }, [vistas, construcao, longe])

  const { data, isError } = useQuery({ queryKey: ['medicoes', 'mapa', vista], queryFn: () => medicoesApi.mapa(vista!), enabled: !ibge && !!vista && !longe, placeholderData: keepPreviousData })

  useEffect(() => {
    const grupos = camada.current
    if (!grupos) return
    grupos.clearLayers()
    if (longe) return
    for (const i of data ?? []) {
      const marcado = i.id === selecionado
      const ativo = !grupo || i.grupo === grupo || marcado
      const cor = ativo ? GRUPOS[i.grupo].cor : '#94a3b8'
      const abrir = () => escolher.current(i.id)
      if (i.lote) L.geoJSON(i.lote, { style: { color: marcado ? '#081f3a' : cor, weight: marcado ? 4 : 1, fillColor: cor, fillOpacity: marcado ? 0.2 : 0.06 } }).on('click', abrir).addTo(grupos)
      L.geoJSON(i.construcoes, { style: { color: cor, weight: 1, fillColor: cor, fillOpacity: ativo ? 0.6 : 0.15 } }).on('click', abrir).addTo(grupos)
    }
  }, [data, longe, grupo, selecionado])

  useEffect(() => {
    if (alvo && mapa.current) mapa.current.setView([alvo.latitude, alvo.longitude], Math.max(mapa.current.getZoom(), 19), { animate: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alvo?.id])

  useEffect(() => {
    achado.current?.remove()
    achado.current = undefined
    procurando.current = local?.exato ? local : undefined
    setAviso('')
    if (!local || !mapa.current) return
    const ponto: L.LatLngTuple = [local.lat, local.lng]
    const nome = document.createElement('span')
    nome.textContent = local.nome
    achado.current = L.circleMarker(ponto, { radius: 9, color: '#fff', weight: 3, fillColor: '#b91c1c', fillOpacity: 1, interactive: false }).addTo(mapa.current)
      .bindTooltip(nome, { permanent: true, direction: 'top', offset: [0, -10] })
    mapa.current.setView(ponto, local.zoom, { animate: false })
  }, [local])

  const carregada = !!vistas && !todas.isPlaceholderData
  useEffect(() => {
    const l = procurando.current
    const folga = 0.0003
    if (!l || !carregada || !vista || vistas.celulas.length) return
    if (l.lat - folga < vista.sul || l.lat + folga > vista.norte || l.lng - folga < vista.oeste || l.lng + folga > vista.leste) return
    procurando.current = undefined
    const c = construcaoDoPonto(vistas.construcoes, l.lat, l.lng)
    if (c) escolherConstrucao.current(c.construcao, { nome: l.nome, duvida: c.duvida })
    else setAviso('Não há construção a menos de 30 metros do ponto deste endereço.')
  }, [carregada, vistas, vista, local])

  const ondeEstou = () => {
    setAviso('')
    if (!navigator.geolocation) return setAviso('Este aparelho não informa a localização.')
    navigator.geolocation.getCurrentPosition(p => {
      const ponto: L.LatLngTuple = [p.coords.latitude, p.coords.longitude]
      eu.current?.remove()
      eu.current = L.circleMarker(ponto, { radius: 8, color: '#fff', weight: 3, fillColor: '#184e85', fillOpacity: 1 }).addTo(mapa.current!)
      mapa.current!.setView(ponto, 19)
    }, () => setAviso('Permita o acesso à localização para usar este botão.'), { enableHighAccuracy: true, timeout: 15000 })
  }

  const mensagem = aviso || (afastado ? 'Aproxime o mapa para ver as construções.' : naHora && todas.isFetching ? 'Carregando construções…' : isError || (cidade && todas.isError) ? 'O mapa não carregou por inteiro. Mova o mapa para tentar de novo.' : longe && !cidade ? 'Aproxime o mapa para ver os imóveis.' : '')
  return (
    <div className="relative isolate h-[45vh] lg:h-full min-h-[18rem] border border-slate-200 rounded-lg overflow-hidden">
      <div ref={caixa} className="absolute inset-0" role="application" aria-label={cidade ? 'Mapa das construções. Os totais estão no painel ao lado.' : 'Mapa dos imóveis. Os mesmos imóveis estão na lista ao lado.'} />
      <div className="absolute top-3 right-3 z-[1000] flex flex-col items-end gap-2">
        {centro.length === 2 && <button type="button" onClick={() => mapa.current?.setView([centro[0], centro[1]], ZOOM_RUAS, { animate: false })} className="btn-secondary !px-3 flex items-center gap-2 text-sm shadow-card"><Home size={16} /> Centro da cidade</button>}
        <button type="button" onClick={ondeEstou} className="btn-secondary !px-3 flex items-center gap-2 text-sm shadow-card"><LocateFixed size={16} /> Onde estou</button>
      </div>
      {mensagem && <p role="status" className="absolute bottom-8 left-3 right-3 z-[1000] bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm">{mensagem}</p>}
    </div>
  )
}
