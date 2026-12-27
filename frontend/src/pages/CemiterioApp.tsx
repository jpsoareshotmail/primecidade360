import { useState, useEffect } from 'react'
import {
  Flower2, MapPin, FileText, Users, BarChart3,
  ClipboardList, Archive, AlertTriangle, Calendar, Search,
  ArrowRight, CheckCircle,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ModuloCrud from '../components/ui/ModuloCrud'
import { moduloApi } from '../services/api'

// ── Features ──────────────────────────────────────────────────
const FEATURES = [
  {
    slug: 'registro-sepultamentos',
    icon: FileText,
    title: 'Registro de Sepultamentos',
    desc: 'Cadastro completo de inumações, exumações e translados com dados do falecido, familiares, documentação e número da licença.',
    fields: [
      { key: 'nomeFalecido',      label: 'Nome do Falecido',        type: 'text',     required: true },
      { key: 'dataNascimento',    label: 'Data de Nascimento',       type: 'date' },
      { key: 'dataFalecimento',   label: 'Data de Falecimento',      type: 'date',     required: true },
      { key: 'dataSepultamento',  label: 'Data do Sepultamento',     type: 'date',     required: true },
      { key: 'tipo',              label: 'Tipo',                     type: 'select',   required: true,
        options: ['Inumação', 'Exumação', 'Translado', 'Cremação'] },
      { key: 'cemiterio',         label: 'Cemitério',                type: 'text',     required: true },
      { key: 'quadra',            label: 'Quadra',                   type: 'text' },
      { key: 'numero',            label: 'Número',                   type: 'text' },
      { key: 'familiar',          label: 'Responsável / Familiar',   type: 'text' },
      { key: 'telefone',          label: 'Telefone',                 type: 'text' },
      { key: 'numeroLicenca',     label: 'Número da Licença',        type: 'text' },
    ],
  },
  {
    slug: 'concessoes-contratos',
    icon: ClipboardList,
    title: 'Concessões e Contratos',
    desc: 'Gestão de concessões de jazigos com prazos, renovações, transferências e alertas de vencimento automáticos.',
    fields: [
      { key: 'numeroConcessao',  label: 'Número da Concessão',      type: 'text',     required: true },
      { key: 'concessionario',   label: 'Concessionário',            type: 'text',     required: true },
      { key: 'cpf',              label: 'CPF',                       type: 'text' },
      { key: 'telefone',         label: 'Telefone',                  type: 'text' },
      { key: 'cemiterio',        label: 'Cemitério',                 type: 'text',     required: true },
      { key: 'quadra',           label: 'Quadra',                    type: 'text' },
      { key: 'numero',           label: 'Número do Jazigo',          type: 'text' },
      { key: 'tipo',             label: 'Tipo de Concessão',         type: 'select',   required: true,
        options: ['Perpétuo', 'Temporário 5 anos', 'Temporário 10 anos', 'Ossuário'] },
      { key: 'dataInicio',       label: 'Data de Início',            type: 'date',     required: true },
      { key: 'dataVencimento',   label: 'Data de Vencimento',        type: 'date' },
      { key: 'valorPago',        label: 'Valor Pago (R$)',           type: 'number' },
      { key: 'status',           label: 'Status',                    type: 'select',   required: true,
        options: ['Ativo', 'Vencido', 'Em renovação', 'Cancelado'] },
    ],
  },
  {
    slug: 'mapa-sepulturas',
    icon: MapPin,
    title: 'Mapa de Sepulturas',
    desc: 'Planta digital de cada cemitério com localização exata, status (disponível, ocupada, reservada) e dados do ocupante.',
    fields: [
      { key: 'cemiterio',        label: 'Cemitério',                 type: 'text',     required: true },
      { key: 'quadra',           label: 'Quadra',                    type: 'text',     required: true },
      { key: 'numero',           label: 'Número',                    type: 'text',     required: true },
      { key: 'tipo',             label: 'Tipo de Sepultura',         type: 'select',   required: true,
        options: ['Gaveta simples', 'Gaveta dupla', 'Jazigo', 'Ossuário', 'Túmulo', 'Perpétuo'] },
      { key: 'status',           label: 'Status',                    type: 'select',   required: true,
        options: ['Disponível', 'Ocupada', 'Reservada', 'Manutenção'] },
      { key: 'ocupante',         label: 'Ocupante',                  type: 'text' },
      { key: 'dataOcupacao',     label: 'Data de Ocupação',          type: 'date' },
      { key: 'observacao',       label: 'Observação',                type: 'textarea', span: true },
    ],
  },
  {
    slug: 'agendamento-servicos',
    icon: Calendar,
    title: 'Agendamento de Serviços',
    desc: 'Agendamento de sepultamentos, exumações, visitas técnicas e manutenções com confirmação para as famílias.',
    fields: [
      { key: 'tipoServico',      label: 'Tipo de Serviço',           type: 'select',   required: true,
        options: ['Sepultamento', 'Exumação', 'Translado', 'Visita Técnica', 'Manutenção', 'Vistoria'] },
      { key: 'dataAgendamento',  label: 'Data',                      type: 'date',     required: true },
      { key: 'hora',             label: 'Horário',                   type: 'text',     required: true },
      { key: 'cemiterio',        label: 'Cemitério',                 type: 'text',     required: true },
      { key: 'solicitante',      label: 'Solicitante',               type: 'text',     required: true },
      { key: 'telefone',         label: 'Telefone',                  type: 'text' },
      { key: 'email',            label: 'E-mail',                    type: 'text' },
      { key: 'status',           label: 'Status',                    type: 'select',   required: true,
        options: ['Agendado', 'Confirmado', 'Realizado', 'Cancelado'] },
      { key: 'observacao',       label: 'Observação',                type: 'textarea', span: true },
    ],
  },
  {
    slug: 'digitalizacao-acervo',
    icon: Archive,
    title: 'Digitalização do Acervo',
    desc: 'Arquivo mortuário digitalizado e pesquisável: localize registros antigos por nome, data ou número do jazigo.',
    fields: [
      { key: 'numeroRegistro',        label: 'Número do Registro',       type: 'text',     required: true },
      { key: 'nomeFalecido',          label: 'Nome do Falecido',          type: 'text',     required: true },
      { key: 'dataObito',             label: 'Data do Óbito',             type: 'date' },
      { key: 'cemiterio',             label: 'Cemitério',                 type: 'text' },
      { key: 'quadra',                label: 'Quadra',                    type: 'text' },
      { key: 'numero',                label: 'Número',                    type: 'text' },
      { key: 'tipoDocumento',         label: 'Tipo de Documento',         type: 'select',
        options: ['Certidão de Óbito', 'Licença de Sepultamento', 'Contrato de Concessão', 'Termo de Exumação', 'Outros'] },
      { key: 'statusDigitalizacao',   label: 'Status',                    type: 'select',   required: true,
        options: ['Digitalizado', 'Pendente', 'Em andamento'] },
    ],
  },
  {
    slug: 'atendimento-familias',
    icon: Users,
    title: 'Atendimento às Famílias',
    desc: 'Portal de solicitações para famílias localizarem sepulturas, obterem documentos e requisitarem serviços remotamente.',
    fields: [
      { key: 'solicitante',      label: 'Solicitante',               type: 'text',     required: true },
      { key: 'cpf',              label: 'CPF',                       type: 'text' },
      { key: 'telefone',         label: 'Telefone',                  type: 'text' },
      { key: 'email',            label: 'E-mail',                    type: 'text' },
      { key: 'tipoSolicitacao',  label: 'Tipo de Solicitação',       type: 'select',   required: true,
        options: ['Localização de sepultura', '2ª via de documento', 'Renovação de concessão', 'Agendamento de serviço', 'Outros'] },
      { key: 'descricao',        label: 'Descrição',                 type: 'textarea', span: true },
      { key: 'status',           label: 'Status',                    type: 'select',   required: true,
        options: ['Aberto', 'Em atendimento', 'Resolvido', 'Arquivado'] },
    ],
  },
  {
    slug: 'alertas-vencimento',
    icon: AlertTriangle,
    title: 'Alertas de Vencimento',
    desc: 'Notificações para famílias com concessões próximas do vencimento, evitando abandonos e situações irregulares.',
    fields: [
      { key: 'concessionario',       label: 'Concessionário',            type: 'text',     required: true },
      { key: 'cpf',                  label: 'CPF',                       type: 'text' },
      { key: 'email',                label: 'E-mail',                    type: 'text' },
      { key: 'cemiterio',            label: 'Cemitério',                 type: 'text',     required: true },
      { key: 'quadra',               label: 'Quadra',                    type: 'text' },
      { key: 'numero',               label: 'Número do Jazigo',          type: 'text' },
      { key: 'dataVencimento',       label: 'Data de Vencimento',        type: 'date',     required: true },
      { key: 'diasRestantes',        label: 'Dias Restantes',            type: 'number' },
      { key: 'notificacaoEnviada',   label: 'Notificação Enviada',       type: 'select',
        options: ['Sim', 'Não'] },
      { key: 'status',               label: 'Status',                    type: 'select',   required: true,
        options: ['Pendente', 'Notificado', 'Renovado', 'Vencido'] },
    ],
  },
  {
    slug: 'pesquisa-falecidos',
    icon: Search,
    title: 'Pesquisa de Falecidos',
    desc: 'Sistema de busca por nome do falecido com localização no cemitério, datas e informações dos concessionários.',
    fields: [
      { key: 'nomeFalecido',     label: 'Nome do Falecido',          type: 'text',     required: true },
      { key: 'dataFalecimento',  label: 'Data de Falecimento',       type: 'date' },
      { key: 'cemiterio',        label: 'Cemitério',                 type: 'text' },
      { key: 'quadra',           label: 'Quadra',                    type: 'text' },
      { key: 'numero',           label: 'Número da Sepultura',       type: 'text' },
      { key: 'concessionario',   label: 'Concessionário',            type: 'text' },
      { key: 'observacao',       label: 'Informações Adicionais',    type: 'textarea', span: true },
    ],
  },
  {
    slug: 'indicadores-relatorios',
    icon: BarChart3,
    title: 'Indicadores e Relatórios',
    desc: 'Relatórios de ocupação, projeção de demanda, óbitos por faixa etária e comparativos históricos para planejamento.',
    fields: [
      { key: 'indicador',        label: 'Indicador',                 type: 'text',     required: true },
      { key: 'valor',            label: 'Valor',                     type: 'number',   required: true },
      { key: 'unidade',          label: 'Unidade',                   type: 'text' },
      { key: 'mesReferencia',    label: 'Mês de Referência',         type: 'text',     required: true },
      { key: 'cemiterio',        label: 'Cemitério',                 type: 'text' },
      { key: 'meta',             label: 'Meta',                      type: 'number' },
      { key: 'observacao',       label: 'Observação',                type: 'textarea', span: true },
    ],
  },
] as const

type Feature = typeof FEATURES[number]

const INDICATORS = [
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
]

// ── Component ─────────────────────────────────────────────────
export default function CemiterioApp() {
  const { user } = useAuth()
  const MID = user?.municipioId ?? '11111111-0000-0000-0000-000000000001'

  const [crudAberto, setCrudAberto] = useState<Feature | null>(null)
  const [moduleStats, setModuleStats] = useState<Record<string, number>>({})

  useEffect(() => {
    moduloApi.stats(MID, 'cemiterio').then(setModuleStats).catch(() => {})
  }, [MID])

  // ── CRUD view ─────────────────────────────────────────────
  if (crudAberto) {
    return (
      <ModuloCrud
        modulo="cemiterio"
        funcionalidade={crudAberto.slug}
        titulo={crudAberto.title}
        accentColor="text-slate-600"
        accentBg="bg-slate-100"
        fields={crudAberto.fields as never}
        icon={crudAberto.icon}
        onClose={() => {
          setCrudAberto(null)
          moduloApi.stats(MID, 'cemiterio').then(setModuleStats).catch(() => {})
        }}
      />
    )
  }

  // ── Landing page ──────────────────────────────────────────
  return (
    <div className="space-y-5">

      {/* Banner */}
      <div className="relative overflow-hidden rounded-2xl text-white">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=80" alt="" role="presentation" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-600 to-slate-800 opacity-80" />
        <div className="relative z-10 p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 border border-white/25">
              <Flower2 size={24} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold leading-tight">Gestão de Cemitérios Municipais</h1>
              <p className="text-white/70 text-sm mt-1 leading-relaxed max-w-2xl">
                Gerencie jazigos, concessões, registros de sepultamento e exumações. Digitalize o arquivo mortuário e ofereça transparência às famílias com uma plataforma moderna e humanizada.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            {[
              { label: 'Sepultamentos',      value: String(moduleStats['registro-sepultamentos'] ?? 0),  sub: 'registros' },
              { label: 'Concessões',         value: String(moduleStats['concessoes-contratos']   ?? 0),  sub: 'contratos' },
              { label: 'Sepulturas mapeadas',value: String(moduleStats['mapa-sepulturas']        ?? 0),  sub: 'cadastros' },
              { label: 'Agendamentos',       value: String(moduleStats['agendamento-servicos']   ?? 0),  sub: 'serviços' },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-xl p-3.5 border border-white/15">
                <p className="text-2xl font-extrabold leading-none tracking-tight">{s.value}</p>
                <p className="text-white/75 text-xs mt-1.5 leading-snug font-medium">{s.label}</p>
                <p className="text-white/45 text-xs mt-0.5">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feature grid */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Subfuncionalidades do módulo</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {FEATURES.map(f => {
            const FIcon = f.icon
            const count = moduleStats[f.slug]
            return (
              <button
                key={f.slug}
                onClick={() => setCrudAberto(f as Feature)}
                className="text-left bg-white border border-slate-100 rounded-xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-150">
                  <FIcon size={18} className="text-slate-600" />
                </div>
                <h3 className="font-semibold text-slate-800 text-sm leading-snug mb-1.5">{f.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{f.desc}</p>
                <div className="mt-3 flex items-center gap-1.5">
                  <ArrowRight size={11} className="text-slate-600" />
                  <span className="text-[11px] text-slate-600 font-medium">
                    {count !== undefined ? `${count} registro${count !== 1 ? 's' : ''}` : 'Acessar'}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Indicators */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center">
            <CheckCircle size={13} className="text-slate-600" />
          </div>
          <h2 className="text-sm font-semibold text-slate-700">Indicadores monitorados</h2>
          <span className="ml-auto text-xs text-slate-400">{INDICATORS.length} indicadores</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {INDICATORS.map(ind => (
            <div key={ind} className="flex items-start gap-2.5">
              <CheckCircle size={13} className="text-slate-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-slate-600 leading-snug">{ind}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
