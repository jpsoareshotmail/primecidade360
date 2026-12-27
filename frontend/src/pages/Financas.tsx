import {
  DollarSign, TrendingUp, FileText, PieChart, BarChart3,
  AlertTriangle, ClipboardList, Scale, Receipt,
} from 'lucide-react'
import SectorPage, { type SectorConfig } from '../components/layout/SectorPage'
import heroBg from '../assets/sector-financas.jpg'

const cfg: SectorConfig = {
  slug: 'financas',
  title: 'Finanças',
  subtitle: 'Transparência e Gestão Financeira Municipal',
  description: 'Receitas, despesas, contratos públicos, execução orçamentária e conformidade com a Lei de Responsabilidade Fiscal — tudo em tempo real para uma gestão transparente e eficiente.',
  heroGradient: 'bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700',
  heroBg: heroBg,
  accentColor: 'text-emerald-600',
  accentBg: 'bg-emerald-50',
  accentText: 'text-emerald-600',
  icon: DollarSign,
  stats: [
    { value: 'R$ 87M',  label: 'Receita corrente mensal',  sub: 'meta: R$ 85M' },
    { value: '39,8%',   label: 'Execução orçamentária',    sub: 'acumulado 2026' },
    { value: '22,5%',   label: 'Índice de endividamento',  sub: 'meta: < 30%' },
    { value: 'R$ 4,85M', label: 'Arrecadação IPTU/mês',   sub: 'meta: R$ 5M' },
  ],
  features: [
    { icon: TrendingUp,    title: 'Receitas e arrecadação',         desc: 'Acompanhe em tempo real a arrecadação de ISS, IPTU, ITBI, transferências do FPM, ICMS e outras receitas. Identifique desvios e sazonalidades.' },
    { icon: BarChart3,     title: 'Execução orçamentária',          desc: 'Painel completo da execução do orçamento por secretaria, função, subfunção e programa. Alertas de subfaturamento e vencimento de dotações.' },
    { icon: FileText,      title: 'Contratos e licitações',         desc: 'Gestão do portfólio de contratos, prazos de vigência, fornecedores, valores e aditivos. Alertas de vencimento e irregularidades.' },
    { icon: PieChart,      title: 'Despesas por secretaria',        desc: 'Análise das despesas por secretaria, natureza, fonte de recursos e período. Comparativos entre exercícios para controle do gasto público.' },
    { icon: Scale,         title: 'Conformidade com a LRF',         desc: 'Monitoramento automático dos limites da Lei de Responsabilidade Fiscal: pessoal, dívida e despesas primárias com alertas preventivos.' },
    { icon: Receipt,       title: 'Transferências e repasses',      desc: 'Acompanhe em tempo real as transferências do FPM, ICMS, FUNDEB, SUS, FNAS e demais repasses com histórico e projeções.' },
    { icon: ClipboardList, title: 'Relatórios de gestão fiscal',    desc: 'Geração automática do RREO, RGF e SIOPE conforme exigências do TCE, STN e demais órgãos de controle.' },
    { icon: AlertTriangle, title: 'Alertas de risco fiscal',        desc: 'Receba alertas antecipados sobre risco de descumprimento de limites da LRF, cancelamento de convênios e inadimplência com a União.' },
    { icon: DollarSign,    title: 'Dívida ativa e cobrança',        desc: 'Gestão da dívida ativa municipal com indicadores de recuperação, processos em andamento e metas de arrecadação por inscrição em dívida.' },
  ],
  indicators: [
    'Receita Corrente Líquida mensal (R$)',
    'Percentual de execução orçamentária (%)',
    'Índice de endividamento (Dívida/RCL %)',
    'Despesas com pessoal/RCL (limite LRF 54% e 60%)',
    'Arrecadação de IPTU, ISS e ITBI (R$/mês)',
    'Saldo do FUNDEB aplicado em educação (%)',
    'Percentual mínimo aplicado em saúde (15% RCL)',
    'Investimentos realizados vs. previstos (%)',
    'Número de contratos vigentes',
    'Resultado primário do exercício (R$)',
  ],
  benefits: [
    {
      title: 'Conformidade com a LRF garantida',
      desc: 'Alertas automáticos antes de qualquer limite ser atingido. Evite bloqueios de transferências federais e sanções por descumprimento da Lei de Responsabilidade Fiscal.',
    },
    {
      title: 'Portal da transparência integrado',
      desc: 'Publique automaticamente receitas, despesas e contratos no portal de transparência, cumprindo a LAI e a LC 131/2009 sem trabalho manual.',
    },
    {
      title: 'Planejamento orçamentário inteligente',
      desc: 'Com histórico completo de arrecadação e despesas, elabore LOA, LDO e PPA com precisão e fundamentação sólida para decisões de investimento.',
    },
  ],
}

export default function Financas() {
  return <SectorPage cfg={cfg} />
}
