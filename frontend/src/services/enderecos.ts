import { semAcento } from './texto'

/** Gerado por database/mapa/gerar_enderecos.py. Coordenadas × 100.000; as dos números são relativas à rua. */
export interface ArquivoEnderecos {
  bairros: [nome: string, lat: number, lng: number, total: number][]
  ruas: [nome: string, bairro: string, ceps: string, lat: number, lng: number, numeros: number[]][]
}
interface Rua { nome: string; bairro: string; ceps: string[]; lat: number; lng: number; numeros: number[]; palavras: string[]; doBairro: string[] }
export interface Enderecos { bairros: { nome: string; lat: number; lng: number; total: number; palavras: string[] }[]; ruas: Rua[] }
export interface Local { nome: string; detalhe: string; lat: number; lng: number; zoom: number; /** O número existe na lista: dá para procurar a construção dele. */ exato?: boolean }

const ESCALA = 1e5
const LIGACAO = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'n', 'no', 'num', 'numero', 'cep', 'bairro'])
/** O começo da palavra já basta (av, est, rod); aqui só as abreviações que não são o começo. */
const ABREVIACOES: Record<string, string> = {
  dr: 'doutor', dra: 'doutora', cel: 'coronel', pe: 'padre', sta: 'santa', sto: 'santo', s: 'sao', jd: 'jardim', pq: 'parque', vl: 'vila',
  trav: 'travessa', tv: 'travessa', pca: 'praca', al: 'alameda', professor: 'prof', professora: 'prof', ver: 'vereador',
}
const palavras = (t: string) => semAcento(t).split(/[^a-z0-9]+/).filter(p => p && !LIGACAO.has(p))

/** Onde o IBGE guarda os endereços da cidade. A regra do nome é a de database/mapa/gerar_municipios.py. */
export interface ListaIbge { ibge: string; nome: string; estado: string; kb?: number; arquivo?: string }
const CNEFE = 'https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/Municipio'
const noIbge = (l: ListaIbge) => `${CNEFE}/${l.ibge.slice(0, 2)}_${l.estado}/${l.ibge}_${l.arquivo ?? semAcento(l.nome).toUpperCase().replace(/[^A-Z0-9]+/g, '_')}.zip`

/** A lista que já vem no site, para as cidades preparadas. */
export async function enderecosDoSite(ibge: string): Promise<Enderecos | null> {
  const r = await fetch(`/enderecos/${ibge}.json`)
  // Quando o arquivo não existe, o servidor devolve a página do site no lugar
  if (!r.ok || !r.headers.get('content-type')?.includes('json')) return null
  return preparar(await r.json())
}

/** Baixa do IBGE e guarda no navegador, para não baixar de novo na próxima visita. */
export async function enderecosDoIbge(l: ListaIbge, aoBaixar: (parte: number) => void): Promise<Enderecos> {
  const chave = `/enderecos-do-ibge/v1/${l.ibge}.json`
  const guardados = await abrirGuardados()
  const guardado = await guardados?.match(chave).catch(() => undefined)
  if (guardado) return preparar(await guardado.json())
  const lista = await new Promise<ArquivoEnderecos>((pronto, falhou) => {
    const trabalho = new Worker(new URL('./enderecos.worker.ts', import.meta.url), { type: 'module' })
    const fim = (f: () => void) => { trabalho.terminate(); f() }
    trabalho.onerror = () => fim(() => falhou(new Error('Não foi possível ler a lista')))
    trabalho.onmessage = ({ data }: MessageEvent<{ parte?: number; lista?: ArquivoEnderecos; erro?: boolean }>) => {
      if (data.parte !== undefined) aoBaixar(data.parte)
      else if (data.lista) { const lista = data.lista; fim(() => pronto(lista)) }
      else fim(() => falhou(new Error('O IBGE não entregou a lista')))
    }
    trabalho.postMessage({ url: noIbge(l), ibge: l.ibge })
  })
  // Sem espaço no aparelho, a busca funciona do mesmo jeito
  await guardados?.put(chave, new Response(JSON.stringify(lista), { headers: { 'Content-Type': 'application/json' } })).catch(() => {})
  return preparar(lista)
}
const abrirGuardados = async () => 'caches' in window ? caches.open('enderecos').catch(() => undefined) : undefined

function preparar(a: ArquivoEnderecos): Enderecos {
  return {
    bairros: a.bairros.map(([nome, lat, lng, total]) => ({ nome, lat, lng, total, palavras: palavras(nome) })),
    ruas: a.ruas.map(([nome, bairro, ceps, lat, lng, numeros]) => ({ nome, bairro, ceps: ceps.split(' '), lat, lng, numeros, palavras: palavras(nome), doBairro: palavras(bairro) })),
  }
}

const combina = (digitada: string, lista: string[]) => lista.findIndex(p =>
  /^\d+$/.test(digitada) ? p === digitada : p.startsWith(digitada) || (!!ABREVIACOES[digitada] && p.startsWith(ABREVIACOES[digitada])))

function procurar({ bairros, ruas }: Enderecos, texto: string, cidade: string, limite = 8): Local[] {
  const termos = palavras(texto.replace(/(\d{2})\.?(\d{3})-?(\d{3})(?!\d)/g, ' $1$2$3 '))
  if (!termos.length) return []
  const daCidade = new Set(palavras(cidade))
  const achados: { local: Local; rua: string; pontos: number; distancia: number; total: number }[] = []

  for (const b of bairros) {
    if (termos.every(t => combina(t, b.palavras) >= 0 || daCidade.has(t)) && termos.some(t => combina(t, b.palavras) >= 0))
      achados.push({ local: { nome: b.nome, detalhe: 'Bairro', lat: b.lat / ESCALA, lng: b.lng / ESCALA, zoom: 16 }, rua: '', pontos: termos.length * 3 + 1, distancia: 0, total: b.total })
  }

  for (const r of ruas) {
    let pontos = 0
    let numero: number | undefined
    let naRua = false
    const serve = termos.every(t => {
      if (/^\d{8}$/.test(t)) { if (!r.ceps.includes(t)) return false; naRua = true; pontos += 3; return true }
      const i = combina(t, r.palavras)
      // A primeira palavra é o tipo: "rua" sozinho diz pouco
      if (i >= 0) { naRua = true; pontos += i && r.palavras[i] !== 'rua' ? 3 : 1; if (r.palavras[i] === t) pontos += 0.5; return true }
      if (combina(t, r.doBairro) >= 0) { pontos += 1; return true }
      if (/^\d{1,5}$/.test(t) && numero === undefined) { numero = Number(t); return true }
      return daCidade.has(t)
    })
    if (!serve || !naRua) continue
    let exato = false
    let [lat, lng, zoom, distancia, nome] = [r.lat, r.lng, 18, 0, r.nome]
    if (numero !== undefined) {
      let perto = -1
      for (let i = 0; i < r.numeros.length; i += 3) if (perto < 0 || Math.abs(r.numeros[i] - numero) < Math.abs(r.numeros[perto] - numero)) perto = i
      if (perto < 0) { distancia = Infinity; nome += ' (rua sem números na lista)' }
      else {
        distancia = Math.abs(r.numeros[perto] - numero)
        lat += r.numeros[perto + 1]
        lng += r.numeros[perto + 2]
        zoom = 19
        exato = !distancia
        nome += distancia ? `, perto do número ${r.numeros[perto]}` : `, ${numero}`
      }
    }
    achados.push({ local: { nome, detalhe: r.bairro, lat: lat / ESCALA, lng: lng / ESCALA, zoom, exato }, rua: r.nome, pontos, distancia, total: r.numeros.length })
  }

  // Se o número existe em um trecho da rua, os trechos que só chegam perto atrapalham
  const exatas = new Set(achados.filter(a => a.rua && !a.distancia).map(a => a.rua))
  return achados.filter(a => !a.distancia || !exatas.has(a.rua))
    .sort((a, b) => b.pontos - a.pontos || (a.distancia === b.distancia ? 0 : a.distancia - b.distancia) || b.total - a.total)
    .slice(0, limite).map(a => a.local)
}

/** Aceita rua, número, bairro e CEP, em qualquer ordem e sem acento. `cidade` é ignorada quando vem junto do endereço. */
export function buscarEnderecos(lista: Enderecos, texto: string, cidade: string): Local[] {
  const achados = procurar(lista, texto, cidade)
  if (achados.length) return achados
  // O bairro ou o CEP de quem digita pode não ser o do IBGE: tenta só a rua e o número
  const inicio = texto.match(/^[^\d,]*[a-zà-ú]{3}[^\d,]*(?:,?\s*(?:n[º°o.]*\s*)?\d{1,5}(?![\d-]))?/i)?.[0]
  return inicio && inicio !== texto ? procurar(lista, inicio, cidade) : []
}
