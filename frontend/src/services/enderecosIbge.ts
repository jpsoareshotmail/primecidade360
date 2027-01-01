import { Unzip, UnzipInflate } from 'fflate'
import type { ArquivoEnderecos } from './enderecos'

// A mesma lista de database/mapa/gerar_enderecos.py, montada no navegador. Mudou um, mude o outro.

const MINUSCULAS = new Set(['DE', 'DA', 'DO', 'DAS', 'DOS', 'E'])
const nome = (texto: string) => texto.split(/\s+/).filter(Boolean)
  .map((p, i) => i && MINUSCULAS.has(p) ? p.toLowerCase() : p.length > 1 && /^[IVX]+$/.test(p) ? p : p[0] + p.slice(1).toLowerCase()).join(' ')

/** Latitude e longitude alternadas, em centésimos de milésimo de grau. */
type Pontos = number[]
const juntar = (p: Pontos, lat: number, lng: number) => {
  // Os apartamentos de um prédio repetem o mesmo ponto
  if (p[p.length - 2] !== lat || p[p.length - 1] !== lng) p.push(lat, lng)
}
const mediana = (v: number[]) => { v.sort((a, b) => a - b); const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2 }
/** O ponto real mais perto do meio, para nunca cair fora da rua. */
function centro(p: Pontos): [number, number] {
  if (p.length === 2) return [p[0], p[1]]
  const lat = mediana(p.filter((_, i) => !(i % 2))), lng = mediana(p.filter((_, i) => i % 2))
  let melhor = 0, menor = Infinity
  for (let i = 0; i < p.length; i += 2) {
    const d = (p[i] - lat) ** 2 + (p[i + 1] - lng) ** 2
    if (d < menor) { menor = d; melhor = i }
  }
  return [p[melhor], p[melhor + 1]]
}

interface Rua { rua: string; bairro: string; numeros: Map<number, Pontos>; ceps: Map<string, number>; pontos: Pontos }

/** Lê o ZIP do CNEFE aos pedaços, sem guardar o CSV: o de São Paulo passa de 1 GB. */
export async function montarEnderecos(zip: ReadableStream<Uint8Array>, ibge: string, aoLer: (bytes: number) => void): Promise<ArquivoEnderecos> {
  const ruas = new Map<string, Rua>()
  const bairros = new Map<string, { pontos: Pontos; total: number }>()
  const letras = new TextDecoder()
  let sobra = ''
  let col: Record<string, number> | undefined
  let falha: Error | undefined
  let acabou = false

  const linha = (l: string) => {
    const v = l.split(';')
    if (!col) { col = Object.fromEntries(v.map((c, i) => [c.replace('\ufeff', '').trim(), i])); return }
    // Níveis 1 a 3: coordenada do próprio endereço ou da face da quadra
    if (v[col.COD_MUNICIPIO] !== ibge || !v[col.LATITUDE] || Number(v[col.NV_GEO_COORD]) > 3) return
    const lat = Math.round(Number(v[col.LATITUDE]) * 1e5), lng = Math.round(Number(v[col.LONGITUDE]) * 1e5)
    const localidade = v[col.DSC_LOCALIDADE]
    let b = bairros.get(localidade)
    if (!b) bairros.set(localidade, b = { pontos: [], total: 0 })
    juntar(b.pontos, lat, lng)
    b.total++
    if (v[col.NOM_SEGLOGR].includes('SEM DENOMINACAO')) return
    const rua = [v[col.NOM_TIPO_SEGLOGR], v[col.NOM_TITULO_SEGLOGR], v[col.NOM_SEGLOGR]].filter(Boolean).join(' ')
    const chave = `${rua}|${localidade}`
    let r = ruas.get(chave)
    if (!r) ruas.set(chave, r = { rua, bairro: localidade, numeros: new Map(), ceps: new Map(), pontos: [] })
    r.ceps.set(v[col.CEP], (r.ceps.get(v[col.CEP]) ?? 0) + 1)
    juntar(r.pontos, lat, lng)
    const numero = Number(v[col.NUM_ENDERECO] || 0)
    if (numero > 0) {
      const n = r.numeros.get(numero)
      if (n) juntar(n, lat, lng)
      else r.numeros.set(numero, [lat, lng])
    }
  }

  const abrir = new Unzip(arquivo => {
    if (!arquivo.name.toLowerCase().endsWith('.csv')) return
    arquivo.ondata = (erro, dados, fim) => {
      if (erro) { falha = erro; return }
      const linhas = (sobra + letras.decode(dados, { stream: !fim })).split('\n')
      sobra = linhas.pop()!
      for (const l of linhas) linha(l)
      if (fim) { if (sobra) linha(sobra); acabou = true }
    }
    arquivo.start()
  })
  abrir.register(UnzipInflate)
  const leitor = zip.getReader()
  for (let lidos = 0; !falha;) {
    const { done, value } = await leitor.read()
    if (done) break
    abrir.push(value)
    aoLer(lidos += value.length)
  }
  if (falha || !acabou || !ruas.size) throw falha ?? new Error('Lista de endereços incompleta')

  const ordem = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0
  return {
    bairros: [...bairros].map(([b, { pontos, total }]): [string, number, number, number] => [nome(b), ...centro(pontos), total])
      .filter(b => b[0] && b[0] !== 'Rua').sort((a, b) => ordem(a[0], b[0])),
    ruas: [...ruas.values()].map((r): ArquivoEnderecos['ruas'][number] => {
      const [lat, lng] = centro(r.pontos)
      const numeros: number[] = []
      for (const n of [...r.numeros.keys()].sort((a, b) => a - b)) { const c = centro(r.numeros.get(n)!); numeros.push(n, c[0] - lat, c[1] - lng) }
      return [nome(r.rua), nome(r.bairro), [...r.ceps].sort((a, b) => b[1] - a[1]).map(c => c[0]).join(' '), lat, lng, numeros]
    }).sort((a, b) => ordem(a[0], b[0]) || ordem(a[1], b[1])),
  }
}
