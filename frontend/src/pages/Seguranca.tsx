import {
  ShieldCheck, MapPin, Camera, Lightbulb, AlertTriangle,
  BarChart3, Clock, Users, Shield,
} from 'lucide-react'
import SectorPage, { type SectorConfig } from '../components/layout/SectorPage'
import heroBg from '../assets/sector-seguranca.jpg'

const cfg: SectorConfig = {
  slug: 'seguranca',
  title: 'Segurança',
  subtitle: 'Segurança Pública Urbana Inteligente',
  description: 'Gerencie ocorrências, efetivo da guarda municipal, iluminação pública e câmeras de videomonitoramento. Reduza a criminalidade com dados e prevenção baseada em inteligência.',
  heroGradient: 'bg-gradient-to-br from-orange-600 via-amber-600 to-yellow-600',
  heroBg: heroBg,
  accentColor: 'text-amber-600',
  accentBg: 'bg-amber-50',
  accentText: 'text-amber-600',
  icon: ShieldCheck,
  stats: [
    { value: '8,7',   label: 'Homicídios por 100k hab.', sub: 'meta: < 8,0' },
    { value: '218',   label: 'Furtos e roubos/mês',      sub: 'meta: < 200' },
    { value: '7,5min',label: 'Tempo de resposta GM',     sub: 'meta: < 8 min' },
    { value: '85%',   label: 'Iluminação LED ativa',     sub: 'meta: 90%' },
  ],
  features: [
    { icon: MapPin,        title: 'Mapa de ocorrências',           desc: 'Visualize ocorrências policiais em mapa interativo por bairro, tipo de crime e período. Identifique pontos críticos e padrões temporais.' },
    { icon: Camera,        title: 'Videomonitoramento',            desc: 'Gestão do parque de câmeras: status operacional, manutenções, cobertura geográfica e integração com centrais de monitoramento.' },
    { icon: Lightbulb,     title: 'Iluminação pública',           desc: 'Mapeamento de pontos de iluminação, manutenções pendentes e correlação entre iluminação deficiente e ocorrências criminais.' },
    { icon: Clock,         title: 'Tempo de resposta',            desc: 'Monitore o tempo médio de resposta da guarda municipal e da PM para ocorrências por tipo, bairro e período do dia.' },
    { icon: Users,         title: 'Efetivo policial',             desc: 'Controle de escala, efetivo disponível por turno, absenteísmo e distribuição territorial da guarda municipal.' },
    { icon: AlertTriangle, title: 'Alertas de hotspots',          desc: 'Identificação automática de hotspots criminais emergentes e alertas para reforço de patrulhamento preventivo.' },
    { icon: Shield,        title: 'Defesa civil',                 desc: 'Gestão de riscos e desastres naturais: áreas de risco, planos de evacuação, alertas e histórico de ocorrências de defesa civil.' },
    { icon: BarChart3,     title: 'Estatísticas criminais',       desc: 'Relatórios completos com evolução histórica dos indicadores criminais, comparativos com municípios similares e análise de tendências.' },
    { icon: ShieldCheck,   title: 'Fiscalização municipal',       desc: 'Gestão de autuações, denúncias e fiscalizações de posturas, vigilância sanitária e ordenamento urbano com mapa de atuação.' },
  ],
  indicators: [
    'Taxa de homicídios por 100.000 habitantes',
    'Número de furtos e roubos por mês',
    'Tempo médio de resposta da guarda municipal (minutos)',
    'Percentual de pontos de iluminação pública funcionais (%)',
    'Número de câmeras de videomonitoramento ativas',
    'Taxa de resolução de ocorrências (%)',
    'Índice de criminalidade por bairro',
    'Número de operações preventivas realizadas/mês',
    'Percentual de bairros com patrulhamento regular (%)',
    'Número de ocorrências de violência doméstica',
  ],
  benefits: [
    {
      title: 'Policiamento preditivo e preventivo',
      desc: 'Antecipe onde os crimes provavelmente vão ocorrer com base em padrões históricos, e direcione o efetivo para onde ele é mais necessário.',
    },
    {
      title: 'Coordenação interinstitucional eficaz',
      desc: 'Integre dados da guarda municipal, PM, defesa civil e vigilância sanitária em um único painel para uma resposta coordenada e mais rápida.',
    },
    {
      title: 'Prestação de contas à sociedade',
      desc: 'Publique indicadores de segurança de forma transparente, demonstrando o impacto das ações municipais na redução da criminalidade.',
    },
  ],
}

export default function Seguranca() {
  return <SectorPage cfg={cfg} />
}
