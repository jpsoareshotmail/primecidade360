import { Link } from 'react-router-dom'
import { Phone, Mail, CheckCircle } from 'lucide-react'
import cityLogoIconSvg from '../../assets/city-logo-icon.svg'

export default function LandingFooter() {
  return (
    <footer id="contato" className="bg-slate-900 text-slate-400 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <img src={cityLogoIconSvg} alt="Cidade360" className="w-8 h-8" />
              <span className="font-bold text-white text-base">
                Cidade<span className="text-blue-400">360</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed mb-5 max-w-xs text-slate-400">
              Plataforma de inteligência municipal que conecta dados, gestores e cidadãos em uma visão unificada da cidade.
            </p>
            <div className="space-y-2 text-sm text-slate-400">
              <div className="flex items-center gap-2.5">
                <Phone size={14} className="text-slate-500" />
                <a href="https://wa.me/5511973136296" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors">
                  +55 11 97313-6296
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail size={14} className="text-slate-500" />
                <span>contato@primety.com.br</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm mb-4">Plataforma</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/#modulos"       className="hover:text-white transition-colors">Módulos</Link></li>
              <li><Link to="/#plataforma"    className="hover:text-white transition-colors">Dashboard</Link></li>
              <li><Link to="/#como-funciona" className="hover:text-white transition-colors">Como funciona</Link></li>
              <li><Link to="/app/dashboard"  className="hover:text-white transition-colors">Demonstração</Link></li>
              <li><Link to="/contato"        className="hover:text-white transition-colors">Contato</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm mb-4">Acesso</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/cadastro"  className="hover:text-white transition-colors">Criar conta</Link></li>
              <li><Link to="/login"     className="hover:text-white transition-colors">Entrar</Link></li>
              <li><Link to="/denuncias" className="hover:text-white transition-colors">Registrar Denúncia</Link></li>
            </ul>
          </div>
        </div>
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <span>© 2026 Primety Inovações Tecnológicas. Todos os direitos reservados.</span>
          <div className="flex items-center gap-2">
            <CheckCircle size={12} className="text-emerald-500" />
            <span>LGPD Compliant · Dados hospedados no Brasil</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
