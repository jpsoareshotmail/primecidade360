import { useEffect, useState } from 'react'
import { Contrast } from 'lucide-react'
import { useCidade } from '../../context/CidadeContext'

const CHAVE = 'cidade360_tamanho_texto'
const CHAVE_CONTRASTE = 'cidade360_contraste'
const TAMANHOS = [100, 112.5, 125]

/** Atalho para o conteúdo, contraste e tamanho do texto, presentes em todas as páginas. */
export default function BarraAcessibilidade({ plataforma, aviso }: { plataforma?: boolean; aviso?: string }) {
  const { demonstracao, nome } = useCidade()
  const [nivel, setNivel] = useState(() => {
    const salvo = Number(localStorage.getItem(CHAVE))
    return TAMANHOS[salvo] ? salvo : 0
  })

  useEffect(() => {
    document.documentElement.style.fontSize = nivel ? `${TAMANHOS[nivel]}%` : ''
    localStorage.setItem(CHAVE, String(nivel))
  }, [nivel])

  const [contraste, setContraste] = useState(() => localStorage.getItem(CHAVE_CONTRASTE) === 'sim')
  useEffect(() => {
    document.documentElement.classList.toggle('contraste', contraste)
    localStorage.setItem(CHAVE_CONTRASTE, contraste ? 'sim' : 'nao')
  }, [contraste])

  const botao = 'w-7 h-7 font-semibold hover:bg-primary-800 disabled:text-primary-300 disabled:hover:bg-transparent'
  return (
    <div className="bg-primary-900 text-white text-xs border-b-2 border-ouro flex-shrink-0">
      <div className="px-4 sm:px-6 lg:px-8 min-h-8 flex items-center justify-between gap-3">
        <div className="min-w-0">
          {/* No site, o atalho aparece ao navegar com a tecla Tab */}
          <a href="#conteudo" className={plataforma ? 'sr-only focus:not-sr-only focus:underline' : 'hover:underline'}>Ir para o conteúdo</a>
          {plataforma && <p className="py-1">Este site usa a plataforma <strong>Cidade360</strong>, da Primety Tecnologia</p>}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0" role="group" aria-label="Acessibilidade">
          <button className={`${botao} flex items-center justify-center`} aria-pressed={contraste} aria-label="Alto contraste" title="Alto contraste" onClick={() => setContraste(c => !c)}><Contrast size={16} /></button>
          <span className="hidden sm:inline mr-1">Tamanho do texto</span>
          <button className={botao} disabled={nivel === 0} onClick={() => setNivel(n => n - 1)} aria-label="Diminuir o texto">A-</button>
          <button className={botao} disabled={nivel === TAMANHOS.length - 1} onClick={() => setNivel(n => n + 1)} aria-label="Aumentar o texto">A+</button>
        </div>
      </div>
      {demonstracao && (
        <p className="bg-amber-100 text-amber-950 text-center font-medium px-4 py-1.5">
          {aviso ?? `Demonstração com dados fictícios. Este não é o site oficial da Prefeitura de ${nome}.`}
        </p>
      )}
    </div>
  )
}
