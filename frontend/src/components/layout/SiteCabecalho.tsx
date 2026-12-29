import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, Search, UserRound, X } from 'lucide-react'
import BarraAcessibilidade from './BarraAcessibilidade'
import Marca from './Marca'
import { useAuth } from '../../context/AuthContext'
import { isCidadao } from '../../services/perfil'
import { useItensPortal } from '../../hooks/useItensPortal'

/** Cabeçalho do site público. O acesso dos servidores fica em /administracao, sem link aqui. */
export default function SiteCabecalho() {
  const [aberto, setAberto] = useState(false)
  const { user } = useAuth()
  const conta = isCidadao(user?.perfil) ? { nome: user!.nome.split(' ')[0], to: '/cidadao/inicio' } : { nome: 'Área do cidadão', to: '/cidadao' }
  const { eventos, telefones, publicacoes, perguntas, vagas } = useItensPortal()
  const links = [
    { nome: 'Serviços', to: '/#servicos' },
    { nome: 'Notícias', to: '/noticias' },
    ...(eventos.length ? [{ nome: 'Agenda', to: '/#agenda' }] : []),
    ...(publicacoes.length ? [{ nome: 'Publicações', to: '/#publicacoes' }] : []),
    ...(vagas.length ? [{ nome: 'Vagas', to: '/#vagas' }] : []),
    { nome: 'Transparência', to: '/transparencia' },
    ...(telefones.length ? [{ nome: 'Telefones', to: '/#telefones' }] : []),
    ...(perguntas.length ? [{ nome: 'Dúvidas', to: '/#perguntas' }] : []),
  ]
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <BarraAcessibilidade plataforma />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[4.5rem] py-2 flex items-center justify-between gap-4">
        <Marca />
        <nav aria-label="Principal" className="hidden xl:flex items-center gap-5 text-sm font-medium text-slate-700">
          {links.map(l => <Link key={l.nome} to={l.to} className="hover:underline">{l.nome}</Link>)}
          <Link to="/busca" aria-label="Buscar no site" title="Buscar no site" className="p-2 text-primary-900 hover:bg-primary-50 rounded"><Search size={20} /></Link>
          <Link to={conta.to} className="btn-primary inline-flex items-center gap-2 whitespace-nowrap"><UserRound size={18} /> {conta.nome}</Link>
        </nav>
        <button className="xl:hidden p-2 text-primary-900" aria-expanded={aberto} aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => setAberto(a => !a)}>
          {aberto ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      {aberto && (
        <nav aria-label="Principal" className="xl:hidden border-t border-slate-200 px-4 py-2 max-h-[70vh] overflow-y-auto">
          {[conta.to === '/cidadao' ? conta : { ...conta, nome: 'Área do cidadão' }, { nome: 'Buscar no site', to: '/busca' }, ...links, { nome: 'A cidade', to: '/#cidade' }, { nome: 'Acompanhar pedido', to: '/atendimento?aba=acompanhar' }].map(l => (
            <Link key={l.nome} to={l.to} onClick={() => setAberto(false)} className="block py-3 font-medium text-primary-900 border-b border-slate-100 last:border-0">{l.nome}</Link>
          ))}
        </nav>
      )}
    </header>
  )
}
