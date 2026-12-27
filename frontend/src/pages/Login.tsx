import { useState } from 'react'
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom'
import { Eye, EyeOff, LogIn, CheckCircle, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import cityHeroSvg from '../assets/city-hero.svg'
import cityLogoIconSvg from '../assets/city-logo-icon.svg'

export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [showSenha, setShowSenha] = useState(false)
  const [loading, setLoading] = useState(false)
  const [searchParams] = useSearchParams()
  const [error, setError] = useState(
    searchParams.get('sessao') === 'expirada' ? 'Sua sessão expirou. Entre novamente.' : ''
  )
  const [emailReady, setEmailReady] = useState(false)
  const [senhaReady, setSenhaReady] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ email, senha })
      navigate((location.state as { de?: string } | null)?.de ?? '/app/dashboard', { replace: true })
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number; data?: { codigo?: string } } })?.response?.status
      const codigo = (err as { response?: { data?: { codigo?: string } } })?.response?.data?.codigo
      if (status === 403 && codigo === 'CONTA_INATIVA') {
        navigate(`/ativar/reenviar?email=${encodeURIComponent(email)}`)
        return
      }
      setError(status === 401
        ? 'E-mail ou senha inválidos. Verifique suas credenciais e tente novamente.'
        : 'Não foi possível entrar agora. Tente novamente em instantes.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* ── LEFT PANEL (40%) — blue/dark with city illustration ── */}
      <div className="hidden lg:flex lg:w-[40%] relative flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
        {/* Background city image */}
        <div className="absolute inset-0">
          <img
            src={cityHeroSvg}
            alt=""
            role="presentation"
            className="w-full h-full object-cover opacity-60"
            style={{ objectPosition: 'center bottom' }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-slate-900/70 to-indigo-900/80" />
        </div>

        {/* Content over image */}
        <div className="relative z-10 p-8 lg:p-10">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <img src={cityLogoIconSvg} alt="Cidade360" className="w-9 h-9" />
            <span className="font-bold text-white text-xl tracking-tight">
              Cidade<span className="text-blue-400">360</span>
            </span>
          </Link>
        </div>

        <div className="relative z-10 p-8 lg:p-10 pb-12">
          <div className="mb-8">
            <h2 className="text-2xl lg:text-3xl font-extrabold text-white mb-3 leading-tight">
              Gestão municipal<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
                inteligente e eficiente
              </span>
            </h2>
            <p className="text-blue-200 text-sm leading-relaxed max-w-xs">
              Acesse o painel de controle do seu município e tome decisões baseadas em dados reais.
            </p>
          </div>

          {/* Benefits */}
          <div className="space-y-3">
            {[
              'Dados de todas as secretarias em tempo real',
              'Indicadores de saúde, educação e segurança',
              'Relatórios automáticos e transparência total',
            ].map(b => (
              <div key={b} className="flex items-start gap-3">
                <CheckCircle size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="text-blue-200 text-sm">{b}</span>
              </div>
            ))}
          </div>

          {/* Stat chips */}
          <div className="mt-8 flex flex-wrap gap-2">
            {[
              { v: '120+', l: 'municípios' },
              { v: '2.3M', l: 'cidadãos' },
              { v: '98%',  l: 'satisfação' },
            ].map(s => (
              <div key={s.l} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-3 py-1.5 text-center">
                <div className="text-white font-bold text-sm">{s.v}</div>
                <div className="text-blue-300 text-xs">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL (60%) — white form ── */}
      <div className="flex-1 lg:w-[60%] flex flex-col bg-white">

        {/* Top bar with back link */}
        <div className="flex items-center justify-between px-6 sm:px-10 py-5 border-b border-slate-100">
          <Link to="/"
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-700 transition-colors font-medium">
            <ArrowLeft size={14} />
            <span>Voltar para o início</span>
          </Link>
          <span className="text-sm text-slate-400">
            Não tem conta?{' '}
            <Link to="/cadastro" className="text-blue-700 font-semibold hover:underline">
              Criar agora
            </Link>
          </span>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-6 sm:px-10 py-12">
          <div className="w-full max-w-md">

            {/* Mobile logo (shown only on small screens) */}
            <div className="lg:hidden flex items-center gap-2 mb-8">
              <img src={cityLogoIconSvg} alt="Cidade360" className="w-8 h-8" />
              <span className="font-bold text-slate-900 text-lg">
                Cidade<span className="text-blue-700">360</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1">
              Bem-vindo de volta
            </h1>
            <p className="text-slate-500 text-sm mb-8">
              Acesse o painel de gestão do seu município.
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email field */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  E-mail institucional
                </label>
                <input
                  type="email"
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:ring-3 focus:ring-blue-100 bg-slate-50 focus:bg-white"
                  placeholder="seu@municipio.gov.br"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  readOnly={!emailReady}
                  onFocus={() => setEmailReady(true)}
                  autoComplete="off"
                />
              </div>

              {/* Password field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-semibold text-slate-700">
                    Senha
                  </label>
                  <a href="#" className="text-xs text-blue-600 hover:underline font-medium">
                    Esqueceu a senha?
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showSenha ? 'text' : 'password'}
                    required
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-11 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:ring-3 focus:ring-blue-100 bg-slate-50 focus:bg-white"
                    placeholder="••••••••"
                    value={senha}
                    onChange={e => setSenha(e.target.value)}
                    readOnly={!senhaReady}
                    onFocus={() => setSenhaReady(true)}
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSenha(v => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showSenha ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 disabled:from-blue-400 disabled:to-blue-400 text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Entrando...
                  </>
                ) : (
                  <>
                    <LogIn size={16} />
                    Entrar na plataforma
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-slate-100" />
              <span className="text-xs text-slate-400 font-medium">acesso público</span>
              <div className="flex-1 h-px bg-slate-100" />
            </div>

            {/* Public access links */}
            <div className="grid grid-cols-2 gap-3">
              <Link to="/denuncias"
                className="text-center text-xs text-blue-700 hover:text-blue-900 font-semibold py-2.5 px-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors border border-blue-100">
                Registrar Denúncia
              </Link>
              <Link to="/app/transparencia"
                className="text-center text-xs text-blue-700 hover:text-blue-900 font-semibold py-2.5 px-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors border border-blue-100">
                Ver Transparência
              </Link>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <div className="px-6 sm:px-10 py-4 border-t border-slate-100">
          <p className="text-xs text-slate-400 text-center">
            © 2026 Primety Inovações Tecnológicas · LGPD Compliant · Dados hospedados no Brasil
          </p>
        </div>
      </div>
    </div>
  )
}
