import { useEffect, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { CheckCircle, XCircle, Loader2, Building2 } from 'lucide-react'
import cityLogoIconSvg from '../assets/city-logo-icon.svg'

type Estado = 'loading' | 'sucesso' | 'ja_ativo' | 'erro_token' | 'erro_expirado' | 'erro_geral'

export default function Ativar() {
  const [searchParams] = useSearchParams()
  const [estado, setEstado] = useState<Estado>('loading')
  const token = searchParams.get('token')
  const chamado = useRef(false)

  useEffect(() => {
    if (chamado.current) return
    chamado.current = true

    if (!token) { setEstado('erro_token'); return }

    fetch(`/api/v1/auth/ativar?token=${encodeURIComponent(token)}`)
      .then(async r => {
        const data = await r.json().catch(() => ({}))
        if (r.ok && data.codigo === 'JA_ATIVO') { setEstado('ja_ativo'); return }
        if (r.ok) { setEstado('sucesso'); return }
        if (r.status === 404) { setEstado('erro_token'); return }
        if (r.status === 410) { setEstado('erro_expirado'); return }
        setEstado('erro_geral')
      })
      .catch(() => setEstado('erro_geral'))
  }, [token])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col items-center justify-center px-4">
      <Link to="/" className="flex items-center gap-2.5 mb-10">
        <img src={cityLogoIconSvg} alt="Cidade360" className="w-9 h-9" />
        <span className="font-bold text-slate-900 text-lg">
          Cidade<span className="text-blue-700">360</span>
        </span>
      </Link>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-10 max-w-md w-full text-center">
        {estado === 'loading' && (
          <>
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <Loader2 size={28} className="text-blue-600 animate-spin" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Ativando sua conta…</h2>
            <p className="text-slate-500 text-sm">Aguarde um instante.</p>
          </>
        )}

        {estado === 'sucesso' && (
          <>
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-30" />
              <div className="relative w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
                <CheckCircle size={36} className="text-emerald-600" />
              </div>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Conta ativada!</h2>
            <p className="text-slate-500 text-sm mb-8">
              Sua prefeitura está cadastrada no Cidade360. Faça login para acessar a plataforma.
            </p>
            <Link
              to="/login"
              className="w-full inline-block bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 text-center">
              Ir para o login
            </Link>
          </>
        )}

        {estado === 'ja_ativo' && (
          <>
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="relative w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center">
                <CheckCircle size={36} className="text-blue-600" />
              </div>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Conta já ativada</h2>
            <p className="text-slate-500 text-sm mb-8">
              Sua conta já foi ativada anteriormente. Você pode fazer login normalmente.
            </p>
            <Link
              to="/login"
              className="w-full inline-block bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 text-center">
              Ir para o login
            </Link>
          </>
        )}

        {estado === 'erro_token' && (
          <>
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <XCircle size={36} className="text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Link inválido</h2>
            <p className="text-slate-500 text-sm mb-8">
              Este link de ativação não é válido ou já foi utilizado.
            </p>
            <Link to="/cadastro" className="text-blue-700 font-semibold hover:underline text-sm">
              Fazer novo cadastro
            </Link>
          </>
        )}

        {estado === 'erro_expirado' && (
          <>
            <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <Building2 size={32} className="text-amber-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Link expirado</h2>
            <p className="text-slate-500 text-sm mb-8">
              O link de ativação expirou (válido por 24 horas). Faça um novo cadastro para receber outro link.
            </p>
            <Link to="/cadastro" className="text-blue-700 font-semibold hover:underline text-sm">
              Fazer novo cadastro
            </Link>
          </>
        )}

        {estado === 'erro_geral' && (
          <>
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <XCircle size={36} className="text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Erro ao ativar</h2>
            <p className="text-slate-500 text-sm mb-8">
              Ocorreu um problema. Tente novamente ou entre em contato com o suporte.
            </p>
            <Link to="/contato" className="text-blue-700 font-semibold hover:underline text-sm">
              Falar com suporte
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
