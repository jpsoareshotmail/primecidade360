import { FAIXAS, type Filtro } from '../../services/medicoes'

/** Filtra as construções vistas por satélite, inclusive os totais por quadrado. */
export default function FiltrosMapa({ filtro, onMudar }: { filtro: Filtro; onMudar: (f: Filtro) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2" role="group" aria-label="Filtrar construções">
      <label className="flex items-center gap-2 text-sm font-medium text-slate-700">Telhado
        <select className="input !w-auto !py-2 bg-white" value={filtro.faixa} onChange={e => onMudar({ ...filtro, faixa: Number(e.target.value) })}>
          {FAIXAS.map((f, i) => <option key={f.nome} value={i}>{f.nome}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm font-medium text-slate-700 py-2">
        <input type="checkbox" className="w-4 h-4" checked={filtro.certas} onChange={e => onMudar({ ...filtro, certas: e.target.checked })} /> Só contornos com boa certeza
      </label>
      {(filtro.faixa > 0 || filtro.certas) && <button type="button" className="text-sm font-semibold text-primary-800 hover:underline py-2" onClick={() => onMudar({ faixa: 0, certas: false })}>Limpar filtros</button>}
    </div>
  )
}
