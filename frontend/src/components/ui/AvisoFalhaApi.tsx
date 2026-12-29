import { useEffect, useState } from 'react'
import { EVENTO_FALHA_API } from '../../services/api'

/** Avisa quando uma consulta falhou. Use com key={location.key} para sumir ao trocar de página. */
export default function AvisoFalhaApi() {
  const [falhou, setFalhou] = useState(false)
  useEffect(() => {
    const avisar = () => setFalhou(true)
    window.addEventListener(EVENTO_FALHA_API, avisar)
    return () => window.removeEventListener(EVENTO_FALHA_API, avisar)
  }, [])
  if (!falhou) return null
  return (
    <div role="alert" className="mb-4 px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between gap-3">
      <span>Parte dos dados não pôde ser carregada. Valores vazios ou zerados podem não ser reais.</span>
      <button onClick={() => window.location.reload()} className="font-semibold whitespace-nowrap hover:underline">Recarregar</button>
    </div>
  )
}
