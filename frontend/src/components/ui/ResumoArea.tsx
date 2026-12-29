import type { LucideIcon } from 'lucide-react'

interface Props {
  icone: LucideIcon
  titulo: string
  descricao: string
  numeros: { label: string; value: string; sub?: string }[]
}

/** Cabeçalho das áreas da prefeitura, com os números principais. */
export default function ResumoArea({ icone: Icone, titulo, descricao, numeros }: Props) {
  return (
    <div className="card border-t-4 border-t-primary-700">
      <div className="flex items-start gap-4">
        <Icone size={28} strokeWidth={1.75} className="text-primary-700 flex-shrink-0 mt-0.5" />
        <div>
          <h1 className="text-lg font-bold text-primary-900 leading-tight">{titulo}</h1>
          <p className="text-slate-600 text-sm mt-1 leading-relaxed max-w-3xl">{descricao}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-200 border border-slate-200 mt-5">
        {numeros.map(s => (
          <div key={s.label} className="bg-white p-4 flex flex-col-reverse justify-end">
            <dt className="text-slate-700 text-xs mt-1 font-medium">
              {s.label}{s.sub && <span className="block text-slate-500 font-normal">{s.sub}</span>}
            </dt>
            <dd className="text-2xl font-bold text-primary-900 leading-none">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
