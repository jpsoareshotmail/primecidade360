-- ============================================================
-- Seed: Prefeitura de Perdões - MG
-- Municipio ID: 428081cc-48fe-43d7-8f89-2f3ac5ce4ad9
-- ============================================================

INSERT INTO municipios (id, nome, estado, codigo_ibge, populacao)
VALUES ('428081cc-48fe-43d7-8f89-2f3ac5ce4ad9', 'Perdões', 'MG', '3149903', 22075)
ON CONFLICT DO NOTHING;

DO $$
DECLARE
  mid UUID := '428081cc-48fe-43d7-8f89-2f3ac5ce4ad9';

  -- Bairros
  b1 UUID := 'b0000001-0000-0000-0000-428081000001';
  b2 UUID := 'b0000001-0000-0000-0000-428081000002';
  b3 UUID := 'b0000001-0000-0000-0000-428081000003';
  b4 UUID := 'b0000001-0000-0000-0000-428081000004';
  b5 UUID := 'b0000001-0000-0000-0000-428081000005';

  -- Municipes
  m1 UUID := 'c0000001-0000-0000-0000-428081000001'; -- jenner
  m2 UUID := 'c0000001-0000-0000-0000-428081000002';
  m3 UUID := 'c0000001-0000-0000-0000-428081000003';
  m4 UUID := 'c0000001-0000-0000-0000-428081000004';
  m5 UUID := 'c0000001-0000-0000-0000-428081000005';
  m6 UUID := 'c0000001-0000-0000-0000-428081000006';
  m7 UUID := 'c0000001-0000-0000-0000-428081000007';
  m8 UUID := 'c0000001-0000-0000-0000-428081000008';

  -- Empresas
  e1 UUID := 'd0000001-0000-0000-0000-428081000001';
  e2 UUID := 'd0000001-0000-0000-0000-428081000002';
  e3 UUID := 'd0000001-0000-0000-0000-428081000003';
  e4 UUID := 'd0000001-0000-0000-0000-428081000004';

  -- Indicadores
  ind1 UUID := 'e0000001-0000-0000-0000-428081000001';
  ind2 UUID := 'e0000001-0000-0000-0000-428081000002';
  ind3 UUID := 'e0000001-0000-0000-0000-428081000003';
  ind4 UUID := 'e0000001-0000-0000-0000-428081000004';
  ind5 UUID := 'e0000001-0000-0000-0000-428081000005';
  ind6 UUID := 'e0000001-0000-0000-0000-428081000006';

BEGIN

-- ── Bairros ───────────────────────────────────────────────
INSERT INTO bairros (id, municipio_id, nome, populacao, area_km2, latitude, longitude)
VALUES
  (b1, mid, 'Centro',           8500,  4.2, -21.0830, -45.0920),
  (b2, mid, 'Jardim das Flores',4200,  3.8, -21.0780, -45.0870),
  (b3, mid, 'São Sebastião',    3800,  5.1, -21.0890, -45.0980),
  (b4, mid, 'Vila Operária',    2900,  3.5, -21.0850, -45.0840),
  (b5, mid, 'Bairro dos Lagos', 3100,  6.2, -21.0760, -45.1000)
ON CONFLICT (id) DO NOTHING;

-- ── Municipes ─────────────────────────────────────────────
INSERT INTO municipes (
  id, municipio_id, nome, cpf, data_nascimento, sexo, estado_civil,
  telefone, celular, email, logradouro, numero, bairro, cidade, uf,
  escolaridade, situacao_ocupacional, ativo
) VALUES
  (m1, mid, 'Jenner Soares', '123.456.789-00', '1973-05-17', 'Masculino', 'Casado',
   '(35) 3264-0000', '(35) 99999-0000', 'jenner.soares@gmail.com',
   'Rua Coronel Moraes', '100', 'Centro', 'Perdões', 'MG',
   'Superior Completo', 'Empregado', true),
  (m2, mid, 'Maria Aparecida Silva', '234.567.890-11', '1965-08-22', 'Feminino', 'Viúva',
   '(35) 3264-1111', '(35) 99888-1111', 'maria.aparecida@email.com',
   'Rua das Acácias', '45', 'Jardim das Flores', 'Perdões', 'MG',
   'Médio Completo', 'Aposentado', true),
  (m3, mid, 'João Pedro Oliveira', '345.678.901-22', '1982-03-10', 'Masculino', 'Solteiro',
   null, '(35) 99777-2222', 'joao.pedro@email.com',
   'Av. Getúlio Vargas', '320', 'Centro', 'Perdões', 'MG',
   'Superior Incompleto', 'Empregado', true),
  (m4, mid, 'Ana Luíza Costa', '456.789.012-33', '1990-11-05', 'Feminino', 'Casada',
   '(35) 3264-2222', '(35) 99666-3333', 'ana.luiza@email.com',
   'Rua Tiradentes', '78', 'São Sebastião', 'Perdões', 'MG',
   'Superior Completo', 'Empregado', true),
  (m5, mid, 'Carlos Roberto Mendes', '567.890.123-44', '1955-06-30', 'Masculino', 'Casado',
   '(35) 3264-3333', '(35) 99555-4444', 'carlos.mendes@email.com',
   'Rua Inconfidentes', '210', 'Vila Operária', 'Perdões', 'MG',
   'Fundamental Completo', 'Aposentado', true),
  (m6, mid, 'Patricia Ferreira Souza', '678.901.234-55', '1988-09-14', 'Feminino', 'Solteira',
   null, '(35) 99444-5555', 'patricia.souza@email.com',
   'Rua das Magnólias', '33', 'Jardim das Flores', 'Perdões', 'MG',
   'Superior Completo', 'Empregado', true),
  (m7, mid, 'Roberto Alves Lima', '789.012.345-66', '1970-01-28', 'Masculino', 'Divorciado',
   '(35) 3264-4444', '(35) 99333-6666', 'roberto.lima@email.com',
   'Rua Sete de Setembro', '155', 'Bairro dos Lagos', 'Perdões', 'MG',
   'Médio Completo', 'Autônomo', true),
  (m8, mid, 'Sandra Regina Vieira', '890.123.456-77', '1995-12-03', 'Feminino', 'Solteira',
   null, '(35) 99222-7777', 'sandra.vieira@email.com',
   'Av. Brasil', '500', 'Centro', 'Perdões', 'MG',
   'Superior Completo', 'Empregado', true)
ON CONFLICT (id) DO NOTHING;

-- ── Empresas ──────────────────────────────────────────────
INSERT INTO empresas (id, municipio_id, municipe_id, cnpj, razao_social, nome_fantasia, atividade, cnae, endereco, bairro, regime_tributario, iss_fixo_mensal, situacao, data_abertura)
VALUES
  (e1, mid, m1, '12.345.678/0001-01', 'Soares Tecnologia Ltda', 'TechPerdões', 'Desenvolvimento de software', '6201-5', 'Rua Coronel Moraes, 100, Sala 2', 'Centro', 'Simples Nacional', 350.00, 'Ativa', '2018-03-15'),
  (e2, mid, m3, '23.456.789/0001-02', 'Perdões Construções e Serviços Ltda', 'PerdConstrói', 'Construção civil', '4120-4', 'Av. Getúlio Vargas, 850', 'Centro', 'Lucro Presumido', 1200.00, 'Ativa', '2010-07-20'),
  (e3, mid, m4, '34.567.890/0001-03', 'Farmácia Popular Perdões ME', 'FarmaPopular', 'Comércio varejista de produtos farmacêuticos', '4771-7', 'Rua Tiradentes, 200', 'São Sebastião', 'MEI', 70.00, 'Ativa', '2020-01-10'),
  (e4, mid, m7, '45.678.901/0001-04', 'Restaurante Sabor Mineiro Ltda', 'Sabor Mineiro', 'Restaurantes e similares', '5611-2', 'Rua Sete de Setembro, 80', 'Bairro dos Lagos', 'Simples Nacional', 420.00, 'Ativa', '2015-05-12')
ON CONFLICT (id) DO NOTHING;

-- ── Imóveis ───────────────────────────────────────────────
INSERT INTO imoveis (municipio_id, municipe_id, empresa_id, inscricao, tipo, logradouro, numero, bairro, area_terreno, area_construida, valor_venal, aliquota_iptu, iptu_anual, taxa_iluminacao, situacao)
VALUES
  (mid, m1, null,  'PD-001-001', 'Residencial',  'Rua Coronel Moraes',    '100', 'Centro',           280, 160, 380000.00, 0.005, 1900.00, 420.00, 'Regular'),
  (mid, m2, null,  'PD-001-002', 'Residencial',  'Rua das Acácias',       '45',  'Jardim das Flores', 200, 120, 220000.00, 0.005, 1100.00, 280.00, 'Regular'),
  (mid, m3, e2,    'PD-001-003', 'Comercial',    'Av. Getúlio Vargas',    '320', 'Centro',           400, 300, 620000.00, 0.010, 6200.00, 860.00, 'Regular'),
  (mid, m4, e3,    'PD-001-004', 'Comercial',    'Rua Tiradentes',        '200', 'São Sebastião',    180, 140, 340000.00, 0.010, 3400.00, 520.00, 'Regular'),
  (mid, m5, null,  'PD-001-005', 'Residencial',  'Rua Inconfidentes',     '210', 'Vila Operária',    320, 180, 290000.00, 0.005, 1450.00, 320.00, 'Regular'),
  (mid, m6, null,  'PD-001-006', 'Residencial',  'Rua das Magnólias',     '33',  'Jardim das Flores', 160, 90,  180000.00, 0.005, 900.00,  210.00, 'Regular'),
  (mid, m7, e4,    'PD-001-007', 'Misto',        'Rua Sete de Setembro',  '80',  'Bairro dos Lagos', 350, 220, 480000.00, 0.008, 3840.00, 680.00, 'Regular'),
  (mid, m8, null,  'PD-001-008', 'Residencial',  'Av. Brasil',            '500', 'Centro',           240, 150, 350000.00, 0.005, 1750.00, 390.00, 'Regular'),
  (mid, m1, e1,    'PD-001-009', 'Comercial',    'Rua Coronel Moraes',    '102', 'Centro',           120, 90,  260000.00, 0.010, 2600.00, 440.00, 'Regular'),
  (mid, null, null,'PD-001-010', 'Territorial',  'Rod. BR-265',           's/n', 'Zona Rural',      2400, 0,   95000.00,  0.003,  285.00, 120.00, 'Regular')
ON CONFLICT (inscricao) DO NOTHING;

-- ── Obras ─────────────────────────────────────────────────
INSERT INTO obras (municipio_id, bairro_id, titulo, descricao, categoria, valor_contrato, valor_executado, percentual_execucao, data_inicio, data_prevista_fim, status, responsavel)
VALUES
  (mid, b1, 'Revitalização da Praça Central',
   'Reforma completa da praça central com novo paisagismo, iluminação LED, bancos e playground',
   'Urbanismo', 380000.00, 380000.00, 100.00, '2024-03-01', '2024-08-31', 'CONCLUIDA', 'Sec. Obras Públicas'),
  (mid, b2, 'Recapeamento Rua das Acácias',
   'Recapeamento asfáltico de 1,2 km de extensão com sinalização horizontal',
   'Pavimentação', 245000.00, 196000.00, 80.00, '2025-01-15', '2025-04-30', 'EM_ANDAMENTO', 'Sec. Obras Públicas'),
  (mid, b3, 'Construção UBS São Sebastião',
   'Nova unidade básica de saúde com 8 consultórios, farmácia e sala de vacinas',
   'Saúde', 1250000.00, 437500.00, 35.00, '2024-11-01', '2025-10-31', 'EM_ANDAMENTO', 'Sec. Saúde'),
  (mid, b4, 'Pavimentação Rua Inconfidentes',
   'Pavimentação com blocos intertravados em 800m de extensão',
   'Pavimentação', 168000.00, 0.00, 0.00, '2025-06-01', '2025-09-30', 'PLANEJADA', 'Sec. Obras Públicas'),
  (mid, b1, 'Ampliação da EMEF Padre Anchieta',
   'Construção de 6 novas salas de aula, quadra coberta e biblioteca',
   'Educação', 2100000.00, 1260000.00, 60.00, '2024-08-01', '2025-12-31', 'EM_ANDAMENTO', 'Sec. Educação'),
  (mid, b5, 'Implantação Rede de Esgoto - Lagos',
   'Implantação de 3,5 km de rede coletora de esgoto com ligações prediais',
   'Saneamento', 890000.00, 890000.00, 100.00, '2023-09-01', '2024-06-30', 'CONCLUIDA', 'Sec. Saneamento'),
  (mid, b2, 'Creche Municipal Jardim das Flores',
   'Construção de creche para 120 crianças com 8 salas, refeitório e parquinho',
   'Educação', 1680000.00, 84000.00, 5.00, '2025-04-01', '2026-03-31', 'EM_ANDAMENTO', 'Sec. Educação'),
  (mid, b1, 'Iluminação Pública LED - Centro',
   'Substituição de 340 pontos de iluminação por luminárias LED de alta eficiência',
   'Iluminação Pública', 420000.00, 420000.00, 100.00, '2024-02-01', '2024-07-31', 'CONCLUIDA', 'Sec. Obras Públicas')
ON CONFLICT DO NOTHING;

-- ── Denúncias ─────────────────────────────────────────────
INSERT INTO denuncias (municipio_id, bairro_id, protocolo, titulo, descricao, categoria, status, prioridade, nome_cidadao, email_cidadao, latitude, longitude)
VALUES
  (mid, b2, 'PD-2025-0001', 'Buraco na Rua das Acácias',
   'Grande buraco na calçada em frente ao nº 120 da Rua das Acácias causando risco de acidentes',
   'Infraestrutura', 'RESOLVIDA', 'ALTA', 'Jenner Soares', 'jenner.soares@gmail.com', -21.0780, -45.0870),
  (mid, b1, 'PD-2025-0002', 'Lâmpada queimada na Praça Central',
   'Três lâmpadas apagadas no lado norte da praça, área muito escura à noite',
   'Iluminação', 'ABERTA', 'MEDIA', 'Maria Aparecida Silva', 'maria.aparecida@email.com', -21.0830, -45.0920),
  (mid, b3, 'PD-2025-0003', 'Entulho irregular no São Sebastião',
   'Descarte irregular de entulho de construção no terreno baldio da Rua Tiradentes',
   'Meio Ambiente', 'EM_ANALISE', 'MEDIA', 'Ana Luíza Costa', 'ana.luiza@email.com', -21.0890, -45.0980),
  (mid, b4, 'PD-2025-0004', 'Vazamento de água na Vila Operária',
   'Vazamento de água na tubulação da Rua Inconfidentes há 3 dias, desperdiçando muita água',
   'Saneamento', 'EM_ANALISE', 'ALTA', 'Carlos Roberto Mendes', 'carlos.mendes@email.com', -21.0850, -45.0840),
  (mid, b1, 'PD-2025-0005', 'Poda de árvore necessária - Centro',
   'Galhos de árvore na Rua Coronel Moraes obstruindo a passagem de pedestres e ameaçando a fiação elétrica',
   'Meio Ambiente', 'ABERTA', 'BAIXA', 'Jenner Soares', 'jenner.soares@gmail.com', -21.0830, -45.0922),
  (mid, b5, 'PD-2025-0006', 'Esgoto a céu aberto - Lagos',
   'Esgoto extravasando de bueiro na Rua Sete de Setembro próximo ao nº 200',
   'Saneamento', 'RESOLVIDA', 'URGENTE', 'Roberto Alves Lima', 'roberto.lima@email.com', -21.0760, -45.1000)
ON CONFLICT DO NOTHING;

-- ── Notícias ──────────────────────────────────────────────
INSERT INTO noticias (municipio_id, titulo, resumo, conteudo, publicado, data_publicacao, categoria)
VALUES
  (mid, 'Prefeitura de Perdões entrega revitalização da Praça Central',
   'Obra de R$ 380 mil transforma o coração da cidade com novo paisagismo e iluminação LED',
   'A Prefeitura Municipal de Perdões realizou nesta sexta-feira a entrega oficial da revitalização da Praça Central. A obra, avaliada em R$ 380 mil, incluiu novo paisagismo, instalação de 45 luminárias LED, reforma dos bancos e implantação de playground infantil. O prefeito destacou que a praça é o símbolo da cidade e merecia uma reforma à altura.',
   true, NOW() - INTERVAL '5 days', 'Obras'),
  (mid, 'IPTU 2025: Perdões oferece 10% de desconto para pagamento à vista',
   'Contribuintes que quitarem o imposto até 31 de março terão desconto especial',
   'A Secretaria Municipal de Finanças de Perdões informa que está disponível o carnê do IPTU 2025. Contribuintes que optarem pelo pagamento à vista até 31 de março de 2025 terão desconto de 10% sobre o valor do imposto. O parcelamento em até 10 vezes também está disponível. Os carnês podem ser retirados na Prefeitura ou gerados pelo portal online.',
   true, NOW() - INTERVAL '12 days', 'Tributação'),
  (mid, 'Nova UBS do São Sebastião: obras chegam a 35% de execução',
   'Unidade Básica de Saúde prevista para ser entregue até outubro de 2025',
   'As obras da nova Unidade Básica de Saúde do bairro São Sebastião atingiram 35% de execução física. A estrutura de 650 m² comportará 8 consultórios, farmácia, sala de vacinas, recepção ampla e estacionamento acessível. O investimento total é de R$ 1,25 milhão, com recursos próprios do município e repasse estadual.',
   true, NOW() - INTERVAL '3 days', 'Saúde'),
  (mid, 'Programa Bolsa Família: Perdões convoca beneficiários para atualização cadastral',
   'Famílias inscritas no CadÚnico devem comparecer ao CRAS até 30 de abril',
   'A Secretaria de Assistência Social de Perdões convoca todos os beneficiários do Programa Bolsa Família para atualização do cadastro no CadÚnico. A atualização deve ser realizada no CRAS, localizado na Av. Brasil, 300, de segunda a sexta-feira, das 8h às 17h. Famílias que não atualizarem o cadastro poderão ter o benefício suspenso.',
   true, NOW() - INTERVAL '8 days', 'Social'),
  (mid, 'Licitação aberta para construção da Creche Municipal no Jardim das Flores',
   'Edital prevê obra de R$ 1,68 milhão com prazo de 12 meses para entrega',
   'A Prefeitura de Perdões publicou edital de licitação para contratação de empresa especializada na construção da nova creche municipal no Jardim das Flores. A creche terá capacidade para 120 crianças de 0 a 3 anos, com 8 salas, refeitório, cozinha industrial e parquinho. O prazo de entrega é de 12 meses a partir da assinatura do contrato.',
   true, NOW() - INTERVAL '15 days', 'Obras'),
  (mid, 'Perdões realiza campanha de vacinação contra influenza',
   'Campanha atende prioritariamente idosos, crianças e profissionais de saúde',
   'A Secretaria de Saúde de Perdões iniciou a Campanha Nacional de Vacinação contra a Influenza. Neste primeiro momento, serão vacinados prioritariamente idosos acima de 60 anos, crianças de 6 meses a menores de 6 anos, gestantes, puérperas e trabalhadores de saúde. A vacinação ocorre nas UBS e no ginásio municipal.',
   true, NOW() - INTERVAL '1 day', 'Saúde')
ON CONFLICT DO NOTHING;

-- ── Contratos ─────────────────────────────────────────────
INSERT INTO contratos (municipio_id, numero, objeto, fornecedor_nome, fornecedor_cnpj, valor, data_assinatura, data_inicio, data_fim, modalidade, status)
VALUES
  (mid, '001/2025', 'Construção da UBS do bairro São Sebastião',
   'Construtora Horizonte MG Ltda', '11.222.333/0001-44',
   1250000.00, '2024-10-25', '2024-11-01', '2025-10-31', 'Tomada de Preços', 'Vigente'),
  (mid, '002/2025', 'Fornecimento de merenda escolar para a rede municipal 2025',
   'Alimentos São João Ltda', '22.333.444/0001-55',
   890000.00, '2024-12-15', '2025-01-01', '2025-12-31', 'Pregão Eletrônico', 'Vigente'),
  (mid, '003/2025', 'Construção da Creche Municipal Jardim das Flores',
   'Engefácil Construções Ltda', '33.444.555/0001-66',
   1680000.00, '2025-03-20', '2025-04-01', '2026-03-31', 'Concorrência', 'Vigente'),
  (mid, '004/2025', 'Manutenção e conservação de vias públicas municipais',
   'Perdões Construções e Serviços Ltda', '23.456.789/0001-02',
   320000.00, '2025-01-10', '2025-01-15', '2025-12-31', 'Pregão Presencial', 'Vigente'),
  (mid, '012/2024', 'Implantação da rede de esgoto no Bairro dos Lagos',
   'Saneabrás Engenharia Ltda', '44.555.666/0001-77',
   890000.00, '2023-08-20', '2023-09-01', '2024-06-30', 'Concorrência', 'Vencido'),
  (mid, '005/2025', 'Aquisição de medicamentos para a rede de saúde municipal',
   'Distribuidora Sul Farma Ltda', '55.666.777/0001-88',
   480000.00, '2025-02-05', '2025-02-10', '2025-12-31', 'Pregão Eletrônico', 'Vigente')
ON CONFLICT DO NOTHING;

-- ── Despesas ──────────────────────────────────────────────
INSERT INTO despesas (municipio_id, descricao, categoria, valor, data_despesa, credor, numero_empenho, fonte_recurso)
VALUES
  (mid, 'Folha de Pagamento Servidores - Janeiro 2025', 'Pessoal', 1850000.00, '2025-01-31', 'Folha Municipal', 'EMP-2025-001', 'Tesouro Municipal'),
  (mid, 'Folha de Pagamento Servidores - Fevereiro 2025', 'Pessoal', 1850000.00, '2025-02-28', 'Folha Municipal', 'EMP-2025-041', 'Tesouro Municipal'),
  (mid, 'Folha de Pagamento Servidores - Março 2025', 'Pessoal', 1895000.00, '2025-03-31', 'Folha Municipal', 'EMP-2025-082', 'Tesouro Municipal'),
  (mid, 'Aquisição de Medicamentos - Lote 1/2025', 'Custeio', 185000.00, '2025-02-15', 'Distribuidora Sul Farma Ltda', 'EMP-2025-025', 'SUS'),
  (mid, 'Material de Construção - UBS São Sebastião', 'Investimentos', 142000.00, '2025-01-20', 'Constrular MG Ltda', 'EMP-2025-012', 'Tesouro Municipal'),
  (mid, 'Energia Elétrica - Prédios Públicos - Fev/2025', 'Custeio', 42800.00, '2025-02-20', 'CEMIG', 'EMP-2025-035', 'Tesouro Municipal'),
  (mid, 'Merenda Escolar - Fevereiro 2025', 'Custeio', 74200.00, '2025-02-28', 'Alimentos São João Ltda', 'EMP-2025-038', 'FNDE/PNAE'),
  (mid, 'Combustível Frota Municipal - Janeiro 2025', 'Custeio', 38500.00, '2025-01-31', 'Posto Mineiro Ltda', 'EMP-2025-022', 'Tesouro Municipal'),
  (mid, 'Obras de Recapeamento - Rua das Acácias', 'Investimentos', 196000.00, '2025-02-10', 'Perdões Construções e Serviços Ltda', 'EMP-2025-028', 'Tesouro Municipal'),
  (mid, 'Serviços de Limpeza Pública - Janeiro/2025', 'Custeio', 62000.00, '2025-01-31', 'LimpCidade Serviços Ltda', 'EMP-2025-018', 'Tesouro Municipal')
ON CONFLICT DO NOTHING;

-- ── Receitas ──────────────────────────────────────────────
INSERT INTO receitas (municipio_id, descricao, categoria, valor, data_receita, fonte)
VALUES
  (mid, 'FPM - Fundo de Participação dos Municípios - Janeiro 2025',  'FPM',  2850000.00, '2025-01-10', 'Tesouro Nacional'),
  (mid, 'FPM - Fundo de Participação dos Municípios - Fevereiro 2025','FPM',  2720000.00, '2025-02-10', 'Tesouro Nacional'),
  (mid, 'FPM - Fundo de Participação dos Municípios - Março 2025',    'FPM',  3100000.00, '2025-03-10', 'Tesouro Nacional'),
  (mid, 'ICMS - Cota-parte Municípios - Janeiro 2025',   'ICMS',  680000.00, '2025-01-25', 'Secretaria da Fazenda MG'),
  (mid, 'ICMS - Cota-parte Municípios - Fevereiro 2025', 'ICMS',  710000.00, '2025-02-25', 'Secretaria da Fazenda MG'),
  (mid, 'Arrecadação IPTU - Janeiro 2025',   'IPTU',  185000.00, '2025-01-31', 'Sec. Fazenda Municipal'),
  (mid, 'Arrecadação IPTU - Fevereiro 2025', 'IPTU',  142000.00, '2025-02-28', 'Sec. Fazenda Municipal'),
  (mid, 'Arrecadação ISS - Janeiro 2025',    'ISS',    68000.00, '2025-01-31', 'Sec. Fazenda Municipal'),
  (mid, 'Arrecadação ISS - Fevereiro 2025',  'ISS',    72000.00, '2025-02-28', 'Sec. Fazenda Municipal'),
  (mid, 'Transferência FUNDEB - Fevereiro 2025', 'FUNDEB', 920000.00, '2025-02-20', 'FNDE')
ON CONFLICT DO NOTHING;

-- ── Indicadores ───────────────────────────────────────────
INSERT INTO indicadores (id, categoria_id, nome, descricao, unidade_medida, meta_valor, meta_ano, fonte, periodicidade)
VALUES
  (ind1, '44444444-0000-0000-0000-000000000001', 'Taxa de cobertura vacinal infantil',
   'Percentual de crianças de até 1 ano com esquema vacinal completo',
   '%', 95.00, 2025, 'Sec. Saúde Perdões', 'MENSAL'),
  (ind2, '44444444-0000-0000-0000-000000000001', 'Consultas médicas realizadas',
   'Número total de consultas médicas realizadas nas UBS do município',
   'consultas', 1200.00, 2025, 'Sec. Saúde Perdões', 'MENSAL'),
  (ind3, '44444444-0000-0000-0000-000000000002', 'Taxa de aprovação escolar',
   'Percentual de alunos aprovados na rede municipal de ensino',
   '%', 92.00, 2025, 'Sec. Educação Perdões', 'ANUAL'),
  (ind4, '44444444-0000-0000-0000-000000000005', 'Extensão de vias pavimentadas',
   'Extensão total de vias públicas com pavimentação adequada',
   'km', 85.00, 2025, 'Sec. Obras Perdões', 'TRIMESTRAL'),
  (ind5, '44444444-0000-0000-0000-000000000004', 'Receita Corrente Líquida mensal',
   'Valor da Receita Corrente Líquida do município no mês',
   'R$', 4500000.00, 2025, 'Sec. Fazenda Perdões', 'MENSAL'),
  (ind6, '44444444-0000-0000-0000-000000000006', 'Índice de coleta seletiva',
   'Percentual de resíduos encaminhados à coleta seletiva',
   '%', 40.00, 2025, 'Sec. Meio Ambiente Perdões', 'MENSAL')
ON CONFLICT (id) DO NOTHING;

-- ── Valores Indicadores (últimos 6 meses) ─────────────────
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia)
SELECT ind1, mid, v, d FROM (VALUES
  (88.5, DATE '2024-10-01'), (89.2, DATE '2024-11-01'), (90.1, DATE '2024-12-01'),
  (91.3, DATE '2025-01-01'), (92.4, DATE '2025-02-01'), (93.8, DATE '2025-03-01')
) AS t(v, d) ON CONFLICT DO NOTHING;

INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia)
SELECT ind2, mid, v, d FROM (VALUES
  (980.0, DATE '2024-10-01'), (1020.0, DATE '2024-11-01'), (1050.0, DATE '2024-12-01'),
  (1100.0, DATE '2025-01-01'), (1150.0, DATE '2025-02-01'), (1180.0, DATE '2025-03-01')
) AS t(v, d) ON CONFLICT DO NOTHING;

INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia)
SELECT ind3, mid, v, d FROM (VALUES
  (89.5, DATE '2023-12-01'), (90.2, DATE '2024-12-01')
) AS t(v, d) ON CONFLICT DO NOTHING;

INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia)
SELECT ind4, mid, v, d FROM (VALUES
  (72.5, DATE '2024-06-01'), (76.8, DATE '2024-12-01')
) AS t(v, d) ON CONFLICT DO NOTHING;

INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia)
SELECT ind5, mid, v, d FROM (VALUES
  (4180000.0, DATE '2024-10-01'), (4320000.0, DATE '2024-11-01'),
  (4290000.0, DATE '2024-12-01'), (4410000.0, DATE '2025-01-01'),
  (4380000.0, DATE '2025-02-01'), (4520000.0, DATE '2025-03-01')
) AS t(v, d) ON CONFLICT DO NOTHING;

INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia)
SELECT ind6, mid, v, d FROM (VALUES
  (18.2, DATE '2024-10-01'), (19.5, DATE '2024-11-01'), (21.3, DATE '2024-12-01'),
  (22.8, DATE '2025-01-01'), (24.1, DATE '2025-02-01'), (25.6, DATE '2025-03-01')
) AS t(v, d) ON CONFLICT DO NOTHING;

-- ── Impostos Municipe (Jenner + outros) ───────────────────
INSERT INTO impostos_municipe (municipe_id, municipio_id, tipo, descricao, competencia, vencimento, valor, status, data_pagamento, valor_pago)
VALUES
  -- Jenner - IPTU pagos
  (m1, mid, 'IPTU', 'IPTU 2022 - Res. Rua Coronel Moraes 100', '2022-01-01', '2022-02-28', 1900.00, 'PAGO', '2022-02-15', 1710.00),
  (m1, mid, 'IPTU', 'IPTU 2023 - Res. Rua Coronel Moraes 100', '2023-01-01', '2023-02-28', 1900.00, 'PAGO', '2023-02-10', 1710.00),
  (m1, mid, 'IPTU', 'IPTU 2024 - Res. Rua Coronel Moraes 100', '2024-01-01', '2024-02-29', 1900.00, 'PAGO', '2024-02-08', 1900.00),
  -- Jenner - IPTU comercial pagos
  (m1, mid, 'IPTU', 'IPTU 2022 - Com. Rua Coronel Moraes 102', '2022-01-01', '2022-02-28', 2600.00, 'PAGO', '2022-02-15', 2340.00),
  (m1, mid, 'IPTU', 'IPTU 2023 - Com. Rua Coronel Moraes 102', '2023-01-01', '2023-02-28', 2600.00, 'PAGO', '2023-02-10', 2340.00),
  (m1, mid, 'IPTU', 'IPTU 2024 - Com. Rua Coronel Moraes 102', '2024-01-01', '2024-02-29', 2600.00, 'PAGO', '2024-02-08', 2600.00),
  -- Jenner - IPTU 2025 PENDENTE
  (m1, mid, 'IPTU', 'IPTU 2025 - Res. Rua Coronel Moraes 100', '2025-01-01', '2025-04-30', 1900.00, 'PENDENTE', null, null),
  (m1, mid, 'IPTU', 'IPTU 2025 - Com. Rua Coronel Moraes 102', '2025-01-01', '2025-04-30', 2600.00, 'PENDENTE', null, null),
  -- Outros municipes - IPTU pagos 2024
  (m2, mid, 'IPTU', 'IPTU 2024 - Jardim das Flores 45', '2024-01-01', '2024-02-29', 1100.00, 'PAGO', '2024-02-20', 1100.00),
  (m3, mid, 'IPTU', 'IPTU 2024 - Av. Getúlio Vargas 320', '2024-01-01', '2024-02-29', 6200.00, 'PAGO', '2024-01-31', 5580.00),
  (m4, mid, 'IPTU', 'IPTU 2024 - Rua Tiradentes 200', '2024-01-01', '2024-02-29', 3400.00, 'PAGO', '2024-02-05', 3400.00),
  (m5, mid, 'IPTU', 'IPTU 2024 - Rua Inconfidentes 210', '2024-01-01', '2024-02-29', 1450.00, 'PAGO', '2024-02-28', 1450.00),
  -- Pendentes 2025
  (m2, mid, 'IPTU', 'IPTU 2025 - Jardim das Flores 45', '2025-01-01', '2025-04-30', 1100.00, 'PENDENTE', null, null),
  (m5, mid, 'IPTU', 'IPTU 2025 - Rua Inconfidentes 210', '2025-01-01', '2025-04-30', 1450.00, 'PENDENTE', null, null),
  (m6, mid, 'IPTU', 'IPTU 2025 - Rua das Magnólias 33', '2025-01-01', '2025-04-30', 900.00, 'PENDENTE', null, null)
ON CONFLICT DO NOTHING;

-- ── Impostos Empresa ──────────────────────────────────────
INSERT INTO impostos_empresa (empresa_id, municipio_id, tipo, descricao, competencia, vencimento, valor, status, data_pagamento, valor_pago)
VALUES
  -- Soares Tecnologia - ISS pagos
  (e1, mid, 'ISS', 'ISS Fixo - Soares Tecnologia - Jan/2024', '2024-01-01', '2024-01-31', 350.00, 'PAGO', '2024-01-25', 350.00),
  (e1, mid, 'ISS', 'ISS Fixo - Soares Tecnologia - Fev/2024', '2024-02-01', '2024-02-29', 350.00, 'PAGO', '2024-02-22', 350.00),
  (e1, mid, 'ISS', 'ISS Fixo - Soares Tecnologia - Mar/2024', '2024-03-01', '2024-03-31', 350.00, 'PAGO', '2024-03-20', 350.00),
  (e1, mid, 'ISS', 'ISS Fixo - Soares Tecnologia - Jan/2025', '2025-01-01', '2025-01-31', 350.00, 'PAGO', '2025-01-28', 350.00),
  (e1, mid, 'ISS', 'ISS Fixo - Soares Tecnologia - Fev/2025', '2025-02-01', '2025-02-28', 350.00, 'PAGO', '2025-02-25', 350.00),
  -- Soares Tecnologia - ISS PENDENTE
  (e1, mid, 'ISS', 'ISS Fixo - Soares Tecnologia - Mar/2025', '2025-03-01', '2025-03-31', 350.00, 'PENDENTE', null, null),
  -- Perdões Construções - ISS pagos
  (e2, mid, 'ISS', 'ISS s/ Serviços - PerdConstrói - Jan/2025', '2025-01-01', '2025-01-31', 4800.00, 'PAGO', '2025-01-30', 4800.00),
  (e2, mid, 'ISS', 'ISS s/ Serviços - PerdConstrói - Fev/2025', '2025-02-01', '2025-02-28', 5200.00, 'PAGO', '2025-02-28', 5200.00),
  -- Perdões Construções - PENDENTE
  (e2, mid, 'ISS', 'ISS s/ Serviços - PerdConstrói - Mar/2025', '2025-03-01', '2025-03-31', 4900.00, 'PENDENTE', null, null),
  -- Farmácia Popular
  (e3, mid, 'ISS', 'ISS MEI - Farmácia Popular - Fev/2025', '2025-02-01', '2025-02-28', 70.00, 'PAGO', '2025-02-15', 70.00),
  (e3, mid, 'ISS', 'ISS MEI - Farmácia Popular - Mar/2025', '2025-03-01', '2025-03-31', 70.00, 'PENDENTE', null, null),
  -- Sabor Mineiro
  (e4, mid, 'ISS', 'ISS - Sabor Mineiro - Jan/2025', '2025-01-01', '2025-01-31', 420.00, 'PAGO', '2025-01-29', 420.00),
  (e4, mid, 'ISS', 'ISS - Sabor Mineiro - Fev/2025', '2025-02-01', '2025-02-28', 420.00, 'PAGO', '2025-02-26', 420.00),
  (e4, mid, 'ISS', 'ISS - Sabor Mineiro - Mar/2025', '2025-03-01', '2025-03-31', 420.00, 'PENDENTE', null, null)
ON CONFLICT DO NOTHING;

END $$;
