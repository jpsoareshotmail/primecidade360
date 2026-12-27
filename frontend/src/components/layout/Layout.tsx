import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import { useAuth } from '../../context/AuthContext'
import { somenteLeitura } from '../../services/perfil'

const pageTitles: Record<string, string> = {
  '/app/dashboard':    'Dashboard',
  '/app/obras':        'Obras e Projetos',
  '/app/indicadores':  'Indicadores Municipais',
  '/app/denuncias':    'Denúncias dos Cidadãos',
  '/app/transparencia':'Transparência Pública',
  '/app/noticias':     'Notícias',
  '/app/cemiterio':       'Cemitério Municipal',
  '/app/saude':           'Saúde Municipal',
  '/app/educacao':        'Educação Municipal',
  '/app/seguranca':       'Segurança Pública',
  '/app/financas':        'Finanças Municipais',
  '/app/infraestrutura':  'Infraestrutura Urbana',
  '/app/meio-ambiente':   'Meio Ambiente',
  '/app/usuarios':        'Equipe do Município',
  '/app/municipes':       'Munícipes',
  '/app/empresas':        'Empresas',
  '/app/imoveis':         'Imóveis',
  '/app/perfil':       'Meu Perfil',
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { user } = useAuth()
  const title = pageTitles[location.pathname] || 'Cidade360'

  return (
    <div className="flex h-screen overflow-hidden bg-bg-page">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header onMenuToggle={() => setSidebarOpen(true)} title={title} />
        <main className={`flex-1 overflow-y-auto p-4 sm:p-6 ${somenteLeitura(user?.perfil) ? 'somente-leitura' : ''}`}>
          <Outlet key={location.key} />
        </main>
        <footer className="px-6 py-2.5 border-t border-slate-200 bg-white text-center text-xs text-slate-400">
          © 2026 Primety Inovações Tecnológicas. Todos os direitos reservados.
        </footer>
      </div>
    </div>
  )
}
