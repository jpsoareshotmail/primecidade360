import { useId, useMemo, useState, type KeyboardEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { MapPin, Search } from 'lucide-react'
import { buscarEnderecos, carregarEnderecos, type Local } from '../../services/enderecos'

/** Procura na lista de ruas do próprio site: o endereço digitado não sai do navegador. */
export default function BuscaEndereco({ ibge, cidade, onEscolher }: { ibge: string; cidade: string; onEscolher: (l: Local) => void }) {
  const id = useId()
  const [texto, setTexto] = useState('')
  const [usada, setUsada] = useState(false)
  const [aberta, setAberta] = useState(false)
  const [marcado, setMarcado] = useState(0)
  const { data, isError } = useQuery({ queryKey: ['enderecos', ibge], queryFn: () => carregarEnderecos(ibge), enabled: usada, staleTime: Infinity, retry: 1 })
  const procurar = texto.trim().length >= 3
  const achados = useMemo(() => data && procurar ? buscarEnderecos(data, texto, cidade) : [], [data, procurar, texto, cidade])
  const mostrar = aberta && procurar
  const mensagem = isError ? 'A busca de endereços não está disponível para esta cidade.' : !data ? 'Carregando endereços…' : achados.length ? '' : 'Nenhum endereço encontrado. Tente só o nome da rua, o bairro ou o CEP.'

  const escolher = (l: Local) => {
    setTexto(l.nome)
    setAberta(false)
    onEscolher(l)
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
      <label className="label" htmlFor={id}>Buscar endereço</label>
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
        <input id={id} type="search" className="input !pl-10 !text-base bg-white" placeholder="Rua e número, bairro ou CEP" autoComplete="off" enterKeyHint="search"
          role="combobox" aria-expanded={mostrar && !!achados.length} aria-controls={`${id}-lista`} aria-autocomplete="list" aria-activedescendant={mostrar && achados[marcado] ? `${id}-${marcado}` : undefined}
          value={texto} onFocus={e => { setUsada(true); setAberta(true); e.target.select() }} onBlur={() => setAberta(false)}
          onChange={e => { setTexto(e.target.value); setAberta(true); setMarcado(0) }} onKeyDown={tecla} />
      </div>
      {/* Sem perder o foco do campo ao tocar na lista */}
      <div hidden={!mostrar} onMouseDown={e => e.preventDefault()} className="absolute z-[1100] left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-card max-h-80 overflow-y-auto">
        <ul id={`${id}-lista`} role="listbox" aria-label="Endereços encontrados">
          {achados.map((l, i) => (
            <li key={i} id={`${id}-${i}`} role="option" aria-selected={i === marcado} onMouseEnter={() => setMarcado(i)}
              onClick={() => { escolher(l); (document.activeElement as HTMLElement | null)?.blur() }}
              className={`flex gap-2 px-3 py-2.5 cursor-pointer text-sm ${i === marcado ? 'bg-primary-50' : ''}`}>
              <MapPin size={16} className="mt-0.5 flex-shrink-0 text-primary-700" />
              <span className="min-w-0"><span className="block font-semibold text-slate-900 break-words">{l.nome}</span><span className="block text-slate-600">{l.detalhe}</span></span>
            </li>
          ))}
        </ul>
        <p role="status" className={mensagem ? 'px-3 py-2.5 text-sm text-slate-600' : ''}>{mostrar && mensagem}</p>
      </div>
    </div>
  )
}
