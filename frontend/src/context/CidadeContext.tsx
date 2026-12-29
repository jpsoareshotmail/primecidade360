import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { portalApi, type Portal } from '../services/portal'

const CidadeContext = createContext<Portal | null>(null)

/** Carrega a prefeitura dona deste ambiente antes de abrir qualquer tela. */
export function CidadeProvider({ children }: { children: ReactNode }) {
  // staleTime 0: o que o administrador publica aparece no próximo acesso
  const { data: cidade, isLoading, refetch } = useQuery({ queryKey: ['portal'], queryFn: portalApi.ver, staleTime: 0 })

  useEffect(() => {
    if (cidade) document.title = `Prefeitura de ${cidade.nome} - ${cidade.estado}`
  }, [cidade])

  if (cidade) return <CidadeContext.Provider value={cidade}>{children}</CidadeContext.Provider>
  if (isLoading) return <LoadingSpinner size="lg" />
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center gap-4 px-4">
      <h1 className="text-2xl font-bold text-primary-900">Não foi possível abrir a página</h1>
      <p className="text-slate-600">Tente novamente em instantes.</p>
      <button className="btn-primary" onClick={() => refetch()}>Tentar novamente</button>
    </main>
  )
}

export function useCidade(): Portal {
  const cidade = useContext(CidadeContext)
  if (!cidade) throw new Error('useCidade must be used within CidadeProvider')
  return cidade
}
