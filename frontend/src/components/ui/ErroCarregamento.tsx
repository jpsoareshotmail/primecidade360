import { AlertCircle, RefreshCw } from 'lucide-react'

export default function ErroCarregamento({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center py-20 text-center">
      <AlertCircle size={40} className="mb-3 text-red-400" />
      <p className="font-medium text-slate-700">Não foi possível carregar os dados</p>
      <p className="text-sm text-slate-500 mt-1 mb-4">Verifique sua conexão e tente novamente.</p>
      <button onClick={onRetry} className="btn-primary flex items-center gap-2">
        <RefreshCw size={15} /> Tentar novamente
      </button>
    </div>
  )
}
