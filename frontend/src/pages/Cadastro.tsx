import { useState, useEffect, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, CheckCircle, ArrowLeft, MapPin, Building2, User, Lock, ChevronDown, Loader2, Users } from 'lucide-react'
import cityLogoIconSvg from '../assets/city-logo-icon.svg'
import cityAerialSvg from '../assets/city-aerial.svg'
import TermsModal from '../components/ui/TermsModal'

interface EstadoOption { cdUf: string; siglaUf: string; nmUf: string; nmRegiao: string }
interface MunicipioOption { cdMun: string; nmMun: string; populacao?: number | null }

const ESTADOS_STATIC: EstadoOption[] = [
  { cdUf:'12', siglaUf:'AC', nmUf:'Acre',                nmRegiao:'Norte' },
  { cdUf:'27', siglaUf:'AL', nmUf:'Alagoas',             nmRegiao:'Nordeste' },
  { cdUf:'16', siglaUf:'AP', nmUf:'Amapá',               nmRegiao:'Norte' },
  { cdUf:'13', siglaUf:'AM', nmUf:'Amazonas',            nmRegiao:'Norte' },
  { cdUf:'29', siglaUf:'BA', nmUf:'Bahia',               nmRegiao:'Nordeste' },
  { cdUf:'23', siglaUf:'CE', nmUf:'Ceará',               nmRegiao:'Nordeste' },
  { cdUf:'53', siglaUf:'DF', nmUf:'Distrito Federal',    nmRegiao:'Centro-Oeste' },
  { cdUf:'32', siglaUf:'ES', nmUf:'Espírito Santo',      nmRegiao:'Sudeste' },
  { cdUf:'52', siglaUf:'GO', nmUf:'Goiás',               nmRegiao:'Centro-Oeste' },
  { cdUf:'21', siglaUf:'MA', nmUf:'Maranhão',            nmRegiao:'Nordeste' },
  { cdUf:'51', siglaUf:'MT', nmUf:'Mato Grosso',         nmRegiao:'Centro-Oeste' },
  { cdUf:'50', siglaUf:'MS', nmUf:'Mato Grosso do Sul',  nmRegiao:'Centro-Oeste' },
  { cdUf:'31', siglaUf:'MG', nmUf:'Minas Gerais',        nmRegiao:'Sudeste' },
  { cdUf:'15', siglaUf:'PA', nmUf:'Pará',                nmRegiao:'Norte' },
  { cdUf:'25', siglaUf:'PB', nmUf:'Paraíba',             nmRegiao:'Nordeste' },
  { cdUf:'41', siglaUf:'PR', nmUf:'Paraná',              nmRegiao:'Sul' },
  { cdUf:'26', siglaUf:'PE', nmUf:'Pernambuco',          nmRegiao:'Nordeste' },
  { cdUf:'22', siglaUf:'PI', nmUf:'Piauí',               nmRegiao:'Nordeste' },
  { cdUf:'33', siglaUf:'RJ', nmUf:'Rio de Janeiro',      nmRegiao:'Sudeste' },
  { cdUf:'24', siglaUf:'RN', nmUf:'Rio Grande do Norte', nmRegiao:'Nordeste' },
  { cdUf:'43', siglaUf:'RS', nmUf:'Rio Grande do Sul',   nmRegiao:'Sul' },
  { cdUf:'11', siglaUf:'RO', nmUf:'Rondônia',            nmRegiao:'Norte' },
  { cdUf:'14', siglaUf:'RR', nmUf:'Roraima',             nmRegiao:'Norte' },
  { cdUf:'42', siglaUf:'SC', nmUf:'Santa Catarina',      nmRegiao:'Sul' },
  { cdUf:'35', siglaUf:'SP', nmUf:'São Paulo',           nmRegiao:'Sudeste' },
  { cdUf:'28', siglaUf:'SE', nmUf:'Sergipe',             nmRegiao:'Nordeste' },
  { cdUf:'17', siglaUf:'TO', nmUf:'Tocantins',           nmRegiao:'Norte' },
]

interface FormData {
  municipio: string
  estado: string
  cnpj: string
  responsavel: string
  cargo: string
  email: string
  telefone: string
  senha: string
  confirmarSenha: string
  termos: boolean
}

type FormErrors = Partial<Record<keyof FormData | 'geral', string>>

const STEPS = [
  { num: 1, label: 'Município',   icon: Building2 },
  { num: 2, label: 'Responsável', icon: User },
  { num: 3, label: 'Acesso',      icon: Lock },
]

function formatCNPJ(value: string) {
  return value
    .replace(/\D/g, '')
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

function formatTelefone(value: string) {
  return value
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{4,5})(\d{4})$/, '$1-$2')
}

export default function Cadastro() {
  const navigate = useNavigate()
  const [showSenha, setShowSenha] = useState(false)
  const [showConfirmar, setShowConfirmar] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sucesso, setSucesso] = useState(false)
  const [erros, setErros] = useState<FormErrors>({})
  const [step, setStep] = useState(1)
  const [modal, setModal] = useState<{ open: boolean; tab: 'termos' | 'privacidade' }>({ open: false, tab: 'termos' })

  const [estados, setEstados] = useState<EstadoOption[]>(ESTADOS_STATIC)
  const [municipios, setMunicipios] = useState<MunicipioOption[]>([])
  const [selectedMun, setSelectedMun] = useState<MunicipioOption | null>(null)
  const [loadingMun, setLoadingMun] = useState(false)
  const [munApiError, setMunApiError] = useState(false)

  const [form, setForm] = useState<FormData>({
    municipio: '', estado: '', cnpj: '', responsavel: '',
    cargo: '', email: '', telefone: '', senha: '', confirmarSenha: '', termos: false,
  })

  // Busca estados da API; fallback para lista estática se offline
  useEffect(() => {
    fetch('/api/v1/localidades/estados')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((data: EstadoOption[]) => {
        if (data.length > 0) setEstados(data)
      })
      .catch(() => { /* mantém ESTADOS_STATIC */ })
  }, [])

  // Busca municípios quando estado muda
  useEffect(() => {
    if (!form.estado) { setMunicipios([]); setSelectedMun(null); return }
    setLoadingMun(true)
    setMunApiError(false)
    setSelectedMun(null)
    setForm(f => ({ ...f, municipio: '' }))
    fetch(`/api/v1/localidades/estados/${form.estado}/municipios`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((data: MunicipioOption[]) => { setMunicipios(data); setLoadingMun(false) })
      .catch(() => { setMunApiError(true); setLoadingMun(false) })
  }, [form.estado])

  function set(field: keyof FormData, value: string | boolean) {
    setForm(prev => ({ ...prev, [field]: value }))
    setErros(prev => ({ ...prev, [field]: undefined }))
  }

  function validarStep(s: number): boolean {
    const e: FormErrors = {}
    if (s === 1) {
      if (!form.municipio.trim())                       e.municipio = 'Informe o nome do município'
      if (!form.estado)                                 e.estado    = 'Selecione o estado'
      if (form.cnpj.replace(/\D/g, '').length !== 14)  e.cnpj      = 'CNPJ inválido'
    }
    if (s === 2) {
      if (!form.responsavel.trim())                     e.responsavel = 'Informe o nome do responsável'
      if (!form.cargo.trim())                           e.cargo       = 'Informe o cargo'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email   = 'E-mail inválido'
      if (form.telefone.replace(/\D/g, '').length < 10) e.telefone  = 'Telefone inválido'
    }
    if (s === 3) {
      if (form.senha.length < 8)                        e.senha          = 'Mínimo 8 caracteres'
      if (form.senha !== form.confirmarSenha)           e.confirmarSenha = 'As senhas não coincidem'
      if (!form.termos)                                 e.termos         = 'Você precisa aceitar os termos'
    }
    setErros(e)
    return Object.keys(e).length === 0
  }

  function nextStep() {
    if (validarStep(step)) setStep(s => Math.min(s + 1, 3))
  }

  function prevStep() {
    setErros({})
    setStep(s => Math.max(s - 1, 1))
  }

  async function handleSubmit(ev: FormEvent) {
    ev.preventDefault()
    if (!validarStep(3)) return
    setLoading(true)
    setErros({})
    try {
      const res = await fetch('/api/v1/auth/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          municipio:   form.municipio,
          estado:      form.estado,
          cnpj:        form.cnpj,
          responsavel: form.responsavel,
          cargo:       form.cargo,
          email:       form.email,
          telefone:    form.telefone,
          senha:       form.senha,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setErros({ geral: data.erro ?? 'Erro ao realizar cadastro. Tente novamente.' })
        return
      }
      setSucesso(true)
    } catch {
      setErros({ geral: 'Sem conexão com o servidor. Tente novamente.' })
    } finally {
      setLoading(false)
    }
  }

  /* ── SUCCESS STATE ── */
  if (sucesso) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-10 max-w-md w-full text-center">
          {/* Animated success icon */}
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-30" />
            <div className="relative w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
              <CheckCircle size={36} className="text-emerald-600" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Conta criada com sucesso!</h2>
          <p className="text-slate-500 text-sm mb-1">
            Bem-vindo(a) ao Cidade360, <strong className="text-slate-700">{form.responsavel}</strong>.
          </p>
          <p className="text-slate-500 text-sm mb-8">
            Enviamos um e-mail de confirmação para{' '}
            <strong className="text-slate-700">{form.email}</strong>.
          </p>
          <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left">
            <p className="text-xs text-slate-500 font-medium mb-2">Detalhes do cadastro:</p>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Município</span>
                <span className="text-slate-700 font-medium">{form.municipio} / {form.estado}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Cargo</span>
                <span className="text-slate-700 font-medium">{form.cargo}</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="w-full bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 hover:-translate-y-0.5">
            Ir para o login
          </button>
        </div>
      </div>
    )
  }

  /* ── MAIN FORM ── */
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* ── HEADER ── */}
      <header className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={cityLogoIconSvg} alt="Cidade360" className="w-8 h-8" />
            <span className="font-bold text-slate-900">
              Cidade<span className="text-blue-700">360</span>
            </span>
          </Link>

          {/* Step progress bar */}
          <div className="hidden sm:flex items-center gap-1">
            {STEPS.map((s, i) => (
              <div key={s.num} className="flex items-center gap-1">
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  step === s.num
                    ? 'bg-blue-700 text-white shadow-sm'
                    : step > s.num
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-400'
                }`}>
                  {step > s.num ? (
                    <CheckCircle size={12} />
                  ) : (
                    <s.icon size={12} />
                  )}
                  {s.label}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`w-6 h-0.5 rounded ${step > s.num ? 'bg-emerald-300' : 'bg-slate-200'}`} />
                )}
              </div>
            ))}
          </div>

          <Link to="/login" className="text-sm text-slate-500 hover:text-blue-700 font-medium transition-colors">
            Já tenho conta →
          </Link>
        </div>

        {/* Mobile progress bar */}
        <div className="sm:hidden bg-slate-100 h-1">
          <div
            className="bg-blue-700 h-1 transition-all duration-500 rounded-r"
            style={{ width: `${(step / STEPS.length) * 100}%` }}
          />
        </div>
      </header>

      {/* ── AERIAL IMAGE DECORATIVE STRIP ── */}
      <div className="relative h-32 overflow-hidden bg-slate-800">
        <img
          src={cityAerialSvg}
          alt=""
          role="presentation"
          className="w-full h-full object-cover opacity-30"
          style={{ objectPosition: 'center 40%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/70 via-transparent to-blue-900/70" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-white font-extrabold text-xl sm:text-2xl">Criar conta da prefeitura</h1>
            <p className="text-blue-200 text-sm mt-1">
              Passo {step} de {STEPS.length} — {STEPS[step - 1].label}
            </p>
          </div>
        </div>
      </div>

      {/* ── FORM ── */}
      <main className="flex-1 flex items-start justify-center py-10 px-4">
        <div className="w-full max-w-2xl">

          {/* Back navigation */}
          {step > 1 ? (
            <button
              type="button"
              onClick={prevStep}
              className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-blue-700 transition-colors mb-6">
              <ArrowLeft size={14} /> Voltar
            </button>
          ) : (
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-blue-700 transition-colors mb-6">
              <ArrowLeft size={14} /> Voltar
            </Link>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">

              {/* Step 1: Dados do Município */}
              {step === 1 && (
                <div className="p-8">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                      <Building2 size={20} className="text-blue-600" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Dados do Município</h2>
                      <p className="text-slate-400 text-xs">Informações básicas da sua prefeitura</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {/* Estado */}
                    <Field label="Estado" error={erros.estado}>
                      <div className="relative">
                        <select
                          value={form.estado}
                          onChange={e => set('estado', e.target.value)}
                          className={inputClass(!!erros.estado) + ' appearance-none pr-9'}>
                          <option value="">Selecione o estado</option>
                          {estados.map(uf => (
                            <option key={uf.siglaUf} value={uf.siglaUf}>
                              {uf.siglaUf} — {uf.nmUf}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </Field>

                    {/* Município */}
                    <Field label="Município" error={erros.municipio}>
                      {!form.estado ? (
                        <div className={inputClass(false) + ' text-slate-400 flex items-center gap-2 cursor-not-allowed'}>
                          <MapPin size={14} className="flex-shrink-0" />
                          Selecione o estado primeiro
                        </div>
                      ) : loadingMun ? (
                        <div className={inputClass(false) + ' flex items-center gap-2 text-slate-500'}>
                          <Loader2 size={14} className="animate-spin flex-shrink-0" />
                          Carregando municípios...
                        </div>
                      ) : munApiError ? (
                        <div className="relative">
                          <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Digite o nome do município"
                            value={form.municipio}
                            onChange={e => set('municipio', e.target.value)}
                            className={inputClass(!!erros.municipio) + ' pl-9'} />
                        </div>
                      ) : (
                        <div>
                          <div className="relative">
                            <select
                              value={form.municipio}
                              onChange={e => {
                                set('municipio', e.target.value)
                                const found = municipios.find(m => m.nmMun === e.target.value) ?? null
                                setSelectedMun(found)
                              }}
                              className={inputClass(!!erros.municipio) + ' appearance-none pr-9'}>
                              <option value="">Selecione o município</option>
                              {municipios.map(m => (
                                <option key={m.cdMun} value={m.nmMun}>{m.nmMun}</option>
                              ))}
                            </select>
                            <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                          </div>
                          {selectedMun?.populacao != null && selectedMun.populacao > 0 && (
                            <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
                              <Users size={12} className="text-slate-400 flex-shrink-0" />
                              População estimada (2025):{' '}
                              <strong className="text-slate-700">{selectedMun.populacao.toLocaleString('pt-BR')}</strong> habitantes
                            </p>
                          )}
                        </div>
                      )}
                    </Field>

                    <Field label="CNPJ da prefeitura" error={erros.cnpj}>
                      <input
                        type="text"
                        placeholder="00.000.000/0001-00"
                        value={form.cnpj}
                        onChange={e => set('cnpj', formatCNPJ(e.target.value))}
                        className={inputClass(!!erros.cnpj)} />
                    </Field>
                  </div>
                </div>
              )}

              {/* Step 2: Responsável */}
              {step === 2 && (
                <div className="p-8">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                    <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
                      <User size={20} className="text-purple-600" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Responsável pela Conta</h2>
                      <p className="text-slate-400 text-xs">Dados do gestor responsável pelo acesso</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Nome completo" error={erros.responsavel}>
                        <input
                          type="text"
                          placeholder="Nome do responsável"
                          value={form.responsavel}
                          onChange={e => set('responsavel', e.target.value)}
                          className={inputClass(!!erros.responsavel)} />
                      </Field>
                      <Field label="Cargo" error={erros.cargo}>
                        <input
                          type="text"
                          placeholder="Ex.: Prefeito, Secretário de TI"
                          value={form.cargo}
                          onChange={e => set('cargo', e.target.value)}
                          className={inputClass(!!erros.cargo)} />
                      </Field>
                      <Field label="E-mail institucional" error={erros.email}>
                        <input
                          type="email"
                          placeholder="nome@municipio.sp.gov.br"
                          value={form.email}
                          onChange={e => set('email', e.target.value)}
                          className={inputClass(!!erros.email)} />
                      </Field>
                      <Field label="Telefone" error={erros.telefone}>
                        <input
                          type="tel"
                          placeholder="(00) 00000-0000"
                          value={form.telefone}
                          onChange={e => set('telefone', formatTelefone(e.target.value))}
                          className={inputClass(!!erros.telefone)} />
                      </Field>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Senha + Termos */}
              {step === 3 && (
                <div className="p-8">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                    <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                      <Lock size={20} className="text-emerald-600" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Senha de Acesso</h2>
                      <p className="text-slate-400 text-xs">Defina uma senha segura para sua conta</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Senha" error={erros.senha}>
                        <div className="relative">
                          <input
                            type={showSenha ? 'text' : 'password'}
                            placeholder="Mínimo 8 caracteres"
                            value={form.senha}
                            onChange={e => set('senha', e.target.value)}
                            className={inputClass(!!erros.senha) + ' pr-10'} />
                          <button type="button" onClick={() => setShowSenha(v => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                            {showSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </Field>
                      <Field label="Confirmar senha" error={erros.confirmarSenha}>
                        <div className="relative">
                          <input
                            type={showConfirmar ? 'text' : 'password'}
                            placeholder="Repita a senha"
                            value={form.confirmarSenha}
                            onChange={e => set('confirmarSenha', e.target.value)}
                            className={inputClass(!!erros.confirmarSenha) + ' pr-10'} />
                          <button type="button" onClick={() => setShowConfirmar(v => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                            {showConfirmar ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </Field>
                    </div>

                    {/* Password strength hint */}
                    {form.senha.length > 0 && (
                      <div className="flex items-center gap-2">
                        {[4, 7, 9, 12].map(threshold => (
                          <div key={threshold} className={`h-1.5 flex-1 rounded-full transition-colors ${
                            form.senha.length >= threshold ? 'bg-emerald-400' : 'bg-slate-200'
                          }`} />
                        ))}
                        <span className="text-xs text-slate-400 ml-1 whitespace-nowrap">
                          {form.senha.length < 5 ? 'Fraca' : form.senha.length < 8 ? 'Razoável' : form.senha.length < 12 ? 'Boa' : 'Forte'}
                        </span>
                      </div>
                    )}

                    {/* Termos */}
                    <label className="flex items-start gap-3 cursor-pointer mt-2">
                      <input
                        type="checkbox"
                        checked={form.termos}
                        onChange={e => set('termos', e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-blue-700 flex-shrink-0 rounded" />
                      <span className={`text-sm leading-relaxed ${erros.termos ? 'text-red-600' : 'text-slate-600'}`}>
                        Concordo com os{' '}
                        <button
                          type="button"
                          onClick={() => setModal({ open: true, tab: 'termos' })}
                          className="text-blue-700 hover:underline font-medium"
                        >
                          Termos de Uso
                        </button>
                        {' '}e a{' '}
                        <button
                          type="button"
                          onClick={() => setModal({ open: true, tab: 'privacidade' })}
                          className="text-blue-700 hover:underline font-medium"
                        >
                          Política de Privacidade
                        </button>
                        {' '}do Cidade360, incluindo as disposições sobre tratamento de dados pessoais (LGPD).
                      </span>
                    </label>

                    {erros.termos && (
                      <p className="text-xs text-red-600">{erros.termos}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Form footer with navigation/submit */}
              <div className="px-8 pb-8 flex flex-col gap-4">
                {erros.geral && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{erros.geral}</p>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="w-full bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-sm text-base hover:-translate-y-0.5">
                    Continuar →
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 disabled:from-blue-400 disabled:to-blue-400 text-white font-bold py-3.5 rounded-xl transition-all shadow-sm text-base hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                        Criando conta...
                      </>
                    ) : (
                      'Criar conta gratuitamente'
                    )}
                  </button>
                )}

                <p className="text-center text-sm text-slate-500">
                  Já tem conta?{' '}
                  <Link to="/login" className="text-blue-700 font-semibold hover:underline">Entrar agora</Link>
                </p>
              </div>
            </div>
          </form>
        </div>
      </main>

      <TermsModal
        open={modal.open}
        initialTab={modal.tab}
        onClose={() => setModal(m => ({ ...m, open: false }))}
      />
    </div>
  )
}

/* ── HELPER COMPONENTS ── */

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      {children}
      {error && <span className="text-xs text-red-600 flex items-center gap-1"><span>⚠</span>{error}</span>}
    </div>
  )
}

function inputClass(err: boolean) {
  return `w-full border rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all bg-slate-50 focus:bg-white ${
    err
      ? 'border-red-400 focus:ring-2 focus:ring-red-100'
      : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
  }`
}
