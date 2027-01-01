import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import BarraAcessibilidade from './BarraAcessibilidade'
import AvisoFalhaApi from '../ui/AvisoFalhaApi'
import { useAuth } from '../../context/AuthContext'
import { somenteLeitura } from '../../services/perfil'

const pageTitles: Record<string, string> = {
  '/administracao/painel':    'Painel',
  '/administracao/obras':        'Obras e Projetos',
  '/administracao/indicadores':  'Indicadores Municipais',
  '/administracao/atendimento':  'Atendimento ao Cidadão',
  '/administracao/atendimentos': 'Fila de Atendimento',
  '/administracao/transparencia':'Transparência Pública',
  '/administracao/noticias':     'Notícias',
  '/administracao/cemiterio':       'Cemitério Municipal',
  '/administracao/saude':           'Saúde Municipal',
  '/administracao/educacao':        'Educação Municipal',
  '/administracao/seguranca':       'Segurança Pública',
  '/administracao/financas':        'Finanças Municipais',
  '/administracao/infraestrutura':  'Infraestrutura Urbana',
  '/administracao/meio-ambiente':   'Meio Ambiente',
  '/administracao/site':            'Site da cidade',
  '/administracao/usuarios':        'Equipe do Município',
  '/administracao/municipes':       'Munícipes',
  '/administracao/empresas':        'Empresas',
  '/administracao/imoveis':         'Imóveis',
  '/administracao/mapa-iptu':       'Mapa do IPTU',
  '/administracao/perfil':       'Meu Perfil',
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { user } = useAuth()
  const title = pageTitles[location.pathname] || 'Prefeitura'

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-bg-page">
      <BarraAcessibilidade />
      <div className="flex flex-1 min-h-0">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header onMenuToggle={() => setSidebarOpen(true)} title={title} />
        <main id="conteudo" className={`flex-1 overflow-y-auto p-4 sm:p-6 ${somenteLeitura(user?.perfil) ? 'somente-leitura' : ''}`}>
          <AvisoFalhaApi key={location.key} />
          <Outlet key={location.key} />
        </main>
        <footer className="px-6 py-2.5 border-t border-slate-200 bg-white text-center text-xs text-slate-400">
          © 2026 <a href="https://www.primety.com.br" target="_blank" rel="noopener" className="underline hover:text-primary-800">Primety Inovações Tecnológicas</a>. Todos os direitos reservados.
        </footer>
      </div>
      </div>
    </div>
  )
}
