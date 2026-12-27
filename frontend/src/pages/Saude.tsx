import {
  Heart, Activity, Stethoscope, Syringe, BedDouble,
  ClipboardList, AlertTriangle, BarChart3, Users,
} from 'lucide-react'
import SectorPage, { type SectorConfig } from '../components/layout/SectorPage'
import heroBg from '../assets/sector-saude.jpg'

const cfg: SectorConfig = {
  slug: 'saude',
  title: 'Saúde',
  subtitle: 'Gestão de Saúde Municipal Inteligente',
  description: 'Monitore UBSs, campanhas de vacinação, leitos, tempo de atendimento e todos os indicadores de saúde do seu município em um único painel — com dados em tempo real.',
  heroGradient: 'bg-gradient-to-br from-rose-700 via-rose-600 to-pink-700',
  heroBg: heroBg,
  accentColor: 'text-rose-600',
  accentBg: 'bg-rose-50',
  accentText: 'text-rose-600',
  icon: Heart,
  stats: [
    { value: '93,8%', label: 'Cobertura de atenção básica', sub: 'meta: 95%' },
    { value: '97,9%', label: 'Vacinação infantil em dia', sub: 'meta: 98%' },
    { value: '28 min', label: 'Tempo médio UPA', sub: 'meta: 30 min' },
    { value: '3,8', label: 'Leitos por 1.000 hab.', sub: 'meta: 3,5' },
  ],
  features: [
    { icon: Activity,      title: 'Monitoramento de UBSs',         desc: 'Acompanhe indicadores de cada Unidade Básica de Saúde: consultas, procedimentos, absenteísmo e cobertura por bairro.' },
    { icon: Syringe,       title: 'Campanhas de vacinação',         desc: 'Gestão completa de campanhas com metas por faixa etária, alertas de estoque de vacinas e cobertura geolocalizada.' },
    { icon: BedDouble,     title: 'Leitos e UTI',                   desc: 'Painel em tempo real de ocupação de leitos, UTIs e enfermarias em todas as unidades hospitalares do município.' },
    { icon: Stethoscope,   title: 'Tempo de atendimento',           desc: 'Monitore o tempo médio de espera e de atendimento nas UPAs e prontos-socorros com alertas automáticos.' },
    { icon: ClipboardList, title: 'Produção ambulatorial',          desc: 'Acompanhe o volume de consultas, exames e procedimentos realizados por especialidade e por unidade de saúde.' },
    { icon: AlertTriangle, title: 'Alertas epidemiológicos',        desc: 'Receba alertas precoces de surtos de doenças, variações incomuns em indicadores e situações de emergência em saúde.' },
    { icon: BarChart3,     title: 'Relatórios para o Ministério',   desc: 'Gere automaticamente os relatórios exigidos pelo Ministério da Saúde, SIAB, e-SUS e DATASUS com um clique.' },
    { icon: Users,         title: 'Gestão de equipes de saúde',     desc: 'Controle efetivo de médicos, enfermeiros e ACSs, agendas, absenteísmo e produtividade por unidade.' },
    { icon: Heart,         title: 'Indicadores de mortalidade',     desc: 'Acompanhe taxas de mortalidade infantil, materna e por doenças crônicas com comparativos históricos e metas.' },
  ],
  indicators: [
    'Taxa de cobertura da atenção básica (%)',
    'Taxa de vacinação infantil em dia (%)',
    'Tempo médio de espera em UPA (minutos)',
    'Leitos hospitalares por 1.000 habitantes',
    'Taxa de mortalidade infantil (por 1.000 NV)',
    'Cobertura de pré-natal (% gestantes com 7+ consultas)',
    'Produção de consultas médicas (quantidade)',
    'Taxa de internação por condições sensíveis à APS (%)',
    'Percentual de nascidos vivos com baixo peso (%)',
    'Número de agentes comunitários de saúde ativos',
  ],
  benefits: [
    {
      title: 'Decisões baseadas em dados',
      desc: 'Com todos os indicadores de saúde centralizados, o secretário de saúde e o prefeito tomam decisões embasadas em evidências, não em intuição.',
    },
    {
      title: 'Alertas antes que virem crise',
      desc: 'Sistemas de alerta precoce identificam problemas no estoque de medicamentos, superlotação e queda em indicadores antes que se tornem emergências.',
    },
    {
      title: 'Transparência total com a população',
      desc: 'Dados de saúde pública acessíveis à comunidade, fortalecendo a confiança e o controle social sobre as políticas de saúde municipais.',
    },
  ],
}

export default function Saude() {
  return <SectorPage cfg={cfg} />
}
