import { useEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import LoadingSpinner from './LoadingSpinner'
import { Aviso } from './AtendimentoPartes'
import { mensagemDeErro } from '../../services/atendimento'
import type { MensagemChat } from '../../services/chat'

const hora = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

/** Mensagens e campo de envio, usado pelo cidadão e pela equipe. Procura novidades a cada 5 segundos. */
export default function Chat({ chave, buscar, enviar, daPrefeitura, vazio }: {
  chave: string[]; buscar: () => Promise<MensagemChat[]>; enviar: (texto: string) => Promise<unknown>; daPrefeitura: boolean; vazio: string
}) {
  const consultas = useQueryClient()
  const { data, isError } = useQuery({ queryKey: chave, queryFn: buscar, refetchInterval: 5000, staleTime: 0 })
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const lista = useRef<HTMLDivElement>(null)
  const ultima = data?.[data.length - 1]?.id

  useEffect(() => { lista.current?.scrollTo(0, lista.current.scrollHeight) }, [ultima])
  // Abrir a conversa marca como lida: atualiza os contadores e a lista de conversas
  useEffect(() => {
    if (!ultima) return
    consultas.invalidateQueries({ queryKey: ['chat-novas'] })
    consultas.invalidateQueries({ queryKey: ['conversas'] })
  }, [ultima, consultas])

  const mandar = async () => {
    if (!texto.trim() || enviando) return
    setErro('')
    setEnviando(true)
    try {
      await enviar(texto.trim())
      setTexto('')
      await consultas.invalidateQueries({ queryKey: chave })
    } catch (e) {
      setErro(mensagemDeErro(e, 'A mensagem não foi enviada. Tente novamente.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
      <div ref={lista} role="log" aria-label="Mensagens" className="h-[26rem] max-h-[60vh] overflow-y-auto p-4 space-y-3 bg-bg-page">
        {!data && !isError && <LoadingSpinner size="sm" />}
        {!data && isError && <Aviso>Não foi possível carregar a conversa. Tente novamente em instantes.</Aviso>}
        {data?.length === 0 && <p className="text-sm text-slate-600">{vazio}</p>}
        {data?.map(m => (
          <div key={m.id} className={`rounded-lg px-3 py-2 w-fit max-w-[85%] ${m.daPrefeitura === daPrefeitura ? 'ml-auto bg-primary-800 text-white' : 'bg-white border border-slate-200 text-slate-800'}`}>
            <p className="text-sm whitespace-pre-wrap break-words">{m.texto}</p>
            <p className={`text-xs mt-1 ${m.daPrefeitura === daPrefeitura ? 'text-primary-100' : 'text-slate-600'}`}>
              {[m.autor ?? (m.daPrefeitura !== daPrefeitura && m.daPrefeitura && 'Prefeitura'), hora(m.criadoEm)].filter(Boolean).join(' · ')}
            </p>
          </div>
        ))}
      </div>
      {erro && <div className="p-3"><Aviso>{erro}</Aviso></div>}
      <form className="border-t border-slate-200 p-3 flex items-end gap-2" onSubmit={e => { e.preventDefault(); mandar() }}>
        <textarea rows={2} maxLength={2000} aria-label="Mensagem" placeholder="Escreva a mensagem" className="input resize-none" value={texto} onChange={e => setTexto(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); mandar() } }} />
        <button aria-label="Enviar" className="btn-primary !p-3 disabled:opacity-50" disabled={enviando || !texto.trim()}><Send size={18} /></button>
      </form>
    </div>
  )
}
