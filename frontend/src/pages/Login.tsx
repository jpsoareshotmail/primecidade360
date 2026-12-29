import { useState } from 'react'
import { Link, Navigate, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import BarraAcessibilidade from '../components/layout/BarraAcessibilidade'
import Marca from '../components/layout/Marca'
import { isCidadao } from '../services/perfil'

export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [showSenha, setShowSenha] = useState(false)
  const [loading, setLoading] = useState(false)
  const [searchParams] = useSearchParams()
  const [error, setError] = useState<React.ReactNode>(
    searchParams.get('sessao') === 'expirada' ? 'Sua sessão expirou. Entre novamente.' : ''
  )
  const [emailReady, setEmailReady] = useState(false)
  const [senhaReady, setSenhaReady] = useState(false)
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const destino = (location.state as { de?: string } | null)?.de ?? '/administracao/painel'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ email, senha }, 'administracao')
      navigate(destino, { replace: true })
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

  // Sem isto, quem já entrou veria o formulário de novo
  if (user && !isCidadao(user.perfil) && !loading) return <Navigate to={destino} replace />

  return (
    <div className="min-h-screen flex flex-col bg-bg-page">
      <BarraAcessibilidade />
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3"><Marca /></div>
      <main id="conteudo" className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md bg-white border border-slate-200 border-t-4 border-t-primary-700 rounded-lg p-6 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-1">
              Administração
            </h1>
            <p className="text-slate-500 text-sm mb-8">
              Acesso restrito aos servidores da prefeitura.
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
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:ring-3 focus:ring-blue-100 bg-slate-50 focus:bg-white"
                  placeholder="nome@exemplo.com.br"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  readOnly={!emailReady}
                  onFocus={() => setEmailReady(true)}
                  autoComplete="off"
                />
              </div>

              {/* Password field */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Senha</label>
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
                className="w-full flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all disabled:cursor-not-allowed mt-2"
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
                    Entrar
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-600 text-center">
              <Link className="underline" to="/administracao/esqueci-senha">Esqueci a senha</Link>
              <span className="block mt-2">É cidadão? <Link className="underline" to="/cidadao">Entre pela área do cidadão</Link>.</span>
            </p>
          </div>
      </main>
    </div>
  )
}
