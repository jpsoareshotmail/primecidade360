import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import cityLogoIconSvg from '../../assets/city-logo-icon.svg'

export default function LandingNav() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-sm border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={cityLogoIconSvg} alt="Cidade360 logo" className="w-8 h-8" />
          <span className="font-bold text-slate-900 text-lg tracking-tight">
            Cidade<span className="text-blue-700">360</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link to="/#modulos"       className="hover:text-blue-700 transition-colors">Módulos</Link>
          <Link to="/#plataforma"    className="hover:text-blue-700 transition-colors">Plataforma</Link>
          <Link to="/#como-funciona" className="hover:text-blue-700 transition-colors">Como funciona</Link>
          <Link to="/contato"        className="hover:text-blue-700 transition-colors">Contato</Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link to="/login"
            className="text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors px-4 py-2">
            Entrar
          </Link>
          <Link to="/cadastro"
            className="text-sm font-semibold bg-blue-700 text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors shadow-sm">
            Criar conta grátis
          </Link>
        </div>

        <button className="md:hidden text-slate-600" onClick={() => setMenuOpen(v => !v)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-3">
          <Link to="/#modulos"       className="block text-sm text-slate-600 py-1.5 border-b border-slate-50" onClick={() => setMenuOpen(false)}>Módulos</Link>
          <Link to="/#plataforma"    className="block text-sm text-slate-600 py-1.5 border-b border-slate-50" onClick={() => setMenuOpen(false)}>Plataforma</Link>
          <Link to="/#como-funciona" className="block text-sm text-slate-600 py-1.5 border-b border-slate-50" onClick={() => setMenuOpen(false)}>Como funciona</Link>
          <Link to="/contato"        className="block text-sm text-slate-600 py-1.5" onClick={() => setMenuOpen(false)}>Contato</Link>
          <div className="flex gap-3 pt-3">
            <Link to="/login"    className="flex-1 text-center text-sm font-medium border border-slate-300 text-slate-700 px-4 py-2.5 rounded-lg" onClick={() => setMenuOpen(false)}>Entrar</Link>
            <Link to="/cadastro" className="flex-1 text-center text-sm font-semibold bg-blue-700 text-white px-4 py-2.5 rounded-lg" onClick={() => setMenuOpen(false)}>Criar conta</Link>
          </div>
        </div>
      )}
    </header>
  )
}
