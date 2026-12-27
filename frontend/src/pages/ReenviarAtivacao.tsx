import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Mail, CheckCircle, ArrowLeft, RefreshCw, Loader2 } from 'lucide-react'
import cityLogoIconSvg from '../assets/city-logo-icon.svg'

type Estado = 'form' | 'loading' | 'sucesso' | 'erro'

export default function ReenviarAtivacao() {
  const [searchParams] = useSearchParams()
  const emailInicial = searchParams.get('email') ?? ''

  const [email, setEmail] = useState(emailInicial)
  const [novoEmail, setNovoEmail] = useState('')
  const [alterarEmail, setAlterarEmail] = useState(false)
  const [estado, setEstado] = useState<Estado>('form')
  const [erroMsg, setErroMsg] = useState('')

  async function handleEnviar(e: React.FormEvent) {
    e.preventDefault()
    setEstado('loading')
    setErroMsg('')
    try {
      const destEmail = alterarEmail && novoEmail.trim() ? novoEmail.trim() : email
      const res = await fetch('/api/v1/auth/reenviar-ativacao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, novoEmail: alterarEmail ? novoEmail.trim() : undefined }),
      })
      const data = await res.json()
      if (!res.ok) {
        setErroMsg(data.erro ?? 'Erro ao reenviar. Tente novamente.')
        setEstado('erro')
        return
      }
      if (alterarEmail && novoEmail.trim()) setEmail(destEmail)
      setEstado('sucesso')
    } catch {
      setErroMsg('Sem conexão com o servidor. Tente novamente.')
      setEstado('erro')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col items-center justify-center px-4">
      <Link to="/" className="flex items-center gap-2.5 mb-10">
        <img src={cityLogoIconSvg} alt="Cidade360" className="w-9 h-9" />
        <span className="font-bold text-slate-900 text-lg">
          Cidade<span className="text-blue-700">360</span>
        </span>
      </Link>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-10 max-w-md w-full">

        {/* Success */}
        {estado === 'sucesso' ? (
          <div className="text-center">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-30" />
              <div className="relative w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
                <CheckCircle size={36} className="text-emerald-600" />
              </div>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">E-mail enviado!</h2>
            <p className="text-slate-500 text-sm mb-8">
              Enviamos um novo link de ativação para{' '}
              <strong className="text-slate-700">{email}</strong>.{' '}
              Verifique sua caixa de entrada e spam.
            </p>
            <Link
              to="/login"
              className="w-full inline-block bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 text-center text-sm">
              Voltar para o login
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <Mail size={20} className="text-blue-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Reenviar link de ativação</h2>
                <p className="text-slate-400 text-xs">Sua conta ainda não foi ativada</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              A conta cadastrada com{' '}
              <strong className="text-slate-800">{emailInicial || 'este e-mail'}</strong>{' '}
              ainda precisa ser ativada. Clique abaixo para receber um novo link.
            </p>

            {erroMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-4">
                {erroMsg}
              </div>
            )}

            <form onSubmit={handleEnviar} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  E-mail atual
                </label>
                <input
                  type="email"
                  value={email}
                  readOnly
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-slate-50 text-slate-500 cursor-not-allowed outline-none" />
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={alterarEmail}
                  onChange={e => setAlterarEmail(e.target.checked)}
                  className="w-4 h-4 accent-blue-700 rounded flex-shrink-0" />
                <span className="text-sm text-slate-600">Quero usar um e-mail diferente</span>
              </label>

              {alterarEmail && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Novo e-mail
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="novo@municipio.gov.br"
                    value={novoEmail}
                    onChange={e => setNovoEmail(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-slate-50 focus:bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
                </div>
              )}

              <button
                type="submit"
                disabled={estado === 'loading'}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 disabled:from-blue-400 disabled:to-blue-400 text-white font-bold py-3.5 rounded-xl transition-all shadow-sm text-sm hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed mt-2">
                {estado === 'loading' ? (
                  <><Loader2 size={15} className="animate-spin" /> Enviando...</>
                ) : (
                  <><RefreshCw size={15} /> Reenviar link de ativação</>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 text-center">
              <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-blue-700 transition-colors">
                <ArrowLeft size={13} /> Voltar para o login
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
