import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import { EVENTO_FALHA_API } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { somenteLeitura } from '../../services/perfil'

const pageTitles: Record<string, string> = {
  '/app/dashboard':    'Dashboard',
  '/app/obras':        'Obras e Projetos',
  '/app/indicadores':  'Indicadores Municipais',
  '/app/atendimento':  'Atendimento ao Cidadão',
  '/app/atendimentos': 'Fila de Atendimento',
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
  const { user, loading } = useAuth()
  const [falhaApi, setFalhaApi] = useState(false)

  useEffect(() => {
    const avisar = () => setFalhaApi(true)
    window.addEventListener(EVENTO_FALHA_API, avisar)
    return () => window.removeEventListener(EVENTO_FALHA_API, avisar)
  }, [])

  useEffect(() => setFalhaApi(false), [location.key])
  const title = pageTitles[location.pathname] || 'Cidade360'

  return (
    <div className="flex h-screen overflow-hidden bg-bg-page">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header onMenuToggle={() => setSidebarOpen(true)} title={title} />
        <main className={`flex-1 overflow-y-auto p-4 sm:p-6 ${somenteLeitura(user?.perfil) ? 'somente-leitura' : ''}`}>
          {!loading && !user && location.pathname !== '/app/atendimento' && (
            <div className="mb-4 px-4 py-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-sm">
              Você está vendo o <strong>município de demonstração</strong>. Entre na sua conta para ver os dados da sua cidade.
            </div>
          )}
          {falhaApi && (
            <div role="alert" className="mb-4 px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between gap-3">
              <span>Parte dos dados não pôde ser carregada. Valores vazios ou zerados podem não ser reais.</span>
              <button onClick={() => window.location.reload()} className="font-semibold whitespace-nowrap hover:underline">Recarregar</button>
            </div>
          )}
          <Outlet key={location.key} />
        </main>
        <footer className="px-6 py-2.5 border-t border-slate-200 bg-white text-center text-xs text-slate-400">
          © 2026 Primety Inovações Tecnológicas. Todos os direitos reservados.
        </footer>
      </div>
    </div>
  )
}
