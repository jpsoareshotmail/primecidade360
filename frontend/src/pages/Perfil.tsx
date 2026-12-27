import { useEffect, useState } from 'react'
import { User, Mail, Building2, MapPin, Hash, Users, Loader2, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

interface PerfilData {
  usuarioId: string
  nome: string
  email: string
  perfil: string
  municipioId?: string
  municipioNome?: string
  municipioEstado?: string
  municipioCnpj?: string
  municipioCodigoIbge?: string
  municipioPopulacao?: number
  municipioAreaKm2?: number
  municipioBrasaoUrl?: string
}

const PERFIL_LABELS: Record<string, string> = {
  ADMIN: 'Administrador',
  GESTOR: 'Gestor',
  VISUALIZADOR: 'Visualizador',
}

function formatCnpj(cnpj: string) {
  return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
}

export default function Perfil() {
  const { user } = useAuth()
  const [perfil, setPerfil] = useState<PerfilData | null>(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(false)

  useEffect(() => {
    api.get<PerfilData>('/perfil')
      .then(r => setPerfil(r.data))
      .catch(() => setErro(true))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 size={28} className="animate-spin text-primary-600" />
    </div>
  )

  if (erro || !perfil) return (
    <div className="flex flex-col items-center justify-center py-24 text-slate-400">
      <AlertCircle size={40} className="mb-3 opacity-40" />
      <p className="text-slate-600 font-medium">Não foi possível carregar o perfil</p>
    </div>
  )

  return (
    <div className="max-w-2xl space-y-5">
      {/* Cabeçalho */}
      <div className="card flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {perfil.nome.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">{perfil.nome}</h2>
          <p className="text-sm text-slate-500">{PERFIL_LABELS[perfil.perfil] ?? perfil.perfil}</p>
          {perfil.municipioNome && (
            <p className="text-sm text-primary-700 font-medium mt-0.5">
              {perfil.municipioNome} — {perfil.municipioEstado}
            </p>
          )}
        </div>
      </div>

      {/* Dados do usuário */}
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
          <User size={15} className="text-slate-400" /> Dados do usuário
        </h3>
        <div className="space-y-3">
          <InfoRow icon={<User size={14} />} label="Nome" value={perfil.nome} />
          <InfoRow icon={<Mail size={14} />} label="E-mail" value={perfil.email} />
          <InfoRow icon={<Hash size={14} />} label="Perfil de acesso" value={PERFIL_LABELS[perfil.perfil] ?? perfil.perfil} />
        </div>
      </div>

      {/* Dados do município */}
      {perfil.municipioNome && (
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <Building2 size={15} className="text-slate-400" /> Dados do município
          </h3>
          <div className="space-y-3">
            <InfoRow icon={<MapPin size={14} />} label="Município" value={`${perfil.municipioNome} — ${perfil.municipioEstado}`} />
            {perfil.municipioCnpj && (
              <InfoRow icon={<Hash size={14} />} label="CNPJ" value={formatCnpj(perfil.municipioCnpj.replace(/\D/g, ''))} />
            )}
            {perfil.municipioCodigoIbge && (
              <InfoRow icon={<Hash size={14} />} label="Código IBGE" value={perfil.municipioCodigoIbge} />
            )}
            {perfil.municipioPopulacao != null && (
              <InfoRow icon={<Users size={14} />} label="População estimada" value={perfil.municipioPopulacao.toLocaleString('pt-BR') + ' hab.'} />
            )}
            {perfil.municipioAreaKm2 != null && (
              <InfoRow icon={<MapPin size={14} />} label="Área" value={Number(perfil.municipioAreaKm2).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' km²'} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
      <span className="text-slate-400 flex-shrink-0">{icon}</span>
      <span className="text-xs text-slate-500 w-36 flex-shrink-0">{label}</span>
      <span className="text-sm text-slate-800 font-medium">{value}</span>
    </div>
  )
}
