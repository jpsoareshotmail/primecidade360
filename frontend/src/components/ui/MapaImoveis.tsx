import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { LocateFixed } from 'lucide-react'
import { GRUPOS, medicoesApi, type Grupo, type Limites } from '../../services/medicoes'

const ZOOM_MINIMO = 15

/** Carregado só na tela do mapa, para não pesar no site. */
export default function MapaImoveis({ limites, grupo, selecionado, alvo, onEscolher }: {
  limites: number[]; grupo: Grupo | ''; selecionado?: string; alvo?: { id: string; latitude: number; longitude: number }; onEscolher: (id: string) => void
}) {
  const caixa = useRef<HTMLDivElement>(null)
  const mapa = useRef<L.Map>()
  const camada = useRef<L.LayerGroup>()
  const eu = useRef<L.CircleMarker>()
  const escolher = useRef(onEscolher)
  escolher.current = onEscolher
  const [vista, setVista] = useState<Limites | null>(null)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    const m = L.map(caixa.current!, { preferCanvas: true, maxZoom: 20 })
    m.attributionControl.setPrefix(false)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 20, maxNativeZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · Construções: <a href="https://sites.research.google/gr/open-buildings/" target="_blank" rel="noreferrer">Google Open Buildings</a> (CC BY 4.0)',
    }).addTo(m)
    camada.current = L.layerGroup().addTo(m)
    const mover = () => {
      const b = m.getBounds().pad(0.1)
      setVista(m.getZoom() < ZOOM_MINIMO ? null : { sul: b.getSouth(), oeste: b.getWest(), norte: b.getNorth(), leste: b.getEast() })
    }
    m.on('moveend', mover)
    const [sul, oeste, norte, leste] = limites
    m.fitBounds([[sul, oeste], [norte, leste]], { animate: false })
    mapa.current = m
    // A tela muda de tamanho ao girar o celular
    const tamanho = new ResizeObserver(() => m.invalidateSize())
    tamanho.observe(caixa.current!)
    return () => { tamanho.disconnect(); m.stop(); m.remove() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { data, isError } = useQuery({ queryKey: ['medicoes', 'mapa', vista], queryFn: () => medicoesApi.mapa(vista!), enabled: !!vista, placeholderData: keepPreviousData })

  useEffect(() => {
    const grupos = camada.current
    if (!grupos) return
    grupos.clearLayers()
    if (!vista) return
    for (const i of data ?? []) {
      const marcado = i.id === selecionado
      const ativo = !grupo || i.grupo === grupo || marcado
      const cor = ativo ? GRUPOS[i.grupo].cor : '#94a3b8'
      const abrir = () => escolher.current(i.id)
      if (i.lote) L.geoJSON(i.lote, { style: { color: marcado ? '#081f3a' : cor, weight: marcado ? 4 : 1, fillColor: cor, fillOpacity: marcado ? 0.2 : 0.06 } }).on('click', abrir).addTo(grupos)
      L.geoJSON(i.construcoes, { style: { color: cor, weight: 1, fillColor: cor, fillOpacity: ativo ? 0.6 : 0.15 } }).on('click', abrir).addTo(grupos)
    }
  }, [data, vista, grupo, selecionado])

  useEffect(() => {
    if (alvo && mapa.current) mapa.current.setView([alvo.latitude, alvo.longitude], Math.max(mapa.current.getZoom(), 19), { animate: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alvo?.id])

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

  const mensagem = aviso || (isError ? 'Os imóveis não carregaram. Mova o mapa para tentar de novo.' : !vista ? 'Aproxime o mapa para ver os imóveis.' : '')
  return (
    <div className="relative isolate h-[45vh] lg:h-full min-h-[18rem] border border-slate-200 rounded-lg overflow-hidden">
      <div ref={caixa} className="absolute inset-0" role="application" aria-label="Mapa dos imóveis. Os mesmos imóveis estão na lista ao lado." />
      <button type="button" onClick={ondeEstou} className="btn-secondary !px-3 absolute top-3 right-3 z-[1000] flex items-center gap-2 text-sm shadow-card"><LocateFixed size={16} /> Onde estou</button>
      {mensagem && <p role="status" className="absolute bottom-8 left-3 right-3 z-[1000] bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm">{mensagem}</p>}
    </div>
  )
}
