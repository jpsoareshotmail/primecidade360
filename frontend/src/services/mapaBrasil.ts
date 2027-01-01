import { semAcento } from './texto'
import type { MultiPolygon, Polygon, Position } from 'geojson'
import { FAIXAS, CONFIAVEL, type Construcao, type ConstrucoesNaVista, type Filtro, type Limites } from './medicoes'

/** Cidade do mapa aberto. As completas estão no nosso banco; as outras são lidas na hora, direto do arquivo público. */
export interface CidadeDoMapa { ibge: string; nome: string; estado: string; centro?: [number, number]; completa: boolean; /** Arquivo de endereços do IBGE: tamanho e, se foge da regra, o nome. */ kb?: number; arquivo?: string }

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
  const lista: [string, string, string, number, number, number?, string?][] = await r.json()
  return lista.map(([ibge, nome, estado, lat, lng, kb, arquivo]) => ({ ibge, nome, estado, centro: [lat, lng], completa: false, kb, arquivo }))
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

const LONGE_METROS = 30
/** Menos que isso de diferença não diz qual das duas é. Se a escolhida é incerta, a folga é maior. */
const EMPATE_METROS = 2
const EMPATE_INCERTA_METROS = 15

/** A construção do endereço: a mais próxima do ponto do IBGE, que costuma ficar na porta ou na calçada. */
export function construcaoDoPonto(construcoes: Construcao[], lat: number, lng: number): { construcao: Construcao; duvida: boolean } | undefined {
  const kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 110800
  const distancia = (g: Polygon | MultiPolygon) => {
    if (dentro(lng, lat, g)) return 0
    let menor = Infinity
    for (const aneis of poligonos(g)) for (const anel of aneis) for (let i = 1; i < anel.length; i++) {
      const x1 = (anel[i - 1][0] - lng) * kx, y1 = (anel[i - 1][1] - lat) * ky
      const dx = (anel[i][0] - lng) * kx - x1, dy = (anel[i][1] - lat) * ky - y1
      const t = Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / (dx * dx + dy * dy || 1)))
      menor = Math.min(menor, Math.hypot(x1 + t * dx, y1 + t * dy))
    }
    return menor
  }
  const perto = construcoes.map(construcao => ({ construcao, metros: distancia(construcao.contorno) })).filter(c => c.metros <= LONGE_METROS)
    // Entre duas parecidas, prefere a que com certeza é construção e não é só um telheiro
    .map(c => ({ ...c, peso: c.metros + (c.construcao.confianca < CONFIAVEL ? 6 : 0) + (c.construcao.area < 20 ? 4 : 0) })).sort((a, b) => a.peso - b.peso)
  if (!perto.length) return undefined
  const empate = perto[0].construcao.confianca < CONFIAVEL ? EMPATE_INCERTA_METROS : EMPATE_METROS
  return { construcao: perto[0].construcao, duvida: perto.length > 1 && perto[1].peso - perto[0].peso < empate }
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
