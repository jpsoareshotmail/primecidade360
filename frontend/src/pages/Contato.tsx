import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Phone, Mail, MapPin, Clock, ChevronRight, Send,
  CheckCircle, MessageSquare, Building2, Users,
} from 'lucide-react'
import LandingNav from '../components/layout/LandingNav'
import LandingFooter from '../components/layout/LandingFooter'

const assuntos = [
  'Demonstração da plataforma',
  'Proposta comercial',
  'Suporte técnico',
  'Dúvidas sobre funcionalidades',
  'Parceria',
  'Outro',
]

const faq = [
  {
    q: 'Quanto tempo leva para implantar o Cidade360?',
    a: 'A implantação padrão leva até 7 dias úteis. Inclui configuração, migração de dados básicos e treinamento da equipe gestora.',
  },
  {
    q: 'O Cidade360 funciona para municípios de qualquer porte?',
    a: 'Sim. A plataforma é modular e se adapta desde pequenos municípios com menos de 5 mil habitantes até grandes cidades com mais de 500 mil.',
  },
  {
    q: 'Os dados ficam hospedados no Brasil?',
    a: 'Sim. Toda a infraestrutura está em data centers certificados localizados no Brasil, em conformidade com a LGPD.',
  },
  {
    q: 'É possível integrar com sistemas já existentes na prefeitura?',
    a: 'Sim. Oferecemos APIs REST e conectores para os principais sistemas de gestão municipal (BETHA, TOTVS, Questor, Govbr e outros).',
  },
]

export default function Contato() {
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', municipio: '', assunto: '', mensagem: '' })
  const [enviado, setEnviado] = useState(false)
  const [loading, setLoading] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const [erro, setErro] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErro('')
    try {
      const res = await fetch('/api/v1/contato', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('Erro ao enviar')
      setEnviado(true)
    } catch {
      setErro('Não foi possível enviar a mensagem. Tente pelo WhatsApp ou e-mail.')
    } finally {
      setLoading(false)
    }
  }

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }))

  const handleTelefone = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 11)
    let formatted = digits
    if (digits.length > 2)  formatted = `(${digits.slice(0, 2)}) ${digits.slice(2)}`
    if (digits.length > 7)  formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
    setForm(f => ({ ...f, telefone: formatted }))
  }

  return (
    <div className="min-h-screen bg-white font-sans">
      <LandingNav />

      {/* ── HERO ── */}
      <section className="pt-16 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center gap-2 text-sm text-blue-300 mb-4">
            <Link to="/" className="hover:text-white transition-colors">Início</Link>
            <ChevronRight size={14} className="text-blue-500" />
            <span className="text-white">Contato</span>
          </div>
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-4">
              Fale com a <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">nossa equipe</span>
            </h1>
            <p className="text-blue-200 text-lg leading-relaxed">
              Tem dúvidas sobre o Cidade360 ou quer agendar uma demonstração? Entre em contato —
              respondemos em até 1 dia útil.
            </p>
          </div>
        </div>
      </section>

      {/* ── CONTACT INFO CARDS ── */}
      <section className="py-10 bg-slate-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Phone, color: 'text-emerald-600', bg: 'bg-emerald-50',
                label: 'WhatsApp',
                value: '+55 11 97313-6296',
                sub: 'Seg a Sex, 8h–18h',
                href: 'https://wa.me/5511973136296',
              },
              {
                icon: Mail, color: 'text-blue-600', bg: 'bg-blue-50',
                label: 'E-mail',
                value: 'contato@primety.com.br',
                sub: 'Resposta em até 24h',
                href: 'mailto:contato@primety.com.br',
              },
              {
                icon: MapPin, color: 'text-rose-600', bg: 'bg-rose-50',
                label: 'Endereço',
                value: 'São Paulo — SP',
                sub: 'Atendimento remoto',
                href: null,
              },
              {
                icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50',
                label: 'Horário',
                value: 'Seg a Sex',
                sub: '8h às 18h (BRT)',
                href: null,
              },
            ].map(c => (
              <div key={c.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-start gap-4">
                <div className={`${c.bg} w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <c.icon size={18} className={c.color} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 font-medium mb-0.5">{c.label}</p>
                  {c.href ? (
                    <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined}
                      rel="noopener noreferrer"
                      className={`text-sm font-semibold ${c.color} hover:underline truncate block`}>
                      {c.value}
                    </a>
                  ) : (
                    <p className="text-sm font-semibold text-slate-800">{c.value}</p>
                  )}
                  <p className="text-xs text-slate-400 mt-0.5">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FORM + SIDEBAR ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

            {/* Sidebar */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 mb-2">Como podemos ajudar?</h2>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Nossa equipe está pronta para apresentar a plataforma, tirar dúvidas
                  técnicas ou elaborar uma proposta para o seu município.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  { icon: MessageSquare, title: 'Demonstração gratuita',  desc: 'Agende uma apresentação da plataforma com um especialista.' },
                  { icon: Building2,     title: 'Proposta personalizada', desc: 'Receba uma proposta com preços e módulos para o seu município.' },
                  { icon: Users,         title: 'Suporte à implantação',  desc: 'Nossa equipe acompanha todo o processo de onboarding.' },
                ].map(item => (
                  <div key={item.title} className="flex gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <item.icon size={15} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 mb-0.5">{item.title}</p>
                      <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-700 p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-widest text-blue-300 mb-2">Resposta rápida</p>
                <p className="text-sm leading-relaxed text-blue-100">
                  Para atendimento imediato, envie uma mensagem pelo{' '}
                  <a href="https://wa.me/5511973136296" target="_blank" rel="noopener noreferrer"
                    className="font-bold text-emerald-400 hover:underline">
                    WhatsApp
                  </a>
                  {' '}— respondemos em minutos durante o horário comercial.
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              {enviado ? (
                <div className="flex flex-col items-center justify-center text-center py-16 px-8 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-5">
                    <CheckCircle size={32} className="text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Mensagem enviada!</h3>
                  <p className="text-slate-500 text-base max-w-sm mb-6">
                    Obrigado pelo contato. Nossa equipe retornará em até 1 dia útil.
                  </p>
                  <button
                    onClick={() => { setEnviado(false); setForm({ nome: '', email: '', telefone: '', municipio: '', assunto: '', mensagem: '' }) }}
                    className="text-sm font-semibold text-blue-700 hover:underline"
                  >
                    Enviar outra mensagem
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 space-y-5">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 mb-1">Envie uma mensagem</h2>
                    <p className="text-slate-400 text-sm">Preencha o formulário e entraremos em contato.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">Nome completo <span className="text-red-500">*</span></label>
                      <input required value={form.nome} onChange={set('nome')} placeholder="João da Silva"
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white transition-all" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">E-mail institucional <span className="text-red-500">*</span></label>
                      <input required type="email" value={form.email} onChange={set('email')} placeholder="joao@municipio.gov.br"
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white transition-all" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">Telefone / WhatsApp</label>
                      <input value={form.telefone} onChange={handleTelefone} placeholder="(11) 99999-9999" inputMode="numeric"
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white transition-all" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">Município / Estado</label>
                      <input value={form.municipio} onChange={set('municipio')} placeholder="Porto Estrela — MG"
                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white transition-all" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Assunto <span className="text-red-500">*</span></label>
                    <select required value={form.assunto} onChange={set('assunto')}
                      className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white transition-all">
                      <option value="">Selecione um assunto</option>
                      {assuntos.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Mensagem <span className="text-red-500">*</span></label>
                    <textarea required rows={5} value={form.mensagem} onChange={set('mensagem')}
                      placeholder="Descreva sua dúvida ou necessidade..."
                      className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-slate-50 focus:bg-white transition-all resize-none" />
                  </div>

                  {erro && (
                    <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0" />
                      {erro}
                    </div>
                  )}

                  <button type="submit" disabled={loading}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 disabled:from-blue-400 disabled:to-blue-400 text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed">
                    {loading ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                        Enviando...
                      </>
                    ) : (
                      <><Send size={15} /> Enviar mensagem</>
                    )}
                  </button>

                  <p className="text-xs text-slate-400 text-center">
                    Ao enviar, você concorda com nossa{' '}
                    <Link to="/cadastro" className="text-blue-600 hover:underline">Política de Privacidade</Link>.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-16 bg-slate-50 border-t border-slate-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">Perguntas frequentes</h2>
            <p className="text-slate-500 text-sm">Respostas rápidas para as dúvidas mais comuns.</p>
          </div>
          <div className="space-y-3">
            {faq.map((item, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left"
                >
                  <span className="font-semibold text-slate-800 text-sm pr-4">{item.q}</span>
                  <span className={`text-slate-400 flex-shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`}>
                    <ChevronRight size={16} className="rotate-90" />
                  </span>
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5">
                    <p className="text-slate-500 text-sm leading-relaxed">{item.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <LandingFooter />
    </div>
  )
}
