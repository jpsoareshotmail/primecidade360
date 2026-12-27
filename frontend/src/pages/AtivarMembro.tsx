import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { CheckCircle, XCircle, Loader2, Eye, EyeOff, Check, X } from 'lucide-react'
import cityLogoIconSvg from '../assets/city-logo-icon.svg'

// ── Password strength ──────────────────────────────────────────

const REGRAS = [
  { id: 'len',     label: 'Mínimo 8 caracteres',  test: (s: string) => s.length >= 8 },
  { id: 'upper',   label: 'Letra maiúscula (A–Z)', test: (s: string) => /[A-Z]/.test(s) },
  { id: 'lower',   label: 'Letra minúscula (a–z)', test: (s: string) => /[a-z]/.test(s) },
  { id: 'digit',   label: 'Número (0–9)',           test: (s: string) => /\d/.test(s) },
  { id: 'special', label: 'Símbolo (!@#$%...)',     test: (s: string) => /[^A-Za-z0-9]/.test(s) },
]

function avaliarSenha(s: string) {
  return REGRAS.map(r => ({ ...r, ok: r.test(s) }))
}

const NIVEIS = [
  { min: 0, max: 1, label: 'Muito fraca', color: 'bg-red-500',     text: 'text-red-600' },
  { min: 2, max: 2, label: 'Fraca',       color: 'bg-orange-400',  text: 'text-orange-600' },
  { min: 3, max: 3, label: 'Razoável',    color: 'bg-yellow-400',  text: 'text-yellow-600' },
  { min: 4, max: 4, label: 'Boa',         color: 'bg-blue-500',    text: 'text-blue-600' },
  { min: 5, max: 5, label: 'Forte',       color: 'bg-emerald-500', text: 'text-emerald-600' },
]

function nivel(checks: ReturnType<typeof avaliarSenha>) {
  const score = checks.filter(c => c.ok).length
  return NIVEIS.find(n => score >= n.min && score <= n.max) ?? NIVEIS[0]
}

// ── Page ───────────────────────────────────────────────────────

type Estado = 'form' | 'loading' | 'sucesso' | 'ja_ativo' | 'erro_token' | 'erro_expirado' | 'erro_geral'

export default function AtivarMembro() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''

  const [estado, setEstado] = useState<Estado>(token ? 'form' : 'erro_token')
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [tocou, setTocou] = useState(false)
  const [erro, setErro] = useState('')

  const checks = avaliarSenha(senha)
  const niv    = nivel(checks)
  const score  = checks.filter(c => c.ok).length
  const forte  = score === REGRAS.length
  const senhasIguais = senha === confirmar

  const ativar = async () => {
    if (!forte) { setErro('A senha não atende a todos os requisitos de segurança'); return }
    if (!senhasIguais) { setErro('As senhas não coincidem'); return }
    setErro('')
    setEstado('loading')
    try {
      const res = await fetch('/api/v1/auth/ativar-membro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, senha }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.codigo === 'JA_ATIVO') { setEstado('ja_ativo'); return }
      if (res.ok) { setEstado('sucesso'); return }
      if (res.status === 404) { setEstado('erro_token'); return }
      if (res.status === 410) { setEstado('erro_expirado'); return }
      setEstado('erro_geral')
    } catch {
      setEstado('erro_geral')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col items-center justify-center px-4 py-10">
      <Link to="/" className="flex items-center gap-2.5 mb-10">
        <img src={cityLogoIconSvg} alt="Cidade360" className="w-9 h-9" />
        <span className="font-bold text-slate-900 text-lg">
          Cidade<span className="text-blue-700">360</span>
        </span>
      </Link>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-10 max-w-md w-full">

        {estado === 'form' && (
          <>
            <div className="text-center mb-7">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🏛️</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Crie sua senha</h2>
              <p className="text-slate-500 text-sm">Defina uma senha forte para ativar seu acesso ao Cidade360.</p>
            </div>

            <div className="space-y-4">
              {erro && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  <XCircle size={14} className="flex-shrink-0" /> {erro}
                </div>
              )}

              {/* Senha */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Nova senha</label>
                <div className="relative">
                  <input
                    type={mostrarSenha ? 'text' : 'password'}
                    className="input pr-10"
                    placeholder="Crie uma senha forte"
                    value={senha}
                    onChange={e => { setSenha(e.target.value); setTocou(true) }}
                    onKeyDown={e => e.key === 'Enter' && ativar()}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {/* Barra de força */}
                {tocou && senha.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${niv.color}`}
                          style={{ width: `${(score / REGRAS.length) * 100}%` }}
                        />
                      </div>
                      <span className={`text-xs font-medium ${niv.text} w-20 text-right`}>{niv.label}</span>
                    </div>

                    {/* Checklist */}
                    <ul className="space-y-1 pt-1">
                      {checks.map(c => (
                        <li key={c.id} className={`flex items-center gap-1.5 text-xs ${c.ok ? 'text-emerald-600' : 'text-slate-400'}`}>
                          {c.ok
                            ? <Check size={11} className="flex-shrink-0" />
                            : <X    size={11} className="flex-shrink-0" />}
                          {c.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Confirmar */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Confirmar senha</label>
                <div className="relative">
                  <input
                    type={mostrarSenha ? 'text' : 'password'}
                    className={`input pr-10 ${confirmar.length > 0 ? (senhasIguais ? 'border-emerald-400 focus:ring-emerald-300' : 'border-red-300 focus:ring-red-200') : ''}`}
                    placeholder="Repita a senha"
                    value={confirmar}
                    onChange={e => setConfirmar(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && ativar()}
                    autoComplete="new-password"
                  />
                  {confirmar.length > 0 && (
                    <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${senhasIguais ? 'text-emerald-500' : 'text-red-400'}`}>
                      {senhasIguais ? <Check size={15} /> : <X size={15} />}
                    </span>
                  )}
                </div>
                {confirmar.length > 0 && !senhasIguais && (
                  <p className="text-xs text-red-500 mt-1">As senhas não coincidem</p>
                )}
              </div>

              <button
                onClick={ativar}
                disabled={!forte || !senhasIguais || !confirmar}
                className="w-full bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                Ativar minha conta
              </button>
            </div>
          </>
        )}

        {estado === 'loading' && (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <Loader2 size={28} className="text-blue-600 animate-spin" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Ativando sua conta…</h2>
            <p className="text-slate-500 text-sm">Aguarde um instante.</p>
          </div>
        )}

        {estado === 'sucesso' && (
          <div className="text-center">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-30" />
              <div className="relative w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
                <CheckCircle size={36} className="text-emerald-600" />
              </div>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Conta ativada!</h2>
            <p className="text-slate-500 text-sm mb-8">
              Sua senha foi definida. Faça login para acessar o painel do município.
            </p>
            <Link
              to="/login"
              className="w-full inline-block bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 text-center">
              Ir para o login
            </Link>
          </div>
        )}

        {estado === 'ja_ativo' && (
          <div className="text-center">
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={36} className="text-blue-600" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Conta já ativada</h2>
            <p className="text-slate-500 text-sm mb-8">
              Esta conta já foi ativada. Você pode fazer login normalmente.
            </p>
            <Link
              to="/login"
              className="w-full inline-block bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 text-center">
              Ir para o login
            </Link>
          </div>
        )}

        {estado === 'erro_token' && (
          <div className="text-center">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <XCircle size={36} className="text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Link inválido</h2>
            <p className="text-slate-500 text-sm mb-8">
              Este link de ativação não é válido ou já foi utilizado. Solicite um novo convite ao administrador do município.
            </p>
            <Link to="/login" className="text-blue-700 font-semibold hover:underline text-sm">
              Ir para o login
            </Link>
          </div>
        )}

        {estado === 'erro_expirado' && (
          <div className="text-center">
            <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <XCircle size={32} className="text-amber-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Link expirado</h2>
            <p className="text-slate-500 text-sm mb-8">
              O link expirou (válido por 72 horas). Solicite um novo convite ao administrador do município.
            </p>
            <Link to="/login" className="text-blue-700 font-semibold hover:underline text-sm">
              Ir para o login
            </Link>
          </div>
        )}

        {estado === 'erro_geral' && (
          <div className="text-center">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <XCircle size={36} className="text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Erro ao ativar</h2>
            <p className="text-slate-500 text-sm mb-8">
              Ocorreu um problema. Tente novamente ou entre em contato com o suporte.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setEstado('form')}
                className="text-blue-700 font-semibold hover:underline text-sm"
              >
                Tentar novamente
              </button>
              <Link to="/contato" className="text-slate-400 hover:underline text-sm">
                Falar com suporte
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
