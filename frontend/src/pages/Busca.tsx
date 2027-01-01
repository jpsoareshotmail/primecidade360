import { useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ExternalLink, Search } from 'lucide-react'
import { SERVICOS, Telefone } from './Inicio'
import { semAcento } from '../services/texto'
import { useCidade } from '../context/CidadeContext'
import { useItensPortal } from '../hooks/useItensPortal'
import { useNoticias } from '../hooks/useApi'
import { dataBr } from '../services/atendimento'

const PAGINAS = [
  { nome: 'Fazer um pedido', detalhe: 'Protocolo digital, serviços e documentos', to: '/atendimento?tipo=PROTOCOLO' },
  { nome: 'Ouvidoria', detalhe: 'Denúncia, reclamação, sugestão e elogio', to: '/atendimento?tipo=OUVIDORIA' },
  { nome: 'Acesso à informação', detalhe: 'e-SIC, dados e documentos públicos', to: '/atendimento?tipo=ESIC' },
  { nome: 'Acompanhar pedido', detalhe: 'Consulta de protocolo', to: '/atendimento?aba=acompanhar' },
  { nome: 'Área do cidadão', detalhe: 'Cadastro, login, IPTU e imóveis', to: '/cidadao' },
  { nome: 'Transparência', detalhe: 'Contratos, despesas, receitas e gastos', to: '/transparencia' },
  { nome: 'Obras', detalhe: 'Andamento das obras públicas', to: '/obras' },
  { nome: 'Indicadores da cidade', detalhe: 'Saúde, educação e finanças em números', to: '/indicadores' },
]
const LINK = 'font-semibold text-primary-800 hover:underline break-words'

/** Procura em tudo o que o site publica. Todas as palavras precisam aparecer. */
export default function Busca() {
  const { mapeamento } = useCidade()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [texto, setTexto] = useState(q)
  const { servicos, telefones, eventos, publicacoes, perguntas, vagas, isLoading } = useItensPortal()
  const { data: noticias = [], isLoading: carregandoNoticias } = useNoticias()

  const palavras = semAcento(q).split(/\s+/).filter(Boolean)
  const acha = (...partes: (string | undefined)[]) => {
    const t = semAcento(partes.filter(Boolean).join(' '))
    return palavras.length > 0 && palavras.every(p => t.includes(p))
  }
  const externo = (nome: string, link?: string) => link
    ? <a href={link} target="_blank" rel="noopener noreferrer" className={LINK}>{nome} <ExternalLink size={14} className="inline" /></a>
    : <span className="font-semibold text-primary-900 break-words">{nome}</span>
  const linha = (chave: string, titulo: ReactNode, detalhe?: string) =>
    <li key={chave} className="p-4">{titulo}{detalhe && <p className="text-sm text-slate-600 break-words">{detalhe}</p>}</li>

  const grupos: [string, ReactNode[]][] = [
    ['Serviços', [
      ...[...PAGINAS, ...(mapeamento ? [{ nome: 'Mapeamento por satélite', detalhe: 'Construções da cidade, área dos imóveis e IPTU', to: '/#mapeamento' }] : [])].filter(p => acha(p.nome, p.detalhe)).map(p => linha(p.nome, <Link to={p.to} className={LINK}>{p.nome}</Link>, p.detalhe)),
      ...[...SERVICOS['Cidadão'], ...SERVICOS.Empresas].filter(s => acha(s.nome, s.detalhe)).map(s => linha(s.nome, <Link to={s.to!} className={LINK}>{s.nome}</Link>, s.detalhe)),
      ...servicos.filter(s => acha(s.titulo, s.descricao)).map(s => linha(s.id, externo(s.titulo, s.link), s.descricao)),
    ]],
    ['Perguntas frequentes', perguntas.filter(p => acha(p.titulo, p.descricao)).map(p => linha(p.id, externo(p.titulo, p.link), p.descricao))],
    ['Telefones', telefones.filter(t => acha(t.titulo, t.grupo, t.local)).map(t => <li key={t.id} className="p-4"><Telefone t={t} /></li>)],
    ['Vagas de emprego', vagas.filter(v => acha(v.titulo, v.grupo, v.descricao, 'emprego')).map(v => linha(v.id, externo(v.titulo, v.link), [v.grupo, v.descricao].filter(Boolean).join(' · ')))],
    ['Agenda', eventos.filter(e => acha(e.titulo, e.descricao, e.local)).map(e => linha(e.id, externo(e.titulo, e.link), [dataBr(e.data!), e.horario, e.local].filter(Boolean).join(' · ')))],
    ['Publicações oficiais', publicacoes.filter(p => acha(p.titulo, p.grupo, p.descricao)).map(p => linha(p.id, externo(p.titulo, p.link), [p.grupo, dataBr(p.data!)].filter(Boolean).join(' · ')))],
    ['Notícias', noticias.filter(n => acha(n.titulo, n.resumo, n.conteudo)).map(n => linha(n.id, <Link to={`/noticias?id=${n.id}`} className={LINK}>{n.titulo}</Link>, n.resumo))],
  ]
  const total = grupos.reduce((s, [, l]) => s + l.length, 0)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <form role="search" className="flex gap-2" onSubmit={e => { e.preventDefault(); setParams({ q: texto.trim() }) }}>
        <input type="search" autoFocus={!q} className="input !py-3 !text-base" aria-label="Buscar no site" placeholder="O que você procura?" value={texto} onChange={e => setTexto(e.target.value)} />
        <button className="btn-primary flex items-center gap-2"><Search size={18} /> Buscar</button>
      </form>
      {palavras.length > 0 && !isLoading && !carregandoNoticias && (
        <p role="status" className="text-slate-700">
          {total === 0 ? <>Nada encontrado para "{q}". Tente outra palavra ou <Link className="underline text-primary-700" to="/atendimento">faça um pedido à prefeitura</Link>.</> : `${total} ${total === 1 ? 'resultado' : 'resultados'} para "${q}"`}
        </p>
      )}
      {grupos.filter(([, l]) => l.length > 0).map(([nome, l]) => (
        <section key={nome}>
          <h2 className="text-xl font-bold text-primary-900 mb-3">{nome}</h2>
          <ul className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">{l}</ul>
        </section>
      ))}
    </div>
  )
}
