import type { LucideIcon } from 'lucide-react'
import type { FieldDef } from '../../types'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle, ChevronRight } from 'lucide-react'
import LandingNav from './LandingNav'
import LandingFooter from './LandingFooter'

export interface SectorConfig {
  slug: string
  title: string
  subtitle: string
  description: string
  heroGradient: string
  heroBg?: string
  accentColor: string
  accentBg: string
  accentText: string
  icon: LucideIcon
  stats?: { value: string; label: string; sub?: string }[]
  features: { icon: LucideIcon; title: string; desc: string; slug?: string; fields?: FieldDef[] }[]
  dynamicStats?: { label: string; slug: string; unit?: string; sub?: string }[]
  indicators: string[]
  benefits: { title: string; desc: string }[]
}

export default function SectorPage({ cfg }: { cfg: SectorConfig }) {
  const Icon = cfg.icon

  return (
    <div className="min-h-screen bg-white font-sans">
      <LandingNav />

      {/* ── HERO ── */}
      <section className="pt-16 min-h-[480px] text-white relative overflow-hidden flex items-center">
        {/* Background image */}
        {cfg.heroBg && (
          <div className="absolute inset-0">
            <img src={cfg.heroBg} alt="" role="presentation" className="w-full h-full object-cover" />
          </div>
        )}
        {/* Gradient overlay: full opacity when no image, 80% when over image */}
        <div className={`absolute inset-0 ${cfg.heroGradient} ${cfg.heroBg ? 'opacity-80' : ''}`} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-6">
              <Link to="/" className="text-white/60 hover:text-white/90 text-sm transition-colors">Início</Link>
              <ChevronRight size={14} className="text-white/40" />
              <span className="text-white/90 text-sm font-medium">{cfg.title}</span>
            </div>
            <div className={`inline-flex items-center gap-2 ${cfg.accentBg} border ${cfg.accentText} text-xs font-semibold px-3 py-1.5 rounded-full mb-5`}>
              <Icon size={13} />
              <span>Módulo {cfg.title}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-5">
              {cfg.subtitle}
            </h1>
            <p className="text-white/75 text-lg sm:text-xl max-w-2xl leading-relaxed mb-8">
              {cfg.description}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/cadastro"
                className="inline-flex items-center justify-center gap-2 bg-white text-slate-900 font-bold px-7 py-3.5 rounded-xl text-sm hover:bg-white/90 transition-all shadow-lg">
                Começar gratuitamente <ArrowRight size={16} />
              </Link>
              <Link to="/app/dashboard"
                className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold px-7 py-3.5 rounded-xl text-sm transition-all">
                Ver demonstração <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="py-12 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {(cfg.stats ?? []).map(s => (
              <div key={s.label} className="text-center p-5 rounded-2xl bg-slate-50 border border-slate-100">
                <div className={`text-3xl font-extrabold ${cfg.accentColor} mb-1`}>{s.value}</div>
                <div className="text-slate-700 text-sm font-semibold">{s.label}</div>
                {s.sub && <div className="text-slate-400 text-xs mt-0.5">{s.sub}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className={`${cfg.accentColor} text-xs font-bold uppercase tracking-widest ${cfg.accentBg} px-3 py-1.5 rounded-full`}>
              Funcionalidades
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4 mb-4">
              Tudo que você precisa para gerir <span className="lowercase">{cfg.title}</span>
            </h2>
            <p className="text-slate-500 text-base max-w-xl mx-auto">
              Ferramentas completas e integradas para uma gestão eficiente e transparente.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cfg.features.map(f => {
              const FIcon = f.icon
              return (
                <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all duration-200 group">
                  <div className={`w-11 h-11 rounded-xl ${cfg.accentBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                    <FIcon size={20} className={cfg.accentColor} />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── INDICATORS ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className={`${cfg.accentColor} text-xs font-bold uppercase tracking-widest ${cfg.accentBg} px-3 py-1.5 rounded-full`}>
                Indicadores monitorados
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4 mb-4">
                Indicadores em tempo real
              </h2>
              <p className="text-slate-500 text-base mb-8">
                Monitore os principais indicadores de desempenho da área de {cfg.title.toLowerCase()} do seu município com dados atualizados automaticamente.
              </p>
              <ul className="space-y-3">
                {cfg.indicators.map(ind => (
                  <li key={ind} className="flex items-start gap-3">
                    <CheckCircle size={16} className={`${cfg.accentColor} flex-shrink-0 mt-0.5`} />
                    <span className="text-slate-700 text-sm">{ind}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {cfg.benefits.map((b, i) => (
                <div key={i} className={`rounded-2xl p-5 border ${i === 0 ? `${cfg.accentBg} border-transparent` : 'bg-slate-50 border-slate-100'}`}>
                  <h4 className={`font-bold mb-1 ${i === 0 ? cfg.accentColor : 'text-slate-900'}`}>{b.title}</h4>
                  <p className={`text-sm ${i === 0 ? 'text-slate-600' : 'text-slate-500'}`}>{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className={`py-20 ${cfg.heroGradient} relative overflow-hidden`}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-black/10" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/20 border border-white/30 mb-6 mx-auto">
            <Icon size={26} className="text-white" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Transforme a gestão de {cfg.title.toLowerCase()} do seu município
          </h2>
          <p className="text-white/75 text-lg mb-8 max-w-xl mx-auto">
            Comece gratuitamente. Sem cartão de crédito, sem burocracia. Implantação em até 7 dias.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/cadastro"
              className="inline-flex items-center justify-center gap-2 bg-white text-slate-900 font-bold px-8 py-4 rounded-xl text-base hover:bg-white/90 transition-all shadow-lg">
              Criar conta grátis <ArrowRight size={18} />
            </Link>
            <Link to="/login"
              className="inline-flex items-center justify-center gap-2 border-2 border-white/40 hover:border-white/80 text-white font-semibold px-8 py-4 rounded-xl text-base transition-all">
              Já tenho conta <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <LandingFooter />
    </div>
  )
}
