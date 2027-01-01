import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

type JanelaVLibras = Window & { VLibras?: { Widget: new (url: string) => unknown } }
const MARCACAO = '<div vw class="enabled"><div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div></div>'

/** Tradução para Libras, com o VLibras do governo federal. Só no site público. */
export default function Libras() {
  const visivel = !/^\/(administracao|ativar|mapadoiptu)/.test(useLocation().pathname)
  useEffect(() => {
    if (!visivel || document.getElementById('vlibras')) return
    const script = document.createElement('script')
    script.id = 'vlibras'
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js'
    script.onload = () => {
      const janela = window as JanelaVLibras
      if (!janela.VLibras) return
      new janela.VLibras.Widget('https://vlibras.gov.br/app')
      // O VLibras espera o carregamento da página, que aqui já terminou
      window.onload?.(new Event('load'))
    }
    document.body.appendChild(script)
  }, [visivel])
  return <div className={visivel ? '' : 'hidden'} dangerouslySetInnerHTML={{ __html: MARCACAO }} />
}
