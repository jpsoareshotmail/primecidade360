import {
  Flower2, MapPin, FileText, Users, BarChart3,
  ClipboardList, Archive, AlertTriangle, Calendar, Search,
} from 'lucide-react'
import SectorPage, { type SectorConfig } from '../components/layout/SectorPage'
import heroBg from '../assets/sector-cemiterio.jpg'

const cfg: SectorConfig = {
  slug: 'cemiterio',
  title: 'Cemitério',
  subtitle: 'Gestão de Cemitérios Municipais',
  description: 'Gerencie jazigos, concessões, registros de sepultamento e exumações. Digitalize o arquivo mortuário, controle a ocupação e ofereça transparência às famílias com uma plataforma moderna e humanizada.',
  heroGradient: 'bg-gradient-to-br from-slate-700 via-slate-600 to-slate-800',
  heroBg: heroBg,
  accentColor: 'text-slate-600',
  accentBg: 'bg-slate-100',
  accentText: 'text-slate-600',
  icon: Flower2,
  stats: [
    { value: '12.450', label: 'Sepulturas cadastradas',  sub: 'todos os cemitérios' },
    { value: '1.832',  label: 'Jazigos disponíveis',     sub: 'atualizado hoje' },
    { value: '98%',    label: 'Registros digitalizados', sub: 'meta: 100%' },
    { value: '4',      label: 'Cemitérios gerenciados',  sub: 'município' },
  ],
  features: [
    { icon: MapPin,        title: 'Mapa de sepulturas',          desc: 'Planta baixa digital de cada cemitério com localização exata das sepulturas, status (ocupada, disponível, reservada) e acesso por QR Code.' },
    { icon: FileText,      title: 'Registro de sepultamentos',   desc: 'Cadastro completo de inumações, exumações e translados com dados do falecido, familiares, documentação e data de vencimento da concessão.' },
    { icon: Archive,       title: 'Digitalização do acervo',     desc: 'Arquivo mortuário digitalizado e pesquisável: localize registros antigos por nome, data ou número do jazigo em segundos.' },
    { icon: ClipboardList, title: 'Concessões e contratos',      desc: 'Gestão de concessões de jazigos com prazos, renovações, transferências e alertas de vencimento automáticos para a equipe e familiares.' },
    { icon: Calendar,      title: 'Agendamento de serviços',     desc: 'Agendamento online de sepultamentos, exumações, visitas técnicas e manutenções com confirmação por e-mail para as famílias.' },
    { icon: Users,         title: 'Atendimento às famílias',     desc: 'Portal de consulta para famílias localizarem sepulturas, visualizarem documentos e solicitarem serviços de forma remota, sem precisar ir ao cemitério.' },
    { icon: AlertTriangle, title: 'Alertas de vencimento',       desc: 'Notificações automáticas para famílias com concessões próximas do vencimento, evitando abandonos e situações irregulares.' },
    { icon: Search,        title: 'Pesquisa de falecidos',       desc: 'Sistema de busca pública por nome do falecido com informações de localização no cemitério, datas e nomes dos concessionários.' },
    { icon: BarChart3,     title: 'Indicadores e relatórios',    desc: 'Relatórios de ocupação, projeção de demanda, óbitos por faixa etária e comparativos históricos para planejamento de expansão.' },
  ],
  indicators: [
    'Taxa de ocupação de sepulturas por cemitério (%)',
    'Número de sepulturas disponíveis',
    'Número de sepultamentos realizados por mês',
    'Concessões vencidas ou a vencer em 90 dias',
    'Percentual do acervo digitalizado (%)',
    'Tempo médio de emissão de licença de sepultamento (dias)',
    'Número de exumações realizadas por mês',
    'Percentual de contratos de concessão em dia (%)',
    'Solicitações de translado pendentes',
    'Número de jazigos perpétuos vs temporários',
  ],
  benefits: [
    {
      title: 'Arquivo mortuário 100% digital e pesquisável',
      desc: 'Elimine o arquivo físico em papel, evite perda de registros históricos e ofereça às famílias a possibilidade de consultar informações online a qualquer momento.',
    },
    {
      title: 'Gestão humanizada das concessões',
      desc: 'Alertas antecipados de vencimento evitam situações delicadas com famílias e garantem que a municipalidade cumpra seus deveres legais com transparência e respeito.',
    },
    {
      title: 'Planejamento de capacidade e expansão',
      desc: 'Com dados de ocupação e projeções de demanda, o município planeja com antecedência a necessidade de novos espaços ou a criação de cemitérios verticais.',
    },
  ],
}

export default function Cemiterio() {
  return <SectorPage cfg={cfg} />
}
