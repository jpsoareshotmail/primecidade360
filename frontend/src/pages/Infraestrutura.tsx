import {
  Building2, Hammer, Droplets, Zap, AlertTriangle,
  MapPin, BarChart3, Truck, ClipboardList,
} from 'lucide-react'
import SectorPage, { type SectorConfig } from '../components/layout/SectorPage'
import heroBg from '../assets/sector-infraestrutura.jpg'

const cfg: SectorConfig = {
  slug: 'infraestrutura',
  title: 'Infraestrutura',
  subtitle: 'Obras e Infraestrutura Urbana Eficiente',
  description: 'Gerencie obras públicas, pavimentação, saneamento básico e manutenção de ativos com transparência total — desde a licitação até a conclusão, com fotos, cronogramas e indicadores.',
  heroGradient: 'bg-gradient-to-br from-purple-700 via-purple-600 to-violet-700',
  heroBg: heroBg,
  accentColor: 'text-purple-600',
  accentBg: 'bg-purple-50',
  accentText: 'text-purple-600',
  icon: Building2,
  stats: [
    { value: '89,5%',  label: 'Vias asfaltadas',          sub: 'meta: 92%' },
    { value: '98,2%',  label: 'Cobertura de esgoto',       sub: 'meta: 98%' },
    { value: '85,3%',  label: 'Iluminação LED',            sub: 'meta: 80%' },
    { value: '24',     label: 'Obras em andamento',        sub: 'atualizado hoje' },
  ],
  features: [
    { icon: Hammer,        title: 'Gestão de obras',               desc: 'Acompanhe todas as obras do município: cronograma, percentual de execução física e financeira, responsável, fotos e documentos por obra.' },
    { icon: MapPin,        title: 'Mapa de obras interativo',       desc: 'Visualize todas as obras em mapa georreferenciado com filtros por status, secretaria, bairro e tipo de intervenção.' },
    { icon: Droplets,      title: 'Saneamento básico',             desc: 'Indicadores de cobertura de água tratada, esgoto coletado e tratado, perdas na distribuição e qualidade da água por zona.' },
    { icon: Zap,           title: 'Iluminação pública',            desc: 'Gestão do parque de iluminação pública: status, manutenções, conversão para LED, consumo energético e custo por ponto.' },
    { icon: Truck,         title: 'Frota municipal',               desc: 'Controle de veículos, equipamentos e maquinários: uso, manutenção preventiva e corretiva, custos operacionais e disponibilidade.' },
    { icon: AlertTriangle, title: 'Manutenção de vias',            desc: 'Gestão de tapadores de buraco, tapa-buracos, sinalização e recapeamento com demandas da população e priorização automática.' },
    { icon: ClipboardList, title: 'Contratos de obras',            desc: 'Portfólio completo de contratos com empreiteiras, medições aprovadas, aditivos e cronogramas de desembolso financeiro.' },
    { icon: BarChart3,     title: 'Indicadores de qualidade',      desc: 'Monitore IQV (Índice de Qualidade de Vias), satisfação com serviços de infraestrutura e índice de obras entregues no prazo.' },
    { icon: Building2,     title: 'Patrimônio público',            desc: 'Inventário de bens imóveis municipais, edificações públicas, equipamentos urbanos e situação de conservação com laudo técnico.' },
  ],
  indicators: [
    'Percentual de vias pavimentadas (%)',
    'Cobertura de abastecimento de água tratada (%)',
    'Cobertura de coleta e tratamento de esgoto (%)',
    'Número de obras em andamento e concluídas',
    'Percentual de obras entregues no prazo (%)',
    'Índice de perdas na distribuição de água (%)',
    'Cobertura de iluminação pública LED (%)',
    'Satisfação com serviços de infraestrutura (%)',
    'Número de solicitações de manutenção de vias',
    'Investimento per capita em infraestrutura (R$/hab)',
  ],
  benefits: [
    {
      title: 'Transparência total nas obras públicas',
      desc: 'Cidadãos e vereadores podem acompanhar em tempo real o andamento de cada obra, com fotos, percentual de execução e data prevista de conclusão.',
    },
    {
      title: 'Zero desvios de cronograma',
      desc: 'Alertas automáticos de atrasos e desvios financeiros permitem intervenção imediata antes que pequenos problemas virem obras paralisadas ou superfaturadas.',
    },
    {
      title: 'Priorização inteligente de investimentos',
      desc: 'Com o mapa de condição das vias e infraestrutura, o município prioriza onde investir com base em dados objetivos, maximizando o impacto social dos recursos.',
    },
  ],
}

export default function Infraestrutura() {
  return <SectorPage cfg={cfg} />
}
