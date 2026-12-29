import { useState } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle, Search } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { Aviso } from '../components/ui/AtendimentoPartes'
import { contasCidadaoApi, type ContaVistaPelaPrefeitura as Conta } from '../services/cidadao'
import { dataBr, mensagemDeErro } from '../services/atendimento'

/** O nome e o nascimento do cadastro do site, ao lado do registro municipal com o mesmo CPF. */
function Comparacao({ c }: { c: Conta }) {
  if (!c.registroNome) return <p className="text-sm text-slate-600">Não há munícipe com este CPF. Se confirmar, a pessoa não verá impostos nem imóveis.</p>
  const igual = c.registroNome.trim().toLowerCase() === c.nome.trim().toLowerCase() && c.registroNascimento === c.dataNascimento
  return (
    <p className={`text-sm flex gap-2 ${igual ? 'text-green-800' : 'text-amber-900'}`}>
      {igual ? <CheckCircle size={16} className="mt-0.5 flex-shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />}
      <span className="min-w-0 break-words">Munícipe com este CPF: {c.registroNome}{c.registroNascimento && `, nascimento ${dataBr(c.registroNascimento)}`}</span>
    </p>
  )
}

export default function ContasCidadao() {
  const [busca, setBusca] = useState('')
  const [pendentes, setPendentes] = useState(true)
  const [pagina, setPagina] = useState(0)
  const [erro, setErro] = useState('')
  const consultas = useQueryClient()
  const { data, isLoading, isError } = useQuery({
    queryKey: ['contas-cidadao', busca, pendentes, pagina], queryFn: () => contasCidadaoApi.listar(busca, pendentes, pagina), placeholderData: keepPreviousData,
  })

  const fazer = async (acao: Promise<unknown>) => {
    setErro('')
    try {
      await acao
    } catch (e) {
      setErro(mensagemDeErro(e, 'A alteração não foi feita. Tente novamente.'))
    }
    consultas.invalidateQueries({ queryKey: ['contas-cidadao'] })
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Contas de cidadãos</h1>
        <p className="text-slate-600">Confira um documento com foto antes de confirmar: a confirmação libera os impostos e imóveis do CPF.</p>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input type="search" className="input !pl-10" placeholder="Nome, e-mail ou CPF" aria-label="Buscar conta" value={busca} onChange={e => { setBusca(e.target.value); setPagina(0) }} />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pendentes} onChange={e => { setPendentes(e.target.checked); setPagina(0) }} /> Só as que faltam confirmar</label>
      </div>
      {erro && <Aviso>{erro}</Aviso>}
      {isLoading && <LoadingSpinner size="sm" />}
      {isError && <Aviso>Não foi possível carregar as contas.</Aviso>}
      {data?.content.length === 0 && <p className="card text-slate-600">{pendentes ? 'Nenhuma conta esperando confirmação.' : 'Nenhuma conta encontrada.'}</p>}
      {data?.content.map(c => (
        <div key={c.id} className="card flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1 flex-1 basis-72">
            <p className="font-semibold text-slate-900 break-words">{c.nome}{!c.ativo && <span className="ml-2 text-xs bg-red-100 text-red-800 rounded px-2 py-0.5">Bloqueada</span>}</p>
            <p className="text-sm text-slate-600 break-words">CPF {c.cpf} · nascimento {dataBr(c.dataNascimento)}</p>
            <p className="text-sm text-slate-600 break-words">{[c.email, c.telefone, `cadastro em ${dataBr(c.criadoEm)}`].filter(Boolean).join(' · ')}</p>
            {c.verificadoEm ? <p className="text-sm text-green-800 flex gap-2"><CheckCircle size={16} className="mt-0.5" /> Identidade confirmada em {dataBr(c.verificadoEm)}</p> : <Comparacao c={c} />}
          </div>
          <div className="flex flex-wrap gap-2" data-editar>
            {c.verificadoEm
              ? <button className="btn-secondary" onClick={() => window.confirm(`Desfazer a confirmação de ${c.nome}? A pessoa deixa de ver impostos e imóveis.`) && fazer(contasCidadaoApi.desfazer(c.id))}>Desfazer confirmação</button>
              : <button className="btn-primary" onClick={() => window.confirm(`Você conferiu o documento de ${c.nome}, CPF ${c.cpf}?`) && fazer(contasCidadaoApi.verificar(c.id))}>Confirmar identidade</button>}
            <button className="btn-secondary" onClick={() => (!c.ativo || window.confirm(`Bloquear a conta de ${c.nome}?`)) && fazer(contasCidadaoApi.mudarAcesso(c.id, !c.ativo))}>{c.ativo ? 'Bloquear' : 'Desbloquear'}</button>
          </div>
        </div>
      ))}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button className="btn-secondary disabled:opacity-50" disabled={pagina === 0} onClick={() => setPagina(p => p - 1)}>Anterior</button>
          <span className="text-sm">Página {pagina + 1} de {data.totalPages}</span>
          <button className="btn-secondary disabled:opacity-50" disabled={pagina + 1 >= data.totalPages} onClick={() => setPagina(p => p + 1)}>Próxima</button>
        </div>
      )}
    </div>
  )
}
