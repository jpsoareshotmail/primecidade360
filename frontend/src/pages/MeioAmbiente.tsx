import {
  Leaf, Recycle, Wind, Droplets, TreePine,
  AlertTriangle, BarChart3, MapPin, Sun,
} from 'lucide-react'
import SectorPage, { type SectorConfig } from '../components/layout/SectorPage'
import heroBg from '../assets/sector-meio-ambiente.jpg'

const cfg: SectorConfig = {
  slug: 'meio-ambiente',
  title: 'Meio Ambiente',
  subtitle: 'Sustentabilidade Ambiental Municipal',
  description: 'Monitore coleta seletiva, qualidade do ar e da água, áreas verdes e recursos hídricos. Cumpra metas ambientais e demonstre compromisso real com o desenvolvimento sustentável.',
  heroGradient: 'bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-700',
  heroBg: heroBg,
  accentColor: 'text-teal-600',
  accentBg: 'bg-teal-50',
  accentText: 'text-teal-600',
  icon: Leaf,
  stats: [
    { value: '90,2%', label: 'Cobertura coleta seletiva', sub: 'meta: 100%' },
    { value: '16,2m²',label: 'Área verde per capita',     sub: 'meta: 15 m²' },
    { value: '42',    label: 'IQAr médio (Bom)',          sub: 'meta: < 50' },
    { value: '98,7%', label: 'Água tratada conforme',     sub: 'Portaria MS 888' },
  ],
  features: [
    { icon: Recycle,       title: 'Coleta seletiva',               desc: 'Gestão de rotas de coleta seletiva, cobertura por bairro, volume coletado por material (papel, plástico, vidro, metal) e destino final.' },
    { icon: Wind,          title: 'Qualidade do ar',               desc: 'Monitoramento do IQAr (Índice de Qualidade do Ar) em tempo real com alertas para populações sensíveis e análise de fontes poluidoras.' },
    { icon: Droplets,      title: 'Recursos hídricos',             desc: 'Nível dos mananciais, qualidade da água nos pontos de captação, consumo per capita e índices de conformidade da água distribuída.' },
    { icon: TreePine,      title: 'Arborização urbana',            desc: 'Inventário da arborização pública, podas, supressões, novas plantações e índice de cobertura verde por bairro.' },
    { icon: MapPin,        title: 'Áreas de preservação',          desc: 'Mapeamento e monitoramento de APPs, unidades de conservação, parques municipais e áreas de uso sustentável com indicadores de conservação.' },
    { icon: Sun,           title: 'Energia limpa municipal',       desc: 'Acompanhe a geração de energia solar nos prédios públicos, economia gerada e metas de redução de emissões de GEE do município.' },
    { icon: AlertTriangle, title: 'Alertas ambientais',            desc: 'Notificações automáticas de degradação ambiental, queimadas, descarte irregular de resíduos e variações na qualidade da água e do ar.' },
    { icon: BarChart3,     title: 'Inventário de emissões',        desc: 'Cálculo e monitoramento das emissões de gases de efeito estufa municipais com comparativo histórico e metas de redução por setor.' },
    { icon: Leaf,          title: 'Fiscalização ambiental',        desc: 'Gestão de autos de infração, licenças ambientais, TACs e processos administrativos com painel de conformidade e prazos.' },
  ],
  indicators: [
    'Percentual de bairros com coleta seletiva (%)',
    'Área verde per capita (m²/habitante)',
    'Índice de Qualidade do Ar (IQAr) médio',
    'Percentual de resíduos com destinação adequada (%)',
    'Conformidade da água distribuída com normas (%) ',
    'Taxa de cobertura arbórea urbana (%)',
    'Volume de resíduos sólidos gerados (ton/mês)',
    'Percentual de recuperação em aterros sanitários (%)',
    'Número de autos de infração ambiental emitidos',
    'Emissões de GEE (tCO₂eq/ano)',
  ],
  benefits: [
    {
      title: 'Cumpra metas do Plano Municipal de Saneamento',
      desc: 'Monitore automaticamente os indicadores exigidos pelo Plano Municipal de Saneamento Básico (PMSB) e demonstre conformidade para órgãos reguladores.',
    },
    {
      title: 'Sustentabilidade com transparência',
      desc: 'Publique indicadores ambientais acessíveis à comunidade, ONGs e conselhos de meio ambiente, fortalecendo a governança ambiental municipal.',
    },
    {
      title: 'Acesso a recursos e financiamentos',
      desc: 'Municípios com gestão ambiental documentada têm acesso privilegiado a financiamentos do FNMA, FGTS/Saneamento e recursos internacionais para cidades sustentáveis.',
    },
  ],
}

export default function MeioAmbiente() {
  return <SectorPage cfg={cfg} />
}
