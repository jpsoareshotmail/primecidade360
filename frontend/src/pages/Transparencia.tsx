import { useState } from 'react'
import { FileText, TrendingDown, TrendingUp, ExternalLink } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ErroCarregamento from '../components/ui/ErroCarregamento'
import { useContratos, useDespesas, useReceitas } from '../hooks/useApi'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

function formatDate(dateStr: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('pt-BR')
}

type Tab = 'contratos' | 'despesas' | 'receitas'

export default function Transparencia() {
  const [tab, setTab] = useState<Tab>('contratos')

  const { data: contratos, isLoading: lcont, isError: erroContratos, refetch: recarregarContratos } = useContratos()
  const { data: despesas, isLoading: ldesp, isError: erroDespesas, refetch: recarregarDespesas } = useDespesas()
  const { data: receitas, isLoading: lrec, isError: erroReceitas, refetch: recarregarReceitas } = useReceitas()

  const totalContratos = contratos?.reduce((s, c) => s + (c.valor || 0), 0) || 0
  const totalDespesas = despesas?.reduce((s, d) => s + (d.valor || 0), 0) || 0
  const totalReceitas = receitas?.reduce((s, r) => s + (r.valor || 0), 0) || 0

  const TABS = [
    { key: 'contratos' as Tab, label: 'Contratos', count: contratos?.length },
    { key: 'despesas'  as Tab, label: 'Despesas',  count: despesas?.length },
    { key: 'receitas'  as Tab, label: 'Receitas',  count: receitas?.length },
  ]

  if (erroContratos || erroDespesas || erroReceitas) {
    return <ErroCarregamento onRetry={() => { recarregarContratos(); recarregarDespesas(); recarregarReceitas() }} />
  }

  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="bg-violet-100 p-2.5 rounded-lg"><FileText size={20} className="text-violet-700" /></div>
            <div>
              <p className="text-sm text-slate-500">Total em Contratos</p>
              <p className="text-lg font-bold text-violet-700">{formatCurrency(totalContratos)}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="bg-red-100 p-2.5 rounded-lg"><TrendingDown size={20} className="text-red-600" /></div>
            <div>
              <p className="text-sm text-slate-500">Total de Despesas</p>
              <p className="text-lg font-bold text-red-600">{formatCurrency(totalDespesas)}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2.5 rounded-lg"><TrendingUp size={20} className="text-green-700" /></div>
            <div>
              <p className="text-sm text-slate-500">Total de Receitas</p>
              <p className="text-lg font-bold text-green-700">{formatCurrency(totalReceitas)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit max-w-full overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t.label}
            {t.count !== undefined && (
              <span className="bg-slate-200 text-slate-600 text-xs px-1.5 py-0.5 rounded-full">{t.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Tables */}
      {tab === 'contratos' && (
        lcont ? <LoadingSpinner /> : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Número</th>
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Objeto</th>
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Fornecedor</th>
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Valor</th>
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Modalidade</th>
                  <th className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody>
                {(contratos || []).map(c => (
                  <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4 font-mono text-xs text-slate-600">{c.numero}</td>
                    <td className="py-3 pr-4 max-w-xs">
                      <p className="truncate text-slate-800 font-medium">{c.objeto}</p>
                      <p className="text-xs text-slate-400">{formatDate(c.dataAssinatura)}</p>
                    </td>
                    <td className="py-3 pr-4 hidden md:table-cell">
                      <p className="text-slate-700 truncate max-w-44">{c.fornecedorNome}</p>
                      <p className="text-xs text-slate-400 font-mono">{c.fornecedorCnpj}</p>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-800 whitespace-nowrap">{formatCurrency(c.valor)}</td>
                    <td className="py-3 pr-4 hidden sm:table-cell">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">{c.modalidade}</span>
                    </td>
                    <td className="py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        c.status === 'VIGENTE' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                      }`}>{c.status}</span>
                      {c.linkDocumento && (
                        <a href={c.linkDocumento} target="_blank" rel="noopener noreferrer" className="ml-1.5 text-primary-600 hover:text-primary-800">
                          <ExternalLink size={12} className="inline" />
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === 'despesas' && (
        ldesp ? <LoadingSpinner /> : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Descrição</th>
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Categoria</th>
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Valor</th>
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Data</th>
                  <th className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Credor</th>
                </tr>
              </thead>
              <tbody>
                {(despesas || []).map(d => (
                  <tr key={d.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4">
                      <p className="text-slate-800 font-medium line-clamp-2">{d.descricao}</p>
                      <p className="text-xs font-mono text-slate-400">{d.numeroEmpenho}</p>
                    </td>
                    <td className="py-3 pr-4 hidden sm:table-cell">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">{d.categoria}</span>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-red-600 whitespace-nowrap">{formatCurrency(d.valor)}</td>
                    <td className="py-3 pr-4 text-slate-500 hidden md:table-cell">{formatDate(d.dataDespesa)}</td>
                    <td className="py-3 text-slate-600 truncate max-w-40 hidden md:table-cell">{d.credor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === 'receitas' && (
        lrec ? <LoadingSpinner /> : (
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Descrição</th>
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Categoria</th>
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Valor</th>
                  <th className="text-left pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Data</th>
                  <th className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Fonte</th>
                </tr>
              </thead>
              <tbody>
                {(receitas || []).map(r => (
                  <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4">
                      <p className="text-slate-800 font-medium line-clamp-2">{r.descricao}</p>
                    </td>
                    <td className="py-3 pr-4 hidden sm:table-cell">
                      <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">{r.categoria}</span>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-green-700 whitespace-nowrap">{formatCurrency(r.valor)}</td>
                    <td className="py-3 pr-4 text-slate-500 hidden md:table-cell">{formatDate(r.dataReceita)}</td>
                    <td className="py-3 text-slate-600 truncate max-w-40 hidden md:table-cell">{r.fonte}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  )
}
