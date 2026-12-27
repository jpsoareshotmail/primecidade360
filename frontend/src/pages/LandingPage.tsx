import { Link } from 'react-router-dom'
import {
  BarChart3, Building2, ShieldCheck, DollarSign, Leaf,
  GraduationCap, Heart, CheckCircle, ArrowRight, Users,
  TrendingUp, Globe, ChevronRight, Menu, X, Phone, Mail,
  Zap, Shield, Clock, Award, Flower2
} from 'lucide-react'
import { useState } from 'react'
import cityHeroSvg from '../assets/city-hero.svg'
import dashboardMockupSvg from '../assets/dashboard-mockup.svg'
import cityAerialSvg from '../assets/city-aerial.svg'
import peopleMeetingSvg from '../assets/people-meeting.svg'
import cityLogoIconSvg from '../assets/city-logo-icon.svg'
import bannerCity1 from '../assets/banner-city-1.jpg'
import bannerCity2 from '../assets/banner-city-2.jpg'
import bannerCity3 from '../assets/banner-city-3.jpg'
import bannerPark from '../assets/banner-park.jpg'
import bannerPeople from '../assets/banner-people.jpg'
import Carousel from '../components/ui/Carousel'

const modules = [
  { icon: Heart,         color: 'bg-rose-500',    shadow: 'hover:shadow-rose-500/20',    border: 'hover:border-rose-200',    label: 'Saúde',          desc: 'Monitore indicadores de saúde, UBSs, leitos e campanhas de vacinação em tempo real.',   href: '/saude' },
  { icon: GraduationCap, color: 'bg-blue-500',    shadow: 'hover:shadow-blue-500/20',    border: 'hover:border-blue-200',    label: 'Educação',       desc: 'Acompanhe matrículas, IDEB, frequência e investimento por escola e bairro.',            href: '/educacao' },
  { icon: ShieldCheck,   color: 'bg-orange-500',  shadow: 'hover:shadow-orange-500/20',  border: 'hover:border-orange-200',  label: 'Segurança',      desc: 'Gerencie ocorrências, efetivo, iluminação pública e câmeras de monitoramento.',        href: '/seguranca' },
  { icon: DollarSign,    color: 'bg-emerald-500', shadow: 'hover:shadow-emerald-500/20', border: 'hover:border-emerald-200', label: 'Finanças',       desc: 'Transparência total: receitas, despesas, contratos e execução orçamentária.',           href: '/financas' },
  { icon: Building2,     color: 'bg-purple-500',  shadow: 'hover:shadow-purple-500/20',  border: 'hover:border-purple-200',  label: 'Infraestrutura', desc: 'Controle obras, pavimentação, saneamento e manutenção de ativos públicos.',            href: '/infraestrutura' },
  { icon: Leaf,          color: 'bg-teal-500',    shadow: 'hover:shadow-teal-500/20',    border: 'hover:border-teal-200',    label: 'Meio Ambiente',  desc: 'Monitore coleta seletiva, áreas verdes, qualidade do ar e recursos hídricos.',         href: '/meio-ambiente' },
  { icon: Flower2,       color: 'bg-slate-500',   shadow: 'hover:shadow-slate-500/20',   border: 'hover:border-slate-200',   label: 'Cemitério',      desc: 'Gerencie jazigos, concessões, registros de sepultamento e o arquivo mortuário digital.', href: '/cemiterio' },
]

const stats = [
  { value: '120+',    label: 'Municípios ativos' },
  { value: '2.3M',    label: 'Cidadãos atendidos' },
  { value: 'R$ 4.2B', label: 'Recursos gerenciados' },
  { value: '98%',     label: 'Satisfação dos gestores' },
]

const steps = [
  { num: '01', title: 'Cadastre sua prefeitura', desc: 'Crie sua conta em minutos com dados básicos do município. Sem burocracia.' },
  { num: '02', title: 'Configure os módulos',    desc: 'Ative apenas os módulos que sua gestão precisa. A plataforma se adapta à sua realidade.' },
  { num: '03', title: 'Acompanhe em tempo real', desc: 'Dashboards, indicadores e relatórios disponíveis 24h para toda a equipe gestora.' },
]

const carouselSlides = [
  { image: bannerCity1,  title: 'São Paulo — Metrópole em constante transformação',  subtitle: 'Gestão inteligente para a maior cidade do Brasil.' },
  { image: bannerCity2,  title: 'Rio de Janeiro — Cidade Maravilhosa com dados',     subtitle: 'Indicadores urbanos em tempo real para decisões melhores.' },
  { image: bannerPark,   title: 'Espaços verdes e qualidade de vida',                subtitle: 'Monitore parques, áreas públicas e sustentabilidade urbana.' },
  { image: bannerPeople, title: 'Gestores conectados, cidades eficientes',           subtitle: 'Transparência e participação cidadã em um único painel.' },
  { image: bannerCity3,  title: 'Curitiba — Referência em urbanismo e inovação',     subtitle: 'Planejamento urbano inteligente com visão 360.' },
]

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* ── NAV ── */}
      <header className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-sm border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={cityLogoIconSvg} alt="Cidade360 logo" className="w-8 h-8" />
            <span className="font-bold text-slate-900 text-lg tracking-tight">
              Cidade<span className="text-blue-700">360</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#modulos"       className="hover:text-blue-700 transition-colors">Módulos</a>
            <a href="#plataforma"    className="hover:text-blue-700 transition-colors">Plataforma</a>
            <a href="#como-funciona" className="hover:text-blue-700 transition-colors">Como funciona</a>
            <Link to="/contato"       className="hover:text-blue-700 transition-colors">Contato</Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login"
              className="text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors px-4 py-2">
              Entrar
            </Link>
            <Link to="/cadastro"
              className="text-sm font-semibold bg-blue-700 text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors shadow-sm">
              Criar conta grátis
            </Link>
          </div>

          <button className="md:hidden text-slate-600" onClick={() => setMenuOpen(v => !v)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-3">
            <a href="#modulos"       className="block text-sm text-slate-600 py-1.5 border-b border-slate-50" onClick={() => setMenuOpen(false)}>Módulos</a>
            <a href="#plataforma"    className="block text-sm text-slate-600 py-1.5 border-b border-slate-50" onClick={() => setMenuOpen(false)}>Plataforma</a>
            <a href="#como-funciona" className="block text-sm text-slate-600 py-1.5 border-b border-slate-50" onClick={() => setMenuOpen(false)}>Como funciona</a>
            <Link to="/contato"       className="block text-sm text-slate-600 py-1.5" onClick={() => setMenuOpen(false)}>Contato</Link>
            <div className="flex gap-3 pt-3">
              <Link to="/login"    className="flex-1 text-center text-sm font-medium border border-slate-300 text-slate-700 px-4 py-2.5 rounded-lg">Entrar</Link>
              <Link to="/cadastro" className="flex-1 text-center text-sm font-semibold bg-blue-700 text-white px-4 py-2.5 rounded-lg">Criar conta</Link>
            </div>
          </div>
        )}
      </header>

      {/* ── HERO (split layout) ── */}
      <section className="pt-16 min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white relative overflow-hidden flex items-center">
        {/* Background glow effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600 rounded-full opacity-10 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-500 rounded-full opacity-8 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-800 rounded-full opacity-5 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
          <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-12 lg:gap-8 items-center">

            {/* Left: text */}
            <div>
              <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
                <Globe size={12} />
                <span>Plataforma líder em gestão municipal</span>
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-[1.1] mb-6 tracking-tight">
                Gestão Municipal<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
                  Inteligente
                </span>{' '}
                com<br />Visão 360
              </h1>

              <p className="text-blue-200 text-lg sm:text-xl max-w-xl mb-8 leading-relaxed">
                Unifique saúde, educação, segurança, finanças e infraestrutura em um único painel.
                Tome decisões baseadas em dados e transforme a sua cidade.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link to="/cadastro"
                  className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-white font-bold px-8 py-4 rounded-xl text-base transition-all shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:-translate-y-0.5">
                  Começar gratuitamente <ArrowRight size={18} />
                </Link>
                <Link to="/app/dashboard"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-white font-semibold px-8 py-4 rounded-xl text-base transition-all backdrop-blur-sm">
                  Ver demonstração <ChevronRight size={18} />
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-4 text-sm text-blue-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle size={14} className="text-emerald-400" />
                  Sem cartão de crédito
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle size={14} className="text-emerald-400" />
                  Implantação em 7 dias
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle size={14} className="text-emerald-400" />
                  LGPD Compliant
                </span>
              </div>
            </div>

            {/* Right: city hero SVG with glow */}
            <div className="relative hidden lg:flex items-center justify-center">
              {/* Glow backdrop */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-indigo-600/20 rounded-3xl blur-2xl scale-110" />
              <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-blue-900/50">
                <img
                  src={cityHeroSvg}
                  alt="Cidade noturna moderna"
                  className="w-full h-auto max-w-lg"
                  style={{ display: 'block' }}
                />
                {/* Overlay gradient on bottom of image */}
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-900/60 to-transparent" />
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -left-4 bg-white rounded-xl px-4 py-3 shadow-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <TrendingUp size={16} className="text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Municípios ativos</p>
                    <p className="text-sm font-bold text-slate-900">120+ cidades</p>
                  </div>
                </div>
              </div>
              {/* Floating badge 2 */}
              <div className="absolute -top-4 -right-4 bg-white rounded-xl px-4 py-3 shadow-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Cidadãos atendidos</p>
                    <p className="text-sm font-bold text-slate-900">2.3M pessoas</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-16 pt-10 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {stats.map(s => (
              <div key={s.label} className="text-center">
                <div className="text-3xl xl:text-4xl font-extrabold text-white mb-1 tabular-nums">{s.value}</div>
                <div className="text-blue-300 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CARROSSEL ── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-blue-700 text-xs font-bold uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-full">Nossas Cidades</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4 mb-2">
              Transformando cidades em todo o Brasil
            </h2>
            <p className="text-slate-500 text-base max-w-md mx-auto">
              Mais de 120 municípios já utilizam o Cidade360 para gerir com inteligência.
            </p>
          </div>
          <Carousel slides={carouselSlides} autoPlayMs={5000} />
        </div>
      </section>

      {/* ── MÓDULOS ── */}
      <section id="modulos" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-700 text-xs font-bold uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-full">Módulos</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4 mb-4">
              Tudo que sua prefeitura precisa
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Seis módulos integrados que cobrem todas as áreas da gestão pública municipal.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map(m => (
              <Link key={m.label} to={m.href}
                className={`bg-white rounded-2xl p-6 shadow-sm border border-slate-100 ${m.border} hover:shadow-lg ${m.shadow} hover:-translate-y-1.5 transition-all duration-300 cursor-pointer group block`}>
                <div className={`${m.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                  <m.icon size={22} className="text-white" />
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">{m.label}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{m.desc}</p>
                <div className="mt-4 flex items-center gap-1 text-blue-600 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Saiba mais <ChevronRight size={12} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── PLATAFORMA (dashboard mockup) ── */}
      <section id="plataforma" className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Text side */}
            <div>
              <span className="text-blue-700 text-xs font-bold uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-full">Plataforma completa</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4 mb-6 leading-tight">
                Tudo em um único<br />
                <span className="text-blue-700">painel de controle</span>
              </h2>
              <p className="text-slate-500 text-lg mb-8 leading-relaxed">
                Dashboards interativos, KPIs em tempo real, gráficos analíticos e relatórios automatizados.
                Toda a informação do município na palma da sua mão.
              </p>
              <div className="space-y-4">
                {[
                  { icon: BarChart3, title: 'Indicadores em tempo real',   desc: 'Dados atualizados automaticamente de todas as secretarias.' },
                  { icon: Zap,       title: 'Alertas automáticos',          desc: 'Receba notificações quando indicadores saem da meta.' },
                  { icon: Shield,    title: 'Controle de acesso por perfil', desc: 'Permissões granulares por secretaria e nível hierárquico.' },
                  { icon: Award,     title: 'Relatórios em um clique',       desc: 'Exporte relatórios completos para PDF, Excel e compartilhe.' },
                ].map(d => (
                  <div key={d.title} className="flex gap-4 items-start">
                    <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <d.icon size={18} className="text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 text-sm mb-0.5">{d.title}</h4>
                      <p className="text-slate-500 text-sm">{d.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Link to="/cadastro"
                  className="inline-flex items-center gap-2 bg-blue-700 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-800 transition-colors shadow-sm">
                  Experimentar grátis <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* Dashboard mockup image */}
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-3xl blur-xl opacity-60" />
              <div className="relative rounded-2xl overflow-hidden border-2 border-slate-200/80 shadow-2xl shadow-slate-200">
                <img
                  src={dashboardMockupSvg}
                  alt="Dashboard Cidade360"
                  className="w-full h-auto"
                  style={{ display: 'block' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── COMO FUNCIONA ── */}
      <section id="como-funciona" className="py-24 relative overflow-hidden">
        {/* City aerial as background decoration */}
        <div className="absolute inset-0">
          <img
            src={cityAerialSvg}
            alt=""
            role="presentation"
            className="w-full h-full object-cover opacity-[0.06]"
            style={{ filter: 'saturate(0)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white via-slate-50/95 to-white" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-700 text-xs font-bold uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-full">Processo</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4 mb-4">
              Simples de implantar
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Em três passos você já tem sua prefeitura operando com inteligência de dados.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-12 left-[calc(16.67%+40px)] right-[calc(16.67%+40px)] h-0.5 bg-gradient-to-r from-blue-200 via-blue-400 to-blue-200" />
            {steps.map((s, i) => (
              <div key={s.num} className="relative text-center group">
                <div className={`w-24 h-24 rounded-2xl flex flex-col items-center justify-center text-2xl font-extrabold mx-auto mb-5 transition-all duration-300 group-hover:scale-105 ${
                  i === 1
                    ? 'bg-blue-700 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white text-blue-700 border-2 border-blue-200 shadow-md hover:border-blue-400'
                }`}>
                  <span>{s.num}</span>
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">{s.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed max-w-xs mx-auto">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EQUIPE / GESTÃO (people meeting) ── */}
      <section className="py-24 bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div>
              <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest">Por que Cidade360?</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-3 mb-6 leading-tight">
                Desenvolvido para a realidade municipal brasileira
              </h2>
              <div className="space-y-5 mb-8">
                {[
                  { icon: BarChart3,   title: 'Indicadores em tempo real',  desc: 'Dados atualizados automaticamente para suporte à decisão ágil.' },
                  { icon: Users,       title: 'Acesso para toda a equipe',  desc: 'Perfis por área: prefeito, secretários, vereadores e servidores.' },
                  { icon: TrendingUp,  title: 'Metas e monitoramento',      desc: 'Defina metas por indicador e acompanhe a evolução com alertas.' },
                  { icon: ShieldCheck, title: 'Segurança e conformidade',   desc: 'LGPD compliant, backups automáticos e infraestrutura em nuvem.' },
                ].map(d => (
                  <div key={d.title} className="flex gap-4">
                    <div className="bg-blue-700/50 border border-blue-600/40 rounded-xl p-2.5 flex-shrink-0 h-fit">
                      <d.icon size={20} className="text-emerald-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white mb-0.5">{d.title}</h4>
                      <p className="text-blue-300 text-sm leading-relaxed">{d.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Implantação em até', value: '7 dias',  color: 'from-emerald-500 to-emerald-400', icon: Clock },
                  { label: 'Suporte',             value: '24/7',    color: 'from-blue-500 to-blue-400',      icon: Shield },
                  { label: 'Uptime garantido',    value: '99,9%',   color: 'from-purple-500 to-purple-400',  icon: Award },
                  { label: 'Sem custo inicial',   value: 'Grátis',  color: 'from-orange-500 to-orange-400',  icon: Zap },
                ].map(c => (
                  <div key={c.label} className="bg-blue-800/40 border border-blue-700/50 rounded-2xl p-5 text-center hover:bg-blue-800/60 transition-colors">
                    <div className={`bg-gradient-to-r ${c.color} text-white text-xl font-extrabold rounded-lg py-1.5 px-3 mb-2 inline-block`}>
                      {c.value}
                    </div>
                    <p className="text-blue-300 text-xs">{c.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* People meeting illustration */}
            <div className="relative hidden lg:block">
              <div className="absolute -inset-8 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-3xl blur-2xl" />
              <div className="relative rounded-2xl overflow-hidden border border-blue-700/40 shadow-2xl">
                <img
                  src={peopleMeetingSvg}
                  alt="Equipe de gestão municipal em reunião"
                  className="w-full h-auto"
                  style={{ display: 'block' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-500 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 w-80 h-80 bg-emerald-400 rounded-full opacity-20 blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-teal-400 rounded-full opacity-20 blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-6 border border-white/30">
            <img src={cityLogoIconSvg} alt="" className="w-9 h-9" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Pronto para transformar sua cidade?
          </h2>
          <p className="text-emerald-100 text-lg mb-8 max-w-xl mx-auto">
            Crie sua conta gratuitamente e comece a usar em minutos. Sem cartão de crédito, sem burocracia.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/cadastro"
              className="inline-flex items-center justify-center gap-2 bg-white text-emerald-700 font-bold px-8 py-4 rounded-xl text-base hover:bg-emerald-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5">
              Criar conta grátis <ArrowRight size={18} />
            </Link>
            <Link to="/login"
              className="inline-flex items-center justify-center gap-2 border-2 border-white/40 hover:border-white/80 text-white font-semibold px-8 py-4 rounded-xl text-base transition-all backdrop-blur-sm">
              Já tenho conta <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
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
                  <a
                    href="https://wa.me/5511973136296"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-emerald-400 transition-colors"
                  >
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
                <li><a href="#modulos"       className="hover:text-white transition-colors">Módulos</a></li>
                <li><a href="#plataforma"    className="hover:text-white transition-colors">Dashboard</a></li>
                <li><a href="#como-funciona" className="hover:text-white transition-colors">Como funciona</a></li>
                <li><Link to="/app/dashboard" className="hover:text-white transition-colors">Demonstração</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm mb-4">Acesso</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/cadastro" className="hover:text-white transition-colors">Criar conta</Link></li>
                <li><Link to="/login"    className="hover:text-white transition-colors">Entrar</Link></li>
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
    </div>
  )
}
