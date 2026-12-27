import {
  GraduationCap, BookOpen, School, Users, BarChart3,
  TrendingUp, ClipboardList, AlertTriangle, Utensils,
} from 'lucide-react'
import SectorPage, { type SectorConfig } from '../components/layout/SectorPage'
import heroBg from '../assets/sector-educacao.jpg'

const cfg: SectorConfig = {
  slug: 'educacao',
  title: 'Educação',
  subtitle: 'Educação Municipal com Dados Reais',
  description: 'Acompanhe matrículas, IDEB por escola, frequência, evasão e investimento em educação. Tome decisões pedagógicas e estruturais baseadas em evidências concretas.',
  heroGradient: 'bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700',
  heroBg: heroBg,
  accentColor: 'text-blue-600',
  accentBg: 'bg-blue-50',
  accentText: 'text-blue-600',
  icon: GraduationCap,
  stats: [
    { value: '98,5%', label: 'Taxa de matrícula básica', sub: 'meta: 99%' },
    { value: '6,4',   label: 'IDEB municipal médio',     sub: 'meta: 7,0' },
    { value: '1,8%',  label: 'Taxa de evasão escolar',   sub: 'meta: < 2%' },
    { value: '19,5',  label: 'Alunos por professor',     sub: 'meta: ≤ 20' },
  ],
  features: [
    { icon: School,        title: 'Gestão de matrículas',           desc: 'Controle em tempo real de matrículas por escola, série, turno e bairro. Alertas de vagas e superlotação por unidade escolar.' },
    { icon: BarChart3,     title: 'IDEB por escola',                 desc: 'Acompanhe a evolução do IDEB de cada escola ao longo dos anos com metas, comparativos e gráficos históricos detalhados.' },
    { icon: TrendingUp,    title: 'Frequência e evasão',            desc: 'Monitore frequência diária por turma, identifique alunos em risco de evasão e ative protocolos de busca ativa automaticamente.' },
    { icon: BookOpen,      title: 'Desempenho acadêmico',           desc: 'Painéis de rendimento por disciplina, nível de proficiência em Língua Portuguesa e Matemática e evolução por bimestre.' },
    { icon: Users,         title: 'Gestão de professores',          desc: 'Controle efetivo docente, formação, absenteísmo e distribuição por escola. Identifique carências de professores por área.' },
    { icon: Utensils,      title: 'Merenda escolar',                desc: 'Gestão de cardápio, estoque, execução financeira da merenda e conformidade com o PNAE por unidade escolar.' },
    { icon: ClipboardList, title: 'Relatórios ao MEC e FNDE',       desc: 'Gere automaticamente relatórios exigidos pelo MEC, FNDE e SAEB, economizando horas de trabalho da equipe gestora.' },
    { icon: AlertTriangle, title: 'Alertas de metas',               desc: 'Receba notificações quando escolas ficam abaixo das metas de IDEB ou frequência, possibilitando intervenção rápida.' },
    { icon: GraduationCap, title: 'Transporte escolar',             desc: 'Monitoramento de rotas, veículos, alunos transportados e conformidade com normas de segurança do transporte escolar.' },
  ],
  indicators: [
    'Taxa de matrícula na educação básica (%)',
    'Índice de Desenvolvimento da Educação Básica (IDEB)',
    'Taxa de evasão escolar (%)',
    'Taxa de aprovação no ensino fundamental (%)',
    'Razão alunos por professor',
    'Percentual de escolas com internet de banda larga (%)',
    'Gasto per capita em educação (R$/aluno/ano)',
    'Taxa de analfabetismo municipal (%)',
    'Número de vagas ofertadas em creches (0–3 anos)',
    'Cobertura do Programa Bolsa Família vinculada à frequência (%)',
  ],
  benefits: [
    {
      title: 'Combata a evasão antes que aconteça',
      desc: 'O sistema identifica padrões de risco e alerta gestores sobre alunos com faltas crescentes, permitindo busca ativa antes da desistência.',
    },
    {
      title: 'Distribuição inteligente de recursos',
      desc: 'Visualize onde os recursos pedagógicos e financeiros estão sendo melhor aplicados e redirecione investimentos para maximizar o impacto educacional.',
    },
    {
      title: 'Melhore o IDEB sistematicamente',
      desc: 'Identifique escolas com desempenho abaixo da média, correlacione fatores de risco e implante intervenções pedagógicas efetivas com acompanhamento de resultados.',
    },
  ],
}

export default function Educacao() {
  return <SectorPage cfg={cfg} />
}
