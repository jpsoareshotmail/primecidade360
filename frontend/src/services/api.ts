import axios from 'axios'
import type {
  LoginRequest,
  LoginResponse,
  DashboardSummary,
  IndicadorCategoriaResponse,
  ValorIndicadorResponse,
  ObraResponse,
  DenunciaRequest,
  DenunciaResponse,
  ContratoResponse,
  DespesaResponse,
  ReceitaResponse,
  NoticiaResponse,
  StatusObra,
  RegistroModulo,
  RegistroModuloRequest,
} from '../types'

// ============================================================
// Mock data para quando o backend não está disponível
// ============================================================
const MUNICIPIO_ID = '11111111-0000-0000-0000-000000000001'

// Axios instance
const api = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('primecidade360_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('primecidade360_token')
      localStorage.removeItem('primecidade360_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ============================================================
// Mock data
// ============================================================
const mockDashboard: DashboardSummary = {
  totalObras: 10,
  obrasEmExecucao: 4,
  obrasConcluidas: 4,
  obrasParalisadas: 1,
  percentualObrasConcluidas: 40.0,
  totalContratos: 10,
  valorTotalContratos: 41820000,
  totalDenuncias: 15,
  denunciasAbertas: 6,
  denunciasEmAndamento: 3,
  denunciasResolvidas: 3,
  receitaMes: 46850000,
  despesaMes: 14555200,
  indicadoresAcimaMetа: 8,
  totalMunicipes: 0,
  totalEmpresas: 0,
  totalImoveis: 0,
  impostosEmpresaPendentes: 0,
  impostosEmpresaPagos: 0,
  impostosEmpresaSomaPendente: 0,
  impostosEmpresaSomaPaga: 0,
  nomeMunicipio: 'Porto Estrela',
  estadoMunicipio: 'MG',
}

const mockObras: ObraResponse[] = [
  { id: '1', titulo: 'Recapeamento da Av. Bady Bassitt', descricao: 'Recapeamento asfáltico com drenagem pluvial', categoria: 'Pavimentação', valorContrato: 2850000, valorExecutado: 2850000, percentualExecucao: 100, dataInicio: '2023-03-01', dataPrevistaFim: '2023-09-30', dataConclusao: '2023-10-05', status: 'CONCLUIDA', latitude: -20.815, longitude: -49.376, responsavel: 'Eng. Carlos Menezes', bairroNome: 'Centro', bairroId: '1', criadoEm: '2023-01-10T10:00:00' },
  { id: '2', titulo: 'Construção UBS Boa Vista', descricao: 'Construção de nova UBS com 12 consultórios', categoria: 'Saúde', valorContrato: 4200000, valorExecutado: 3150000, percentualExecucao: 75, dataInicio: '2024-01-15', dataPrevistaFim: '2024-12-31', dataConclusao: null, status: 'EM_EXECUCAO', latitude: -20.805, longitude: -49.363, responsavel: 'Arq. Fernanda Lima', bairroNome: 'Boa Vista', bairroId: '2', criadoEm: '2023-12-01T10:00:00' },
  { id: '3', titulo: 'Revitalização Praça Vila São Pedro', descricao: 'Revitalização completa da praça central', categoria: 'Lazer', valorContrato: 680000, valorExecutado: 544000, percentualExecucao: 80, dataInicio: '2024-03-01', dataPrevistaFim: '2024-07-31', dataConclusao: null, status: 'EM_EXECUCAO', latitude: -20.8295, longitude: -49.3905, responsavel: 'Arq. Paulo Rodrigues', bairroNome: 'Vila São Pedro', bairroId: '3', criadoEm: '2024-02-01T10:00:00' },
  { id: '4', titulo: 'EMEF Jardim Paulista - Ampliação', descricao: 'Construção de 8 novas salas de aula', categoria: 'Educação', valorContrato: 3100000, valorExecutado: 310000, percentualExecucao: 10, dataInicio: '2024-06-01', dataPrevistaFim: '2025-06-30', dataConclusao: null, status: 'EM_EXECUCAO', latitude: -20.8455, longitude: -49.3685, responsavel: 'Eng. Roberto Santos', bairroNome: 'Jardim Paulista', bairroId: '4', criadoEm: '2024-05-01T10:00:00' },
  { id: '5', titulo: 'Câmeras de Segurança Redentora', descricao: 'Instalação de 45 câmeras de segurança', categoria: 'Segurança', valorContrato: 890000, valorExecutado: 890000, percentualExecucao: 100, dataInicio: '2023-09-01', dataPrevistaFim: '2024-01-31', dataConclusao: '2024-01-28', status: 'CONCLUIDA', latitude: -20.7985, longitude: -49.3825, responsavel: 'Tec. Marcos Vieira', bairroNome: 'Redentora', bairroId: '5', criadoEm: '2023-08-01T10:00:00' },
  { id: '6', titulo: 'Pavimentação Rua das Acácias', descricao: 'Pavimentação e calçamento de nova via', categoria: 'Pavimentação', valorContrato: 750000, valorExecutado: 0, percentualExecucao: 0, dataInicio: '2024-09-01', dataPrevistaFim: '2025-03-31', dataConclusao: null, status: 'PLANEJADA', latitude: -20.82, longitude: -49.37, responsavel: 'Eng. Ana Costa', bairroNome: null, bairroId: null, criadoEm: '2024-08-01T10:00:00' },
  { id: '7', titulo: 'Modernização Iluminação Pública Centro', descricao: 'Substituição de 1.200 luminárias por LED', categoria: 'Iluminação', valorContrato: 1850000, valorExecutado: 1850000, percentualExecucao: 100, dataInicio: '2022-11-01', dataPrevistaFim: '2023-04-30', dataConclusao: '2023-04-25', status: 'CONCLUIDA', latitude: -20.819, longitude: -49.375, responsavel: 'Eng. Lucia Ferreira', bairroNome: 'Centro', bairroId: '1', criadoEm: '2022-10-01T10:00:00' },
  { id: '8', titulo: 'Reforma Terminal Urbano Boa Vista', descricao: 'Reforma e modernização do terminal urbano', categoria: 'Transporte', valorContrato: 1200000, valorExecutado: 420000, percentualExecucao: 35, dataInicio: '2024-04-01', dataPrevistaFim: '2024-10-31', dataConclusao: null, status: 'PARALISADA', latitude: -20.8055, longitude: -49.3618, responsavel: 'Eng. Marcelo Pereira', bairroNome: 'Boa Vista', bairroId: '2', criadoEm: '2024-03-01T10:00:00' },
  { id: '9', titulo: 'Parque Linear Ribeirão Preto', descricao: 'Criação de parque linear com ciclovia', categoria: 'Meio Ambiente', valorContrato: 2400000, valorExecutado: 0, percentualExecucao: 0, dataInicio: '2025-01-01', dataPrevistaFim: '2026-01-31', dataConclusao: null, status: 'PLANEJADA', latitude: -20.8305, longitude: -49.3898, responsavel: 'Arq. Claudia Souza', bairroNome: 'Vila São Pedro', bairroId: '3', criadoEm: '2024-10-01T10:00:00' },
  { id: '10', titulo: 'Centro de Referência de Assistência Social', descricao: 'Construção do CRAS Jardim Paulista', categoria: 'Assistência Social', valorContrato: 1600000, valorExecutado: 1600000, percentualExecucao: 100, dataInicio: '2023-05-01', dataPrevistaFim: '2023-12-31', dataConclusao: '2024-01-10', status: 'CONCLUIDA', latitude: -20.8458, longitude: -49.3682, responsavel: 'Arq. Patricia Lima', bairroNome: 'Jardim Paulista', bairroId: '4', criadoEm: '2023-04-01T10:00:00' },
]

const mockDenuncias: DenunciaResponse[] = [
  { id: '1', protocolo: 'DEN-2025-0001', titulo: 'Buraco na Rua XV de Novembro', descricao: 'Grande buraco na calçada próximo ao número 452', categoria: 'Pavimentação', status: 'RESOLVIDA', prioridade: 'ALTA', fotoUrl: null, latitude: -20.8195, longitude: -49.3748, nomeCidadao: 'Maria Santos', emailCidadao: 'maria.santos@email.com', bairroNome: 'Centro', bairroId: '1', criadoEm: '2025-01-15T09:30:00', atualizadoEm: '2025-01-22T16:00:00', atualizacoes: null },
  { id: '2', protocolo: 'DEN-2025-0002', titulo: 'Lâmpada queimada - Rua das Palmeiras', descricao: 'Lâmpada apagada há mais de 3 semanas', categoria: 'Iluminação', status: 'RESOLVIDA', prioridade: 'MEDIA', fotoUrl: null, latitude: -20.806, longitude: -49.3625, nomeCidadao: 'João Oliveira', emailCidadao: 'joao@email.com', bairroNome: 'Boa Vista', bairroId: '2', criadoEm: '2025-01-20T14:15:00', atualizadoEm: '2025-01-25T15:00:00', atualizacoes: null },
  { id: '3', protocolo: 'DEN-2025-0003', titulo: 'Descarte irregular de lixo', descricao: 'Terreno baldio sendo usado como depósito irregular', categoria: 'Meio Ambiente', status: 'EM_ANDAMENTO', prioridade: 'ALTA', fotoUrl: null, latitude: -20.8308, longitude: -49.3902, nomeCidadao: 'Carlos Ferreira', emailCidadao: 'carlos@email.com', bairroNome: 'Vila São Pedro', bairroId: '3', criadoEm: '2025-02-03T11:00:00', atualizadoEm: '2025-02-10T14:00:00', atualizacoes: null },
  { id: '4', protocolo: 'DEN-2025-0004', titulo: 'Falta de médico na UBS Jardim Paulista', descricao: 'A UBS está sem médico clínico há duas semanas', categoria: 'Saúde', status: 'EM_ANALISE', prioridade: 'URGENTE', fotoUrl: null, latitude: -20.845, longitude: -49.368, nomeCidadao: 'Ana Costa', emailCidadao: 'ana@email.com', bairroNome: 'Jardim Paulista', bairroId: '4', criadoEm: '2025-02-10T08:45:00', atualizadoEm: '2025-02-11T09:00:00', atualizacoes: null },
  { id: '5', protocolo: 'DEN-2025-0005', titulo: 'Semáforo com defeito - Av. Redentora', descricao: 'Semáforo piscando em amarelo há 5 dias', categoria: 'Trânsito', status: 'ABERTA', prioridade: 'ALTA', fotoUrl: null, latitude: -20.799, longitude: -49.383, nomeCidadao: 'Pedro Alves', emailCidadao: 'pedro@email.com', bairroNome: 'Redentora', bairroId: '5', criadoEm: '2025-02-15T16:20:00', atualizadoEm: '2025-02-15T16:20:00', atualizacoes: null },
  { id: '8', protocolo: 'DEN-2025-0008', titulo: 'Árvore com risco de queda', descricao: 'Árvore de grande porte com galhos secos apresenta risco', categoria: 'Meio Ambiente', status: 'ABERTA', prioridade: 'URGENTE', fotoUrl: null, latitude: -20.8295, longitude: -49.3892, nomeCidadao: 'Fernanda Souza', emailCidadao: 'fernanda@email.com', bairroNome: 'Vila São Pedro', bairroId: '3', criadoEm: '2025-03-05T09:00:00', atualizadoEm: '2025-03-05T09:00:00', atualizacoes: null },
]

const mockContratos: ContratoResponse[] = [
  { id: '1', numero: 'CT-001/2024', objeto: 'Fornecimento de medicamentos para rede pública', fornecedorNome: 'Distribuidora Saúde SP Ltda', fornecedorCnpj: '12.345.678/0001-99', valor: 3500000, dataAssinatura: '2024-01-15', dataInicio: '2024-02-01', dataFim: '2025-01-31', modalidade: 'Pregão Eletrônico', status: 'VIGENTE', linkDocumento: null, criadoEm: '2024-01-15T10:00:00' },
  { id: '2', numero: 'CT-002/2024', objeto: 'Manutenção e conservação de vias públicas', fornecedorNome: 'Construtora Viasul Ltda', fornecedorCnpj: '23.456.789/0001-88', valor: 8200000, dataAssinatura: '2024-01-20', dataInicio: '2024-02-01', dataFim: '2024-12-31', modalidade: 'Concorrência Pública', status: 'VIGENTE', linkDocumento: null, criadoEm: '2024-01-20T10:00:00' },
  { id: '3', numero: 'CT-003/2024', objeto: 'Serviços de coleta e transporte de resíduos sólidos', fornecedorNome: 'Limpeza Urbana do Interior S.A.', fornecedorCnpj: '34.567.890/0001-77', valor: 12000000, dataAssinatura: '2024-02-01', dataInicio: '2024-03-01', dataFim: '2026-02-28', modalidade: 'Tomada de Preços', status: 'VIGENTE', linkDocumento: null, criadoEm: '2024-02-01T10:00:00' },
  { id: '4', numero: 'CT-004/2024', objeto: 'Construção da UBS Boa Vista', fornecedorNome: 'Construtora Nova Vida Ltda', fornecedorCnpj: '45.678.901/0001-66', valor: 4200000, dataAssinatura: '2023-12-10', dataInicio: '2024-01-15', dataFim: '2024-12-31', modalidade: 'Concorrência Pública', status: 'VIGENTE', linkDocumento: null, criadoEm: '2023-12-10T10:00:00' },
  { id: '5', numero: 'CT-005/2024', objeto: 'Fornecimento de merenda escolar', fornecedorNome: 'Cooperativa Agro SP', fornecedorCnpj: '56.789.012/0001-55', valor: 5600000, dataAssinatura: '2024-02-15', dataInicio: '2024-03-01', dataFim: '2025-02-28', modalidade: 'Pregão Eletrônico', status: 'VIGENTE', linkDocumento: null, criadoEm: '2024-02-15T10:00:00' },
]

const mockDespesas: DespesaResponse[] = [
  { id: '1', descricao: 'Pagamento de salários e encargos - Saúde Abril/2025', categoria: 'Pessoal', valor: 4200000, dataDespesa: '2025-04-30', credor: 'Servidores Municipais', numeroEmpenho: '2025-EMP-001', fonteRecurso: 'Tesouro Municipal', criadoEm: '2025-04-30T10:00:00' },
  { id: '2', descricao: 'Aquisição de medicamentos - Estoque UBSs', categoria: 'Saúde', valor: 285000, dataDespesa: '2025-04-15', credor: 'Distribuidora Saúde SP Ltda', numeroEmpenho: '2025-EMP-002', fonteRecurso: 'SUS/Federal', criadoEm: '2025-04-15T10:00:00' },
  { id: '3', descricao: 'Serviços de coleta de lixo - Abril/2025', categoria: 'Limpeza Urbana', valor: 980000, dataDespesa: '2025-04-30', credor: 'Limpeza Urbana do Interior S.A.', numeroEmpenho: '2025-EMP-003', fonteRecurso: 'Tesouro Municipal', criadoEm: '2025-04-30T10:00:00' },
  { id: '4', descricao: 'Merenda escolar - Abril/2025', categoria: 'Educação', valor: 460000, dataDespesa: '2025-04-25', credor: 'Cooperativa Agro SP', numeroEmpenho: '2025-EMP-004', fonteRecurso: 'FNDE/Federal', criadoEm: '2025-04-25T10:00:00' },
  { id: '5', descricao: 'Combustível frota municipal - Abril/2025', categoria: 'Transporte', valor: 125000, dataDespesa: '2025-04-20', credor: 'Petrobras Distribuidora', numeroEmpenho: '2025-EMP-005', fonteRecurso: 'Tesouro Municipal', criadoEm: '2025-04-20T10:00:00' },
]

const mockReceitas: ReceitaResponse[] = [
  { id: '1', descricao: 'IPTU - Arrecadação Abril/2025', categoria: 'IPTU', valor: 4850000, dataReceita: '2025-04-30', fonte: 'Tributos Municipais', criadoEm: '2025-04-30T10:00:00' },
  { id: '2', descricao: 'ISS - Imposto sobre Serviços Março/2025', categoria: 'ISS', valor: 3200000, dataReceita: '2025-03-31', fonte: 'Tributos Municipais', criadoEm: '2025-03-31T10:00:00' },
  { id: '3', descricao: 'FPM - Fundo de Participação dos Municípios Abril', categoria: 'Transferências Federais', valor: 12500000, dataReceita: '2025-04-15', fonte: 'União/STN', criadoEm: '2025-04-15T10:00:00' },
  { id: '4', descricao: 'ICMS - Quota-parte Estadual Março/2025', categoria: 'Transferências Estaduais', valor: 8300000, dataReceita: '2025-03-25', fonte: 'Estado de SP/SEFAZ', criadoEm: '2025-03-25T10:00:00' },
  { id: '5', descricao: 'SUS - Transferências do Sistema Único de Saúde', categoria: 'Transferências Federais', valor: 5600000, dataReceita: '2025-04-10', fonte: 'Ministério da Saúde', criadoEm: '2025-04-10T10:00:00' },
]

const mockNoticias: NoticiaResponse[] = [
  { id: '1', titulo: 'Nova UBS do Boa Vista terá 12 consultórios e atendimento 24h', resumo: 'A nova Unidade Básica de Saúde do bairro Boa Vista está com 75% das obras concluídas.', conteudo: 'A construção da nova UBS avança...', imagemUrl: null, publicado: true, dataPublicacao: '2025-04-20T10:00:00', categoria: 'Saúde', criadoEm: '2025-04-20T10:00:00' },
  { id: '2', titulo: 'Prefeitura lança programa de câmeras em 50 bairros até 2025', resumo: 'O programa Olhos da Cidade prevê a instalação de mais de 500 câmeras de segurança.', conteudo: 'O prefeito anunciou...', imagemUrl: null, publicado: true, dataPublicacao: '2025-04-15T09:00:00', categoria: 'Segurança', criadoEm: '2025-04-15T09:00:00' },
  { id: '3', titulo: 'IDEB municipal sobe para 6,4 e supera média estadual', resumo: 'Porto Estrela atingiu nota 6,4 no IDEB 2024, acima da média estadual.', conteudo: 'Os resultados do IDEB...', imagemUrl: null, publicado: true, dataPublicacao: '2025-04-10T14:00:00', categoria: 'Educação', criadoEm: '2025-04-10T14:00:00' },
  { id: '4', titulo: 'Coleta seletiva chega a 90% dos bairros da cidade', resumo: 'O programa de coleta seletiva expandiu para novos bairros e agora atende 90% da população.', conteudo: 'O programa de coleta seletiva...', imagemUrl: null, publicado: true, dataPublicacao: '2025-04-05T11:00:00', categoria: 'Meio Ambiente', criadoEm: '2025-04-05T11:00:00' },
  { id: '5', titulo: 'Prefeitura abre licitação para novo Parque Linear no Ribeirão', resumo: 'O projeto do Parque Linear irá revitalizar 4,5 km de margem do córrego.', conteudo: 'A Prefeitura abriu processo licitatório...', imagemUrl: null, publicado: true, dataPublicacao: '2025-03-28T16:00:00', categoria: 'Meio Ambiente', criadoEm: '2025-03-28T16:00:00' },
]

export const mockIndicadores: IndicadorCategoriaResponse[] = [
  {
    categoriaId: '1', categoriaNome: 'SAUDE', categoriaIcone: 'Heart', categoriaCor: '#ef4444',
    totalIndicadores: 4, indicadoresAcimaMetа: 2,
    indicadores: [
      { id: '1', nome: 'Taxa de Cobertura da Atenção Básica', descricao: 'Percentual da população coberta por UBSs', unidadeMedida: '%', metaValor: 95, metaAno: 2024, fonte: 'Secretaria de Saúde', periodicidade: 'MENSAL', categoriaNome: 'SAUDE', categoriaIcone: 'Heart', categoriaCor: '#ef4444', ultimoValor: 93.8, ultimaDataReferencia: '2025-04-01', variacaoPercentual: 0.43, acimaMetа: false },
      { id: '3', nome: 'Taxa de Vacinação Infantil', descricao: 'Percentual de crianças com vacinação em dia', unidadeMedida: '%', metaValor: 98, metaAno: 2024, fonte: 'DATASUS', periodicidade: 'MENSAL', categoriaNome: 'SAUDE', categoriaIcone: 'Heart', categoriaCor: '#ef4444', ultimoValor: 97.9, ultimaDataReferencia: '2025-04-01', variacaoPercentual: 0.10, acimaMetа: false },
      { id: '2', nome: 'Tempo Médio de Espera UPA', descricao: 'Tempo médio de espera no pronto-atendimento', unidadeMedida: 'minutos', metaValor: 30, metaAno: 2024, fonte: 'Secretaria de Saúde', periodicidade: 'MENSAL', categoriaNome: 'SAUDE', categoriaIcone: 'Heart', categoriaCor: '#ef4444', ultimoValor: 28, ultimaDataReferencia: '2025-04-01', variacaoPercentual: -3.45, acimaMetа: true },
      { id: '4', nome: 'Leitos por 1000 Habitantes', descricao: 'Número de leitos hospitalares por 1000 hab.', unidadeMedida: 'leitos/1000hab', metaValor: 3.5, metaAno: 2024, fonte: 'CNES/MS', periodicidade: 'TRIMESTRAL', categoriaNome: 'SAUDE', categoriaIcone: 'Heart', categoriaCor: '#ef4444', ultimoValor: 3.8, ultimaDataReferencia: '2025-01-01', variacaoPercentual: 2.70, acimaMetа: true },
    ]
  },
  {
    categoriaId: '2', categoriaNome: 'EDUCACAO', categoriaIcone: 'GraduationCap', categoriaCor: '#3b82f6',
    totalIndicadores: 4, indicadoresAcimaMetа: 2,
    indicadores: [
      { id: '5', nome: 'Taxa de Matrícula na Educação Básica', descricao: 'Percentual de crianças em idade escolar matriculadas', unidadeMedida: '%', metaValor: 99, metaAno: 2024, fonte: 'INEP', periodicidade: 'ANUAL', categoriaNome: 'EDUCACAO', categoriaIcone: 'GraduationCap', categoriaCor: '#3b82f6', ultimoValor: 98.5, ultimaDataReferencia: '2024-01-01', variacaoPercentual: 0.51, acimaMetа: false },
      { id: '6', nome: 'IDEB Municipal', descricao: 'Índice de Desenvolvimento da Educação Básica', unidadeMedida: 'pontos', metaValor: 7, metaAno: 2024, fonte: 'INEP', periodicidade: 'ANUAL', categoriaNome: 'EDUCACAO', categoriaIcone: 'GraduationCap', categoriaCor: '#3b82f6', ultimoValor: 6.4, ultimaDataReferencia: '2024-01-01', variacaoPercentual: 4.92, acimaMetа: false },
      { id: '7', nome: 'Taxa de Evasão Escolar', descricao: 'Percentual de alunos que abandonam a escola', unidadeMedida: '%', metaValor: 2, metaAno: 2024, fonte: 'INEP', periodicidade: 'ANUAL', categoriaNome: 'EDUCACAO', categoriaIcone: 'GraduationCap', categoriaCor: '#3b82f6', ultimoValor: 1.8, ultimaDataReferencia: '2024-01-01', variacaoPercentual: -5.26, acimaMetа: true },
      { id: '8', nome: 'Alunos por Professor', descricao: 'Razão média de alunos por professor', unidadeMedida: 'alunos', metaValor: 20, metaAno: 2024, fonte: 'Secretaria de Educação', periodicidade: 'TRIMESTRAL', categoriaNome: 'EDUCACAO', categoriaIcone: 'GraduationCap', categoriaCor: '#3b82f6', ultimoValor: 19.5, ultimaDataReferencia: '2025-01-01', variacaoPercentual: -1.27, acimaMetа: true },
    ]
  },
  {
    categoriaId: '3', categoriaNome: 'SEGURANCA', categoriaIcone: 'Shield', categoriaCor: '#f59e0b',
    totalIndicadores: 3, indicadoresAcimaMetа: 1,
    indicadores: [
      { id: '9', nome: 'Taxa de Homicídios', descricao: 'Homicídios por 100.000 habitantes', unidadeMedida: '/100k hab', metaValor: 8, metaAno: 2024, fonte: 'SSP/SP', periodicidade: 'MENSAL', categoriaNome: 'SEGURANCA', categoriaIcone: 'Shield', categoriaCor: '#f59e0b', ultimoValor: 8.7, ultimaDataReferencia: '2025-04-01', variacaoPercentual: -3.33, acimaMetа: false },
      { id: '10', nome: 'Furtos e Roubos', descricao: 'Ocorrências de furto e roubo registradas', unidadeMedida: 'ocorrências', metaValor: 200, metaAno: 2024, fonte: 'SSP/SP', periodicidade: 'MENSAL', categoriaNome: 'SEGURANCA', categoriaIcone: 'Shield', categoriaCor: '#f59e0b', ultimoValor: 218, ultimaDataReferencia: '2025-04-01', variacaoPercentual: -2.24, acimaMetа: false },
      { id: '11', nome: 'Tempo Resposta PM', descricao: 'Tempo médio de resposta da PM em minutos', unidadeMedida: 'minutos', metaValor: 8, metaAno: 2024, fonte: 'PMESP', periodicidade: 'MENSAL', categoriaNome: 'SEGURANCA', categoriaIcone: 'Shield', categoriaCor: '#f59e0b', ultimoValor: 7.5, ultimaDataReferencia: '2025-04-01', variacaoPercentual: -2.60, acimaMetа: true },
    ]
  },
  {
    categoriaId: '4', categoriaNome: 'FINANCAS', categoriaIcone: 'DollarSign', categoriaCor: '#10b981',
    totalIndicadores: 4, indicadoresAcimaMetа: 2,
    indicadores: [
      { id: '12', nome: 'Receita Corrente Líquida', descricao: 'Receita corrente líquida mensal', unidadeMedida: 'R$', metaValor: 85000000, metaAno: 2024, fonte: 'Secretaria de Finanças', periodicidade: 'MENSAL', categoriaNome: 'FINANCAS', categoriaIcone: 'DollarSign', categoriaCor: '#10b981', ultimoValor: 87200000, ultimaDataReferencia: '2025-04-01', variacaoPercentual: 1.80, acimaMetа: true },
      { id: '13', nome: 'Percentual Execução Orçamentária', descricao: 'Percentual do orçamento executado', unidadeMedida: '%', metaValor: 90, metaAno: 2024, fonte: 'Secretaria de Finanças', periodicidade: 'MENSAL', categoriaNome: 'FINANCAS', categoriaIcone: 'DollarSign', categoriaCor: '#10b981', ultimoValor: 39.8, ultimaDataReferencia: '2025-04-01', variacaoPercentual: 26.75, acimaMetа: false },
      { id: '14', nome: 'Índice de Endividamento', descricao: 'Relação dívida/receita corrente', unidadeMedida: '%', metaValor: 30, metaAno: 2024, fonte: 'TCE-SP', periodicidade: 'TRIMESTRAL', categoriaNome: 'FINANCAS', categoriaIcone: 'DollarSign', categoriaCor: '#10b981', ultimoValor: 22.5, ultimaDataReferencia: '2025-01-01', variacaoPercentual: -2.17, acimaMetа: true },
      { id: '15', nome: 'Arrecadação de IPTU', descricao: 'Arrecadação mensal de IPTU', unidadeMedida: 'R$', metaValor: 5000000, metaAno: 2024, fonte: 'Secretaria de Finanças', periodicidade: 'MENSAL', categoriaNome: 'FINANCAS', categoriaIcone: 'DollarSign', categoriaCor: '#10b981', ultimoValor: 4850000, ultimaDataReferencia: '2025-04-01', variacaoPercentual: -2.47, acimaMetа: false },
    ]
  },
  {
    categoriaId: '5', categoriaNome: 'INFRAESTRUTURA', categoriaIcone: 'Building2', categoriaCor: '#8b5cf6',
    totalIndicadores: 3, indicadoresAcimaMetа: 2,
    indicadores: [
      { id: '16', nome: 'Cobertura de Asfalto', descricao: 'Percentual de vias asfaltadas', unidadeMedida: '%', metaValor: 92, metaAno: 2024, fonte: 'Secretaria de Obras', periodicidade: 'TRIMESTRAL', categoriaNome: 'INFRAESTRUTURA', categoriaIcone: 'Building2', categoriaCor: '#8b5cf6', ultimoValor: 89.5, ultimaDataReferencia: '2025-01-01', variacaoPercentual: 1.13, acimaMetа: false },
      { id: '17', nome: 'Cobertura de Esgoto', descricao: 'Percentual de domicílios com esgoto tratado', unidadeMedida: '%', metaValor: 98, metaAno: 2024, fonte: 'SEMAE', periodicidade: 'TRIMESTRAL', categoriaNome: 'INFRAESTRUTURA', categoriaIcone: 'Building2', categoriaCor: '#8b5cf6', ultimoValor: 98.2, ultimaDataReferencia: '2025-01-01', variacaoPercentual: 0.20, acimaMetа: true },
      { id: '18', nome: 'Iluminação Pública LED', descricao: 'Percentual de pontos com lâmpadas LED', unidadeMedida: '%', metaValor: 80, metaAno: 2024, fonte: 'Secretaria de Obras', periodicidade: 'MENSAL', categoriaNome: 'INFRAESTRUTURA', categoriaIcone: 'Building2', categoriaCor: '#8b5cf6', ultimoValor: 85.3, ultimaDataReferencia: '2025-04-01', variacaoPercentual: 0.71, acimaMetа: true },
    ]
  },
  {
    categoriaId: '6', categoriaNome: 'MEIO_AMBIENTE', categoriaIcone: 'Leaf', categoriaCor: '#22c55e',
    totalIndicadores: 3, indicadoresAcimaMetа: 1,
    indicadores: [
      { id: '19', nome: 'Cobertura de Coleta Seletiva', descricao: 'Percentual de bairros com coleta seletiva', unidadeMedida: '%', metaValor: 100, metaAno: 2024, fonte: 'SEMMA', periodicidade: 'MENSAL', categoriaNome: 'MEIO_AMBIENTE', categoriaIcone: 'Leaf', categoriaCor: '#22c55e', ultimoValor: 90.2, ultimaDataReferencia: '2025-04-01', variacaoPercentual: 1.35, acimaMetа: false },
      { id: '20', nome: 'Área Verde per capita', descricao: 'Metros quadrados de área verde por habitante', unidadeMedida: 'm²/hab', metaValor: 15, metaAno: 2024, fonte: 'SEMMA', periodicidade: 'ANUAL', categoriaNome: 'MEIO_AMBIENTE', categoriaIcone: 'Leaf', categoriaCor: '#22c55e', ultimoValor: 16.2, ultimaDataReferencia: '2024-01-01', variacaoPercentual: 2.53, acimaMetа: true },
      { id: '21', nome: 'Índice de Qualidade do Ar', descricao: 'Índice médio de qualidade do ar (IQAr)', unidadeMedida: 'IQAr', metaValor: 50, metaAno: 2024, fonte: 'CETESB', periodicidade: 'MENSAL', categoriaNome: 'MEIO_AMBIENTE', categoriaIcone: 'Leaf', categoriaCor: '#22c55e', ultimoValor: 42, ultimaDataReferencia: '2025-04-01', variacaoPercentual: -4.55, acimaMetа: true },
    ]
  },
]

// ============================================================
// Funções utilitárias de fallback
// ============================================================
async function fetchWithFallback<T>(apiCall: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await apiCall()
  } catch {
    return fallback
  }
}

// ============================================================
// API functions
// ============================================================
export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    // Mock login para demo
    if (data.email === 'admin@primecidade360.com.br' && data.senha === 'admin@123') {
      return {
        token: 'mock-jwt-token-admin',
        tipo: 'Bearer',
        usuarioId: '22222222-0000-0000-0000-000000000001',
        nome: 'Administrador do Sistema',
        email: data.email,
        perfil: 'ADMIN',
        expiracaoMs: 86400000,
        municipioId: MUNICIPIO_ID,
      }
    }
    const response = await api.post<LoginResponse>('/auth/login', data)
    return response.data
  },
}

export const dashboardApi = {
  getSummary: (municipioId = MUNICIPIO_ID) =>
    fetchWithFallback(
      async () => (await api.get<DashboardSummary>(`/dashboard/summary?municipioId=${municipioId}`)).data,
      mockDashboard
    ),
  getIndicadores: (municipioId = MUNICIPIO_ID) =>
    fetchWithFallback(
      async () => (await api.get<IndicadorCategoriaResponse[]>(`/dashboard/indicadores?municipioId=${municipioId}`)).data,
      mockIndicadores
    ),
}

export const indicadorApi = {
  getPorCategoria: (municipioId: string) =>
    fetchWithFallback(
      async () => (await api.get<IndicadorCategoriaResponse[]>(`/indicadores/categorias?municipioId=${municipioId}`)).data,
      [] as IndicadorCategoriaResponse[]
    ),
  getHistorico: (id: string, municipioId: string, meses = 12) =>
    fetchWithFallback(
      async () => (await api.get<ValorIndicadorResponse[]>(`/indicadores/${id}/valores?municipioId=${municipioId}&meses=${meses}`)).data,
      [] as ValorIndicadorResponse[]
    ),
}

export function generateMockHistorico(indicadorId: string): ValorIndicadorResponse[] {
  const meses = ['2024-05-01', '2024-06-01', '2024-07-01', '2024-08-01', '2024-09-01', '2024-10-01', '2024-11-01', '2024-12-01', '2025-01-01', '2025-02-01', '2025-03-01', '2025-04-01']
  const baseVal = (parseInt(indicadorId) * 7 % 50) + 50
  return meses.map((data, i) => ({
    id: `${indicadorId}-${i}`,
    valor: parseFloat((baseVal + i * 0.5 + Math.random() * 2).toFixed(2)),
    dataReferencia: data,
    observacao: null,
    bairroNome: null,
  }))
}

export const obraApi = {
  getAll: (municipioId = MUNICIPIO_ID, status?: StatusObra) =>
    fetchWithFallback(
      async () => {
        const url = status
          ? `/obras?municipioId=${municipioId}&status=${status}`
          : `/obras?municipioId=${municipioId}`
        return (await api.get<ObraResponse[]>(url)).data
      },
      status ? mockObras.filter(o => o.status === status) : mockObras
    ),
  getById: (id: string) =>
    fetchWithFallback(
      async () => (await api.get<ObraResponse>(`/obras/${id}`)).data,
      mockObras.find(o => o.id === id) || mockObras[0]
    ),
}

export const denunciaApi = {
  create: async (data: DenunciaRequest): Promise<DenunciaResponse> => {
    try {
      const response = await api.post<DenunciaResponse>('/denuncias', data)
      return response.data
    } catch {
      const protocolo = `DEN-${new Date().getFullYear()}-${Math.floor(Math.random() * 90000 + 10000)}`
      return {
        id: Math.random().toString(),
        protocolo,
        titulo: data.titulo,
        descricao: data.descricao,
        categoria: data.categoria || '',
        status: 'ABERTA',
        prioridade: 'MEDIA',
        fotoUrl: null,
        latitude: data.latitude || null,
        longitude: data.longitude || null,
        nomeCidadao: data.nomeCidadao || null,
        emailCidadao: data.emailCidadao || null,
        bairroNome: null,
        bairroId: null,
        criadoEm: new Date().toISOString(),
        atualizadoEm: new Date().toISOString(),
        atualizacoes: [{
          id: '1',
          statusAnterior: null,
          statusNovo: 'ABERTA',
          comentario: `Denúncia registrada com protocolo ${protocolo}`,
          criadoEm: new Date().toISOString(),
        }],
      }
    }
  },
  getByProtocolo: (protocolo: string) =>
    fetchWithFallback(
      async () => (await api.get<DenunciaResponse>(`/denuncias/${protocolo}`)).data,
      mockDenuncias.find(d => d.protocolo === protocolo) || null
    ),
  getAll: (municipioId = MUNICIPIO_ID) =>
    fetchWithFallback(
      async () => (await api.get<DenunciaResponse[]>(`/denuncias?municipioId=${municipioId}`)).data,
      mockDenuncias
    ),
}

export const transparenciaApi = {
  getContratos: (municipioId = MUNICIPIO_ID) =>
    fetchWithFallback(
      async () => (await api.get<ContratoResponse[]>(`/transparencia/contratos?municipioId=${municipioId}`)).data,
      mockContratos
    ),
  getDespesas: (municipioId = MUNICIPIO_ID) =>
    fetchWithFallback(
      async () => (await api.get<DespesaResponse[]>(`/transparencia/despesas?municipioId=${municipioId}`)).data,
      mockDespesas
    ),
  getReceitas: (municipioId = MUNICIPIO_ID) =>
    fetchWithFallback(
      async () => (await api.get<ReceitaResponse[]>(`/transparencia/receitas?municipioId=${municipioId}`)).data,
      mockReceitas
    ),
}

export const noticiaApi = {
  getAll: (municipioId = MUNICIPIO_ID) =>
    fetchWithFallback(
      async () => (await api.get<NoticiaResponse[]>(`/noticias?municipioId=${municipioId}`)).data,
      mockNoticias
    ),
}

export const moduloApi = {
  listar: (municipioId: string, modulo: string, funcionalidade: string) =>
    api.get<RegistroModulo[]>(
      `/modulos?municipioId=${municipioId}&modulo=${modulo}&funcionalidade=${funcionalidade}`
    ).then(r => r.data),

  stats: (municipioId: string, modulo: string): Promise<Record<string, number>> =>
    api.get<Record<string, number>>(
      `/modulos/stats?municipioId=${municipioId}&modulo=${modulo}`
    ).then(r => r.data).catch(() => ({})),

  criar: (data: RegistroModuloRequest) =>
    api.post<RegistroModulo>('/modulos', data).then(r => r.data),

  atualizar: (id: string, data: RegistroModuloRequest) =>
    api.put<RegistroModulo>(`/modulos/${id}`, data).then(r => r.data),

  remover: (id: string) =>
    api.delete(`/modulos/${id}`),
}

/** Baixa um CSV protegido: window.open não enviaria o token de acesso. */
export async function baixarCsv(url: string, nomeArquivo: string): Promise<void> {
  try {
    const { data } = await api.get<Blob>(url, { responseType: 'blob', timeout: 60000 })
    const href = URL.createObjectURL(data)
    const link = document.createElement('a')
    link.href = href
    link.download = nomeArquivo
    link.click()
    URL.revokeObjectURL(href)
  } catch {
    window.alert('Não foi possível baixar o arquivo. Tente novamente.')
  }
}

export default api
