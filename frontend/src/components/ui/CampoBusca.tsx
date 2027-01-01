import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { MapPin, Search } from 'lucide-react'

export interface Achado { nome: string; detalhe: string }

/** Campo com sugestões, para usar com o teclado, o mouse ou o leitor de tela. */
export default function CampoBusca<T extends Achado>({ rotulo, dica, texto, achados, mensagem, minimo = 0, onAbrir, onTexto, onEscolher, onSair }: {
  rotulo: string; dica: string; texto: string; achados: T[]; mensagem: ReactNode
  /** Letras necessárias para mostrar as sugestões. */
  minimo?: number
  onAbrir?: () => void; onTexto: (t: string) => void; onEscolher: (a: T) => void; onSair?: () => void
}) {
  const id = useId()
  const [aberta, setAberta] = useState(false)
  const [marcado, setMarcado] = useState(0)
  const mostrar = aberta && texto.trim().length >= minimo

  const escolher = (a: T) => {
    setAberta(false)
    onEscolher(a)
  }
  const tecla = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && mostrar) { e.preventDefault(); return setAberta(false) }
    if (e.key === 'Enter') {
      e.preventDefault()
      if (!mostrar) return setAberta(true)
      if (!achados[marcado]) return
      escolher(achados[marcado])
      // Fecha o teclado do celular, que cobre o mapa
      e.currentTarget.blur()
    }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && achados.length) {
      e.preventDefault()
      if (!mostrar) return setAberta(true)
      setMarcado(m => (m + (e.key === 'ArrowDown' ? 1 : -1) + achados.length) % achados.length)
    }
  }

  return (
    <div className="relative w-full">
      <label className="label" htmlFor={id}>{rotulo}</label>
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
        <input id={id} type="search" className="input !pl-10 !text-base bg-white" placeholder={dica} autoComplete="off" enterKeyHint="search"
          role="combobox" aria-expanded={mostrar && !!achados.length} aria-controls={`${id}-lista`} aria-autocomplete="list" aria-activedescendant={mostrar && achados[marcado] ? `${id}-${marcado}` : undefined}
          value={texto} onFocus={e => { onAbrir?.(); setAberta(true); setMarcado(0); e.target.select() }} onBlur={() => { setAberta(false); onSair?.() }}
          onChange={e => { onTexto(e.target.value); setAberta(true); setMarcado(0) }} onKeyDown={tecla} />
      </div>
      {/* Sem perder o foco do campo ao tocar na lista */}
      <div hidden={!mostrar} onMouseDown={e => e.preventDefault()} className="absolute z-[1100] left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-card max-h-80 overflow-y-auto">
        <ul id={`${id}-lista`} role="listbox" aria-label={rotulo}>
          {achados.map((a, i) => (
            <li key={i} id={`${id}-${i}`} role="option" aria-selected={i === marcado} onMouseEnter={() => setMarcado(i)}
              onClick={() => { escolher(a); (document.activeElement as HTMLElement | null)?.blur() }}
              className={`flex gap-2 px-3 py-2.5 cursor-pointer text-sm ${i === marcado ? 'bg-primary-50' : ''}`}>
              <MapPin size={16} className="mt-0.5 flex-shrink-0 text-primary-700" />
              <span className="min-w-0"><span className="block font-semibold text-slate-900 break-words">{a.nome}</span><span className="block text-slate-600">{a.detalhe}</span></span>
            </li>
          ))}
        </ul>
        <div role="status" className={mensagem ? 'px-3 py-2.5 text-sm text-slate-600' : ''}>{mostrar && mensagem}</div>
      </div>
    </div>
  )
}
