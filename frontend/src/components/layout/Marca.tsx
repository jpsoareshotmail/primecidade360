import { Link } from 'react-router-dom'
import { Landmark } from 'lucide-react'
import { useCidade } from '../../context/CidadeContext'

/** Brasão e nome da prefeitura. */
export default function Marca() {
  const c = useCidade()
  return (
    <Link to="/" className="flex items-center gap-3 min-w-0">
      {c.brasaoUrl ? <img src={c.brasaoUrl} alt="Brasão" className="h-14 w-14 object-contain flex-shrink-0" />
        : <Landmark size={36} strokeWidth={1.5} className="text-primary-800 flex-shrink-0" />}
      <span className="leading-tight min-w-0">
        <span className="block text-xs text-slate-600">Prefeitura Municipal</span>
        <span className="block font-bold text-lg text-primary-900">{c.nome} - {c.estado}</span>
      </span>
    </Link>
  )
}
