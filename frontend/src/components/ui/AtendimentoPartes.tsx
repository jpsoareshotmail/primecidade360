import { Paperclip, X } from 'lucide-react'
import { STATUS, RESULTADOS, dataBr, diasAte, encerrado } from '../../services/atendimento'
import type { Acao, Andamento, Anexo, Atendimento } from '../../services/atendimento'

export function StatusAtendimentoBadge({ atendimento: a }: { atendimento: Atendimento }) {
  const s = STATUS[a.status]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${s.cor}`}>
      {s.nome}{a.resultado && ` · ${RESULTADOS[a.resultado]}`}
    </span>
  )
}

export function Prazo({ atendimento: a }: { atendimento: Atendimento }) {
  if (encerrado(a.status)) {
    return <span className="text-xs text-slate-500">Encerrado{a.concluidoEm && ` em ${dataBr(a.concluidoEm)}`}</span>
  }
  const dias = diasAte(a.prazo)
  const texto = dias < 0 ? `Vencido há ${-dias} dia${dias === -1 ? '' : 's'}` : dias === 0 ? 'Vence hoje' : `${dias} dia${dias === 1 ? '' : 's'}`
  const cor = dias < 0 ? 'text-red-700 font-semibold' : dias <= 5 ? 'text-amber-700 font-semibold' : 'text-slate-600'
  return <span className={`text-xs ${cor}`} title={`Prazo: ${dataBr(a.prazo)}`}>{texto} <span className="font-normal text-slate-500">({dataBr(a.prazo)})</span></span>
}

const ACOES: Record<Acao, string> = {
  ABERTURA: 'Pedido registrado', MENSAGEM_CIDADAO: 'Mensagem do cidadão', ENCAMINHAR: 'Encaminhado',
  RESPONDER: 'Resposta da prefeitura', PEDIR_INFORMACAO: 'A prefeitura pediu mais informações', NOTA_INTERNA: 'Nota interna',
  PRIORIZAR: 'Prioridade alterada', PRORROGAR: 'Prazo prorrogado', CONCLUIR: 'Concluído', ARQUIVAR: 'Arquivado', REABRIR: 'Reaberto',
}

export function Historico({ andamentos, interno, onBaixar }: {
  andamentos: Andamento[]
  interno?: boolean
  onBaixar: (anexo: Anexo) => void
}) {
  return (
    <ol className="relative pl-5 space-y-3 before:absolute before:left-1.5 before:top-1 before:bottom-1 before:w-px before:bg-slate-200">
      {andamentos.map(m => (
        <li key={m.id} className="relative">
          <span className="absolute -left-[18px] top-3 w-2.5 h-2.5 bg-white border-2 border-primary-500 rounded-full" />
          <div className={`rounded-lg p-3 ${interno && !m.publico ? 'bg-amber-50 border border-amber-200' : 'bg-slate-50'}`}>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-xs font-semibold text-slate-700">{ACOES[m.acao]}{m.setorNome && ` para ${m.setorNome}`}</span>
              {interno && !m.publico && <span className="text-xs text-amber-800">só a equipe vê</span>}
              <span className="text-xs text-slate-500 ml-auto">
                {m.autor && `${m.autor} · `}
                {new Date(m.criadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
              </span>
            </div>
            {m.comentario && <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap break-words">{m.comentario}</p>}
            {m.anexos.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {m.anexos.map(x => (
                  <button key={x.id} type="button" onClick={() => onBaixar(x)}
                    className="inline-flex items-center gap-1 text-xs text-primary-700 bg-white border border-slate-200 rounded px-2 py-1 hover:bg-primary-50 max-w-full">
                    <Paperclip size={12} className="flex-shrink-0" /><span className="truncate">{x.nome}</span>
                    <span className="text-slate-500 whitespace-nowrap">{Math.max(1, Math.round(x.tamanho / 1024))} KB</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

const LIMITE = 5 * 1024 * 1024

export function CampoAnexos({ arquivos, onChange, onErro }: {
  arquivos: File[]
  onChange: (a: File[]) => void
  onErro: (mensagem: string) => void
}) {
  const adicionar = (novos: File[]) => {
    if (novos.some(a => a.size > LIMITE)) return onErro('Cada arquivo pode ter até 5 MB')
    if (arquivos.length + novos.length > 3) return onErro('Envie no máximo 3 arquivos por vez')
    onErro('')
    onChange([...arquivos, ...novos])
  }
  return (
    <div>
      <label className="inline-flex items-center gap-1.5 text-sm text-primary-700 font-medium cursor-pointer hover:underline focus-within:underline">
        <Paperclip size={14} /> Anexar arquivos
        <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only"
          onChange={e => { adicionar(Array.from(e.target.files ?? [])); e.target.value = '' }} />
      </label>
      <span className="text-xs text-slate-500 ml-2">PDF, JPG ou PNG, até 3 arquivos de 5 MB</span>
      {arquivos.length > 0 && (
        <ul className="mt-2 space-y-1">
          {arquivos.map((a, i) => (
            <li key={i} className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 rounded px-2 py-1">
              <span className="truncate">{a.name}</span>
              <button type="button" aria-label={`Remover ${a.name}`} onClick={() => onChange(arquivos.filter((_, j) => j !== i))}
                className="ml-auto text-slate-500 hover:text-red-600"><X size={14} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function Aviso({ children }: { children: React.ReactNode }) {
  if (!children) return null
  return <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">{children}</div>
}
