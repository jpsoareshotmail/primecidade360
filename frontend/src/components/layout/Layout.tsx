import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

const pageTitles: Record<string, string> = {
  '/':              'Dashboard',
  '/obras':         'Obras e Projetos',
  '/indicadores':   'Indicadores Municipais',
  '/denuncias':     'Denúncias dos Cidadãos',
  '/transparencia': 'Transparência Pública',
  '/noticias':      'Notícias',
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'PrimeCidade 360'

  return (
    <div className="flex h-screen overflow-hidden bg-bg-page">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header onMenuToggle={() => setSidebarOpen(true)} title={title} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
