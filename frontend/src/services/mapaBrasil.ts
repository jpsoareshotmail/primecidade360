import { semAcento } from './texto'
import type { MultiPolygon, Polygon, Position } from 'geojson'
import { FAIXAS, CONFIAVEL, type Construcao, type ConstrucoesNaVista, type Filtro, type Limites } from './medicoes'

/** Cidade do mapa aberto. As completas estão no nosso banco; as outras são lidas na hora, direto do arquivo público. */
export interface CidadeDoMapa { ibge: string; nome: string; estado: string; centro?: [number, number]; completa: boolean }

/** Construções do Brasil inteiro em um arquivo só, lido aos pedaços. Combinado pela VIDA, licença ODbL: só leitura, sem misturar com o cadastro. */
const ARQUIVO = 'https://data.source.coop/vida/google-microsoft-osm-open-buildings/pmtiles/by_country/country_iso=BRA/BRA.pmtiles'
/** O único nível em que o arquivo traz todas as construções; nos mais afastados faltam muitas. */
const NIVEL = 15
/** Abaixo disso a tela pediria pedaços demais. */
export const ZOOM_NA_HORA = 16

/** Gerado por database/mapa/gerar_municipios.py. */
export async function carregarMunicipios(): Promise<CidadeDoMapa[]> {
  const r = await fetch('/municipios.json')
  if (!r.ok) throw new Error('Lista de cidades indisponível')
  const lista: [string, string, string, number, number][] = await r.json()
  return lista.map(([ibge, nome, estado, lat, lng]) => ({ ibge, nome, estado, centro: [lat, lng], completa: false }))
}

/** Sem texto, só as completas. Primeiro as que começam com o que foi digitado. */
export function buscarCidades(cidades: CidadeDoMapa[], texto: string, limite = 8): CidadeDoMapa[] {
  const termo = semAcento(texto).replace(/[^a-z0-9]+/g, ' ').trim()
  if (!termo) return cidades.filter(c => c.completa)
  const pontos = (c: CidadeDoMapa) => {
    const nome = semAcento(c.nome).replace(/[^a-z0-9]+/g, ' ')
    const inteiro = `${nome} ${c.estado.toLowerCase()}`
    return nome === termo || inteiro === termo ? 3 : inteiro.startsWith(termo) ? 2 : ` ${inteiro}`.includes(` ${termo}`) ? 1 : 0
  }
  return cidades.map(c => ({ c, p: pontos(c) })).filter(x => x.p)
    .sort((a, b) => b.p - a.p || Number(b.c.completa) - Number(a.c.completa) || a.c.nome.localeCompare(b.c.nome)).slice(0, limite).map(x => x.c)
}

/** Limite do município, do serviço de malhas do IBGE. */
export async function carregarLimite(ibge: string): Promise<Polygon | MultiPolygon> {
  const r = await fetch(`https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${ibge}?formato=application/vnd.geo%2Bjson&qualidade=maxima`)
  if (!r.ok) throw new Error('Limite da cidade indisponível')
  return (await r.json()).features[0].geometry
}

const poligonos = (g: Polygon | MultiPolygon) => g.type === 'Polygon' ? [g.coordinates] : g.coordinates

export function dentro(lng: number, lat: number, g: Polygon | MultiPolygon): boolean {
  return poligonos(g).some(aneis => {
    let par = false
    for (const anel of aneis) for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
      const [x1, y1] = anel[i], [x2, y2] = anel[j]
      if ((y1 > lat) !== (y2 > lat) && lng < (x2 - x1) * (lat - y1) / (y2 - y1) + x1) par = !par
    }
    return par
  })
}

interface Peca { chave: string; area: number; confianca: number; inteira: boolean; forma: Position[][][] }

// Carregado só quando alguém abre uma cidade lida na hora
let leitor: Promise<(x: number, y: number) => Promise<Peca[]>> | undefined
const abrir = () => leitor ??= (async () => {
  const [{ PMTiles }, { VectorTile }, { PbfReader }] = await Promise.all([import('pmtiles'), import('@mapbox/vector-tile'), import('pbf')])
  const arquivo = new PMTiles(ARQUIVO)
  return async (x: number, y: number) => {
    const bloco = await arquivo.getZxy(NIVEL, x, y)
    if (!bloco) return []
    const camada = Object.values(new VectorTile(new PbfReader(new Uint8Array(bloco.data))).layers)[0]
    const pecas: Peca[] = []
    for (let i = 0; i < (camada?.length ?? 0); i++) {
      const f = camada.feature(i)
      // Só as do Google: são as mesmas das cidades completas, e as outras fontes não informam a certeza
      if (f.type !== 3 || f.properties.bf_source !== 'google') continue
      const g = f.toGeoJSON(x, y, NIVEL).geometry as Polygon | MultiPolygon
      // A construção que passa da borda vem cortada nos dois blocos, com uma folga de 80 unidades
      const [x1, y1, x2, y2] = f.bbox()
      const area = Number(f.properties.area_in_meters), confianca = Number(f.properties.confidence)
      pecas.push({ chave: `${f.properties.geohash}-${area}-${confianca}`, area, confianca, inteira: x1 > -80 && y1 > -80 && x2 < f.extent + 80 && y2 < f.extent + 80, forma: poligonos(g) })
    }
    return pecas
  }
})().catch(e => { leitor = undefined; throw e })

const LEMBRAR = 150
const blocos = new Map<string, Promise<Peca[]>>()
function bloco(x: number, y: number) {
  const chave = `${x}/${y}`
  let b = blocos.get(chave)
  if (!b) {
    b = abrir().then(ler => ler(x, y))
    b.catch(() => blocos.delete(chave))
    if (blocos.size >= LEMBRAR) blocos.delete(blocos.keys().next().value!)
    blocos.set(chave, b)
  }
  return b
}

/** As mesmas informações que o nosso servidor dá para as cidades completas, montadas no navegador. */
export async function construcoesNaHora(limite: Polygon | MultiPolygon, l: Limites, f: Filtro): Promise<ConstrucoesNaVista> {
  const lado = 2 ** NIVEL
  const coluna = (lng: number) => Math.floor((lng + 180) / 360 * lado)
  const linha = (lat: number) => Math.floor((1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * lado)
  const pedidos: Promise<Peca[]>[] = []
  for (let x = coluna(l.oeste); x <= coluna(l.leste); x++) for (let y = linha(l.norte); y <= linha(l.sul); y++) pedidos.push(bloco(x, y))

  const unidas = new Map<string, Peca>()
  for (const p of (await Promise.all(pedidos)).flat()) {
    const outra = unidas.get(p.chave)
    if (!outra || (p.inteira && !outra.inteira)) unidas.set(p.chave, p)
    else if (!p.inteira && !outra.inteira) unidas.set(p.chave, { ...outra, forma: [...outra.forma, ...p.forma] })
  }
  const { min = 0, max = Infinity } = FAIXAS[f.faixa]
  const construcoes: Construcao[] = []
  for (const p of unidas.values()) {
    if (p.area < min || p.area >= max || (f.certas && p.confianca < CONFIAVEL)) continue
    const pontos = p.forma.flatMap(a => a[0])
    const lngs = pontos.map(c => c[0]), lats = pontos.map(c => c[1])
    const lng = (Math.min(...lngs) + Math.max(...lngs)) / 2, lat = (Math.min(...lats) + Math.max(...lats)) / 2
    if (lng < l.oeste || lng > l.leste || lat < l.sul || lat > l.norte || !dentro(lng, lat, limite)) continue
    construcoes.push({ id: p.chave, area: p.area, confianca: p.confianca, contorno: { type: 'MultiPolygon', coordinates: p.forma } })
  }
  return { total: construcoes.length, area: construcoes.reduce((s, c) => s + c.area, 0), construcoes, celulas: [], passo: 0 }
}
