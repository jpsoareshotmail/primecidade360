import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Send, X } from 'lucide-react'
import { useCidade } from '../../context/CidadeContext'

interface Mensagem { minha: boolean; texto: string }

const SUGESTOES = ['Como peço a segunda via do IPTU?', 'Qual o telefone do CRAS?', 'Como aviso sobre um buraco na rua?']
const FALHA = 'O assistente não está disponível agora. Tente em alguns minutos ou use os telefones do site.'
const TRECHOS = /(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^)\s]+\)|https?:\/\/[^\s)*]+|\(\d{2}\) \d{4,5}-\d{4})/g

/** Negrito, links e telefones da resposta. Só abre páginas deste site ou endereços https. */
function Texto({ texto, aoSair }: { texto: string; aoSair: () => void }) {
  const estilo = 'underline font-semibold text-primary-800 break-words'
  return <>{texto.split(TRECHOS).map((t, i) => {
    if (i % 2 === 0) return t
    if (t.startsWith('**')) return <strong key={i}><Texto texto={t.slice(2, -2)} aoSair={aoSair} /></strong>
    if (t.startsWith('(')) return <a key={i} className={estilo} href={`tel:${t.replace(/\D/g, '')}`}>{t}</a>
    const [, nome, destino] = t.match(/^\[(.+)\]\((.+)\)$/) ?? [t, t.replace(/[.,;:]$/, ''), t.replace(/[.,;:]$/, '')]
    if (/^\/(?!\/)/.test(destino)) return <Link key={i} className={estilo} to={destino} onClick={aoSair}>{nome}</Link>
    if (destino.startsWith('https://')) return <a key={i} className={estilo} href={destino} target="_blank" rel="noopener noreferrer">{nome}</a>
    return nome
  })}</>
}

/** Lê a resposta aos poucos e avisa a cada pedaço. */
async function perguntar(mensagens: Mensagem[], onTexto: (texto: string) => void, signal: AbortSignal) {
  const r = await fetch('/api/v1/assistente', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
    // As últimas trocas bastam; a conta começa e termina em quem pergunta
    body: JSON.stringify({ mensagens: mensagens.slice(-9).map(m => ({ ...m, texto: m.texto.slice(0, 8000) })) }),
  })
  if (!r.ok || !r.body) throw new Error((await r.json().catch(() => null))?.erro ?? FALHA)
  const leitor = r.body.getReader()
  const decodificador = new TextDecoder()
  let resto = ''
  let texto = ''
  let terminou = false
  for (;;) {
    const { done, value } = await leitor.read()
    if (done) break
    resto += decodificador.decode(value, { stream: true })
    const linhas = resto.split('\n')
    resto = linhas.pop()!
    for (const linha of linhas) {
      if (!linha.startsWith('data:')) continue
      const evento = JSON.parse(linha.slice(5)) as { type: string; text?: string }
      if (evento.type === 'error') throw new Error(FALHA)
      if (evento.type === 'done') terminou = true
      if (evento.type === 'restart') texto = ''
      if (evento.type === 'text') texto += evento.text ?? ''
      onTexto(texto)
    }
  }
  if (!terminou || !texto.trim()) throw new Error(FALHA)
}

/** Conversa com o IA Cidadão sobre os serviços da cidade. */
export default function Assistente() {
  const cidade = useCidade()
  const { pathname } = useLocation()
  const [aberto, setAberto] = useState(false)
  const [mensagens, setMensagens] = useState<Mensagem[]>([])
  const [resposta, setResposta] = useState<string | null>(null) // null: não está respondendo
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')
  const lista = useRef<HTMLDivElement>(null)
  const campo = useRef<HTMLTextAreaElement>(null)
  const pedido = useRef<AbortController>()

  useEffect(() => { lista.current?.scrollTo(0, lista.current.scrollHeight) }, [mensagens, resposta, erro, aberto])
  useEffect(() => { if (aberto) campo.current?.focus() }, [aberto])
  useEffect(() => () => pedido.current?.abort(), [])

  if (!cidade.assistente || /^\/(administracao|ativar|mapadoiptu|cidadao\/chat)/.test(pathname)) return null

  const enviar = async (pergunta: string) => {
    if (!pergunta.trim() || resposta !== null) return
    const conversa = [...mensagens, { minha: true, texto: pergunta.trim() }]
    setMensagens(conversa)
    setTexto('')
    setErro('')
    setResposta('')
    let recebido = ''
    pedido.current = new AbortController()
    try {
      await perguntar(conversa, t => { recebido = t; setResposta(t) }, pedido.current.signal)
      setMensagens([...conversa, { minha: false, texto: recebido }])
    } catch (e) {
      // A pergunta volta para o campo, para tentar de novo
      setMensagens(mensagens)
      setTexto(pergunta)
      setErro(e instanceof Error && !(e instanceof TypeError) && !(e instanceof SyntaxError) ? e.message : FALHA)
    } finally {
      setResposta(null)
    }
  }
  const fecharNoCelular = () => { if (window.innerWidth < 640) setAberto(false) }

  if (!aberto) return (
    <button onClick={() => setAberto(true)} className="fixed bottom-4 right-4 z-40 flex items-center gap-2 bg-primary-800 hover:bg-primary-900 text-white font-semibold pl-4 pr-5 py-3 rounded-full shadow-lg border-2 border-white">
      <img src="/iacidadao.svg" alt="" className="w-7 h-7" /> Pergunte à IA
    </button>
  )
  return (
    <section role="dialog" aria-label="Assistente da cidade" onKeyDown={e => e.key === 'Escape' && setAberto(false)}
      className="fixed z-50 inset-0 sm:inset-auto sm:bottom-4 sm:right-4 sm:w-96 sm:h-[36rem] sm:max-h-[calc(100vh-2rem)] flex flex-col bg-white sm:rounded-xl shadow-2xl border border-slate-300 overflow-hidden">
      <header className="bg-primary-800 text-white px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3"><img src="/iacidadao.svg" alt="" className="w-9 h-9" />
          <div><h2 className="font-bold">IA Cidadão</h2><p className="text-xs text-primary-100">Serviços de {cidade.nome}</p></div></div>
        <button aria-label="Fechar a conversa" className="p-1" onClick={() => setAberto(false)}><X size={22} /></button>
      </header>
      <div ref={lista} className="flex-1 overflow-y-auto p-4 space-y-3 bg-bg-page" aria-live="polite" aria-busy={resposta !== null}>
        <p className="text-sm text-slate-700">Olá! Pergunte sobre os serviços, telefones e pedidos à prefeitura.</p>
        {mensagens.length === 0 && resposta === null && SUGESTOES.map(s => (
          <button key={s} onClick={() => enviar(s)} className="block w-full text-left text-sm bg-white border border-slate-300 rounded-lg px-3 py-2 hover:border-primary-600">{s}</button>
        ))}
        {[...mensagens, ...(resposta !== null ? [{ minha: false, texto: resposta || 'Escrevendo...' }] : [])].map((m, i) => (
          <div key={i} className={`text-sm whitespace-pre-wrap break-words rounded-lg px-3 py-2 w-fit max-w-[88%] ${m.minha ? 'ml-auto bg-primary-800 text-white' : 'bg-white border border-slate-200 text-slate-800'}`}>
            {m.minha ? m.texto : <Texto texto={m.texto} aoSair={fecharNoCelular} />}
          </div>
        ))}
        {erro && <p role="alert" className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{erro}</p>}
      </div>
      <form className="border-t border-slate-200 p-3" onSubmit={(e: FormEvent) => { e.preventDefault(); enviar(texto) }}>
        <div className="flex items-end gap-2">
          <textarea ref={campo} rows={2} maxLength={2000} aria-label="Sua pergunta" placeholder="Escreva a sua pergunta" className="input resize-none" value={texto} onChange={e => setTexto(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); enviar(texto) } }} />
          <button aria-label="Enviar" className="btn-primary !p-3 disabled:opacity-50" disabled={resposta !== null || !texto.trim()}><Send size={18} /></button>
        </div>
        <p className="text-xs text-slate-600 mt-2">Resposta por inteligência artificial, pode conter erros. Não informe CPF nem senhas. <Link className="underline" to="/privacidade" onClick={fecharNoCelular}>Privacidade</Link></p>
      </form>
    </section>
  )
}
