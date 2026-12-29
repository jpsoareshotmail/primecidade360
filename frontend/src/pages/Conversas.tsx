import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ArrowLeft, Search } from 'lucide-react'
import Chat from '../components/ui/Chat'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { Aviso } from '../components/ui/AtendimentoPartes'
import { chatApi } from '../services/chat'
import { dataBr } from '../services/atendimento'

/** Conversas dos cidadãos com a prefeitura. */
export default function Conversas() {
  const [busca, setBusca] = useState('')
  const [pagina, setPagina] = useState(0)
  const [aberta, setAberta] = useState<{ id: string; nome: string } | null>(null)
  const { data, isLoading, isError } = useQuery({
    queryKey: ['conversas', busca, pagina], queryFn: () => chatApi.conversas(busca, pagina), refetchInterval: 10000, staleTime: 0, placeholderData: keepPreviousData,
  })
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Conversas</h1>
        <p className="text-slate-600">Mensagens enviadas pela área do cidadão. O que precisa de protocolo e prazo deve virar um pedido.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[20rem_1fr] items-start">
        <div className={`space-y-3 min-w-0 ${aberta ? 'hidden lg:block' : ''}`}>
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="search" className="input !pl-10" placeholder="Nome do cidadão" aria-label="Buscar conversa" value={busca} onChange={e => { setBusca(e.target.value); setPagina(0) }} />
          </div>
          {isLoading && <LoadingSpinner size="sm" />}
          {isError && <Aviso>Não foi possível carregar as conversas.</Aviso>}
          {data?.content.length === 0 && <p className="card text-slate-600">Nenhuma conversa.</p>}
          {!!data?.content.length && (
            <ul className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
              {data.content.map(c => (
                <li key={c.id}>
                  <button aria-pressed={aberta?.id === c.id} onClick={() => setAberta({ id: c.id, nome: c.nome })} className={`w-full text-left p-3 hover:bg-slate-50 ${aberta?.id === c.id ? 'bg-primary-50' : ''}`}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 truncate">{c.nome}</span>
                      {c.novas > 0 ? <span className="bg-red-700 text-white text-xs font-bold rounded-full px-2 py-0.5">{c.novas}</span> : <span className="text-xs text-slate-600">{dataBr(c.em)}</span>}
                    </span>
                    <span className="block text-sm text-slate-600 truncate">{c.daPrefeitura && 'Prefeitura: '}{c.texto}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <button className="btn-secondary disabled:opacity-50" disabled={pagina === 0} onClick={() => setPagina(p => p - 1)}>Anterior</button>
              <button className="btn-secondary disabled:opacity-50" disabled={pagina + 1 >= data.totalPages} onClick={() => setPagina(p => p + 1)}>Próxima</button>
            </div>
          )}
        </div>
        {aberta ? (
          <div className="space-y-3 min-w-0">
            <div className="flex items-center gap-3">
              <button className="lg:hidden p-1" aria-label="Voltar para as conversas" onClick={() => setAberta(null)}><ArrowLeft size={20} /></button>
              <h2 className="font-bold text-lg text-primary-900 break-words min-w-0">{aberta.nome}</h2>
            </div>
            <Chat key={aberta.id} chave={['conversa', aberta.id]} buscar={() => chatApi.abrir(aberta.id)} enviar={t => chatApi.responder(aberta.id, t)} daPrefeitura vazio="Nenhuma mensagem." />
          </div>
        ) : <p className="hidden lg:block card text-slate-600">Escolha uma conversa.</p>}
      </div>
    </div>
  )
}
