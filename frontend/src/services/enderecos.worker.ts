import { montarEnderecos } from './enderecosIbge'

// Fora da tela, para o mapa não travar enquanto lê a lista
self.onmessage = async ({ data: { url, ibge } }: MessageEvent<{ url: string; ibge: string }>) => {
  try {
    const r = await fetch(url)
    if (!r.ok || !r.body) throw new Error('O IBGE não entregou a lista')
    const total = Number(r.headers.get('content-length')) || 0
    let avisado = -1
    const lista = await montarEnderecos(r.body, ibge, lidos => {
      const parte = total ? Math.floor(lidos / total * 100) : 0
      if (parte !== avisado) self.postMessage({ parte: avisado = parte })
    })
    self.postMessage({ lista })
  } catch {
    self.postMessage({ erro: true })
  }
}
