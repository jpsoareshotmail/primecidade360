-- =============================================================
-- PrimeCidade 360 - Seed Data
-- =============================================================
SET search_path TO cidade360, public;

-- -------------------------------------------------------------
-- MUNICIPIO: São José do Rio Preto - SP
-- -------------------------------------------------------------
INSERT INTO municipios (id, nome, estado, codigo_ibge, populacao, area_km2, latitude, longitude)
VALUES (
    '11111111-0000-0000-0000-000000000001',
    'São José do Rio Preto',
    'SP',
    '3549805',
    468933,
    431.07,
    -20.8113,
    -49.3758
);

-- -------------------------------------------------------------
-- USUARIOS
-- -------------------------------------------------------------
-- Senha: admin@123 (bcrypt hash)
INSERT INTO usuarios (id, nome, email, senha_hash, perfil, municipio_id, ativo)
VALUES
    ('22222222-0000-0000-0000-000000000001', 'Administrador do Sistema', 'admin@primecidade360.com.br',
     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ADMIN',
     '11111111-0000-0000-0000-000000000001', true),
    ('22222222-0000-0000-0000-000000000002', 'Gestor Municipal', 'gestor@sjrp.sp.gov.br',
     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'GESTOR',
     '11111111-0000-0000-0000-000000000001', true),
    ('22222222-0000-0000-0000-000000000003', 'Vereador João Silva', 'joao.silva@camara.sjrp.sp.gov.br',
     '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'VEREADOR',
     '11111111-0000-0000-0000-000000000001', true);

-- -------------------------------------------------------------
-- BAIRROS
-- -------------------------------------------------------------
INSERT INTO bairros (id, municipio_id, nome, populacao, area_km2, latitude, longitude)
VALUES
    ('33333333-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'Centro',          42000, 4.5,  -20.8190, -49.3750),
    ('33333333-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', 'Boa Vista',       35000, 6.2,  -20.8050, -49.3620),
    ('33333333-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000001', 'Vila São Pedro',  28000, 5.8,  -20.8300, -49.3900),
    ('33333333-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000001', 'Jardim Paulista', 22000, 7.1,  -20.8450, -49.3680),
    ('33333333-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000001', 'Redentora',       31000, 5.3,  -20.7980, -49.3820);

-- -------------------------------------------------------------
-- CATEGORIAS DE INDICADOR
-- -------------------------------------------------------------
INSERT INTO categorias_indicador (id, nome, icone, cor, descricao, ordem)
VALUES
    ('44444444-0000-0000-0000-000000000001', 'SAUDE',          'Heart',          '#ef4444', 'Indicadores da área de saúde pública',          1),
    ('44444444-0000-0000-0000-000000000002', 'EDUCACAO',       'GraduationCap',  '#3b82f6', 'Indicadores da área de educação',               2),
    ('44444444-0000-0000-0000-000000000003', 'SEGURANCA',      'Shield',         '#f59e0b', 'Indicadores de segurança pública',              3),
    ('44444444-0000-0000-0000-000000000004', 'FINANCAS',       'DollarSign',     '#10b981', 'Indicadores financeiros do município',          4),
    ('44444444-0000-0000-0000-000000000005', 'INFRAESTRUTURA', 'Building2',      '#8b5cf6', 'Indicadores de infraestrutura urbana',          5),
    ('44444444-0000-0000-0000-000000000006', 'MEIO_AMBIENTE',  'Leaf',           '#22c55e', 'Indicadores ambientais e de sustentabilidade',  6);

-- -------------------------------------------------------------
-- INDICADORES
-- -------------------------------------------------------------
INSERT INTO indicadores (id, categoria_id, nome, descricao, unidade_medida, meta_valor, meta_ano, fonte, periodicidade)
VALUES
    -- SAÚDE
    ('55555555-0000-0000-0000-000000000001', '44444444-0000-0000-0000-000000000001',
     'Taxa de Cobertura da Atenção Básica', 'Percentual da população coberta por UBSs', '%', 95.0, 2024, 'Secretaria de Saúde', 'MENSAL'),
    ('55555555-0000-0000-0000-000000000002', '44444444-0000-0000-0000-000000000001',
     'Tempo Médio de Espera UPA', 'Tempo médio de espera no pronto-atendimento em minutos', 'minutos', 30.0, 2024, 'Secretaria de Saúde', 'MENSAL'),
    ('55555555-0000-0000-0000-000000000003', '44444444-0000-0000-0000-000000000001',
     'Taxa de Vacinação Infantil', 'Percentual de crianças com vacinação em dia', '%', 98.0, 2024, 'DATASUS', 'MENSAL'),
    ('55555555-0000-0000-0000-000000000004', '44444444-0000-0000-0000-000000000001',
     'Leitos por 1000 Habitantes', 'Número de leitos hospitalares por 1000 hab.', 'leitos/1000hab', 3.5, 2024, 'CNES/MS', 'TRIMESTRAL'),

    -- EDUCAÇÃO
    ('55555555-0000-0000-0000-000000000005', '44444444-0000-0000-0000-000000000002',
     'Taxa de Matrícula na Educação Básica', 'Percentual de crianças em idade escolar matriculadas', '%', 99.0, 2024, 'INEP', 'ANUAL'),
    ('55555555-0000-0000-0000-000000000006', '44444444-0000-0000-0000-000000000002',
     'IDEB Municipal', 'Índice de Desenvolvimento da Educação Básica', 'pontos', 7.0, 2024, 'INEP', 'ANUAL'),
    ('55555555-0000-0000-0000-000000000007', '44444444-0000-0000-0000-000000000002',
     'Taxa de Evasão Escolar', 'Percentual de alunos que abandonam a escola', '%', 2.0, 2024, 'INEP', 'ANUAL'),
    ('55555555-0000-0000-0000-000000000008', '44444444-0000-0000-0000-000000000002',
     'Alunos por Professor', 'Razão média de alunos por professor nas escolas municipais', 'alunos', 20.0, 2024, 'Secretaria de Educação', 'TRIMESTRAL'),

    -- SEGURANÇA
    ('55555555-0000-0000-0000-000000000009', '44444444-0000-0000-0000-000000000003',
     'Taxa de Homicídios', 'Homicídios por 100.000 habitantes', '/100k hab', 8.0, 2024, 'SSP/SP', 'MENSAL'),
    ('55555555-0000-0000-0000-000000000010', '44444444-0000-0000-0000-000000000003',
     'Furtos e Roubos', 'Ocorrências de furto e roubo registradas no mês', 'ocorrências', 200.0, 2024, 'SSP/SP', 'MENSAL'),
    ('55555555-0000-0000-0000-000000000011', '44444444-0000-0000-0000-000000000003',
     'Tempo Resposta PM', 'Tempo médio de resposta da PM em minutos', 'minutos', 8.0, 2024, 'PMESP', 'MENSAL'),

    -- FINANÇAS
    ('55555555-0000-0000-0000-000000000012', '44444444-0000-0000-0000-000000000004',
     'Receita Corrente Líquida', 'Receita corrente líquida mensal em R$', 'R$', 85000000.0, 2024, 'Secretaria de Finanças', 'MENSAL'),
    ('55555555-0000-0000-0000-000000000013', '44444444-0000-0000-0000-000000000004',
     'Percentual Execução Orçamentária', 'Percentual do orçamento executado no período', '%', 90.0, 2024, 'Secretaria de Finanças', 'MENSAL'),
    ('55555555-0000-0000-0000-000000000014', '44444444-0000-0000-0000-000000000004',
     'Índice de Endividamento', 'Relação dívida/receita corrente', '%', 30.0, 2024, 'TCE-SP', 'TRIMESTRAL'),
    ('55555555-0000-0000-0000-000000000015', '44444444-0000-0000-0000-000000000004',
     'Arrecadação de IPTU', 'Arrecadação mensal de IPTU em R$', 'R$', 5000000.0, 2024, 'Secretaria de Finanças', 'MENSAL'),

    -- INFRAESTRUTURA
    ('55555555-0000-0000-0000-000000000016', '44444444-0000-0000-0000-000000000005',
     'Cobertura de Asfalto', 'Percentual de vias asfaltadas', '%', 92.0, 2024, 'Secretaria de Obras', 'TRIMESTRAL'),
    ('55555555-0000-0000-0000-000000000017', '44444444-0000-0000-0000-000000000005',
     'Cobertura de Esgoto', 'Percentual de domicílios com esgoto tratado', '%', 98.0, 2024, 'SEMAE', 'TRIMESTRAL'),
    ('55555555-0000-0000-0000-000000000018', '44444444-0000-0000-0000-000000000005',
     'Iluminação Pública LED', 'Percentual de pontos de iluminação com lâmpadas LED', '%', 80.0, 2024, 'Secretaria de Obras', 'MENSAL'),

    -- MEIO AMBIENTE
    ('55555555-0000-0000-0000-000000000019', '44444444-0000-0000-0000-000000000006',
     'Cobertura de Coleta Seletiva', 'Percentual de bairros com coleta seletiva', '%', 100.0, 2024, 'SEMMA', 'MENSAL'),
    ('55555555-0000-0000-0000-000000000020', '44444444-0000-0000-0000-000000000006',
     'Área Verde per capita', 'Metros quadrados de área verde por habitante', 'm²/hab', 15.0, 2024, 'SEMMA', 'ANUAL'),
    ('55555555-0000-0000-0000-000000000021', '44444444-0000-0000-0000-000000000006',
     'Índice de Qualidade do Ar', 'Índice médio de qualidade do ar (IQAr)', 'IQAr', 50.0, 2024, 'CETESB', 'MENSAL');

-- -------------------------------------------------------------
-- VALORES DOS INDICADORES (últimos 12 meses)
-- -------------------------------------------------------------
-- Cobertura Atenção Básica
INSERT INTO valores_indicador (indicador_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000001', 88.5, '2024-05-01'),
    ('55555555-0000-0000-0000-000000000001', 89.2, '2024-06-01'),
    ('55555555-0000-0000-0000-000000000001', 89.8, '2024-07-01'),
    ('55555555-0000-0000-0000-000000000001', 90.1, '2024-08-01'),
    ('55555555-0000-0000-0000-000000000001', 90.7, '2024-09-01'),
    ('55555555-0000-0000-0000-000000000001', 91.2, '2024-10-01'),
    ('55555555-0000-0000-0000-000000000001', 91.8, '2024-11-01'),
    ('55555555-0000-0000-0000-000000000001', 92.3, '2024-12-01'),
    ('55555555-0000-0000-0000-000000000001', 92.5, '2025-01-01'),
    ('55555555-0000-0000-0000-000000000001', 93.0, '2025-02-01'),
    ('55555555-0000-0000-0000-000000000001', 93.4, '2025-03-01'),
    ('55555555-0000-0000-0000-000000000001', 93.8, '2025-04-01');

-- Taxa de Vacinação
INSERT INTO valores_indicador (indicador_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000003', 94.2, '2024-05-01'),
    ('55555555-0000-0000-0000-000000000003', 94.8, '2024-06-01'),
    ('55555555-0000-0000-0000-000000000003', 95.5, '2024-07-01'),
    ('55555555-0000-0000-0000-000000000003', 95.9, '2024-08-01'),
    ('55555555-0000-0000-0000-000000000003', 96.1, '2024-09-01'),
    ('55555555-0000-0000-0000-000000000003', 96.4, '2024-10-01'),
    ('55555555-0000-0000-0000-000000000003', 96.8, '2024-11-01'),
    ('55555555-0000-0000-0000-000000000003', 97.0, '2024-12-01'),
    ('55555555-0000-0000-0000-000000000003', 97.2, '2025-01-01'),
    ('55555555-0000-0000-0000-000000000003', 97.5, '2025-02-01'),
    ('55555555-0000-0000-0000-000000000003', 97.8, '2025-03-01'),
    ('55555555-0000-0000-0000-000000000003', 97.9, '2025-04-01');

-- IDEB Municipal
INSERT INTO valores_indicador (indicador_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000006', 5.8, '2022-01-01'),
    ('55555555-0000-0000-0000-000000000006', 6.1, '2023-01-01'),
    ('55555555-0000-0000-0000-000000000006', 6.4, '2024-01-01');

-- Taxa de Homicídios
INSERT INTO valores_indicador (indicador_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000009', 12.3, '2024-05-01'),
    ('55555555-0000-0000-0000-000000000009', 11.8, '2024-06-01'),
    ('55555555-0000-0000-0000-000000000009', 11.5, '2024-07-01'),
    ('55555555-0000-0000-0000-000000000009', 11.2, '2024-08-01'),
    ('55555555-0000-0000-0000-000000000009', 10.9, '2024-09-01'),
    ('55555555-0000-0000-0000-000000000009', 10.5, '2024-10-01'),
    ('55555555-0000-0000-0000-000000000009', 10.1, '2024-11-01'),
    ('55555555-0000-0000-0000-000000000009', 9.8,  '2024-12-01'),
    ('55555555-0000-0000-0000-000000000009', 9.5,  '2025-01-01'),
    ('55555555-0000-0000-0000-000000000009', 9.2,  '2025-02-01'),
    ('55555555-0000-0000-0000-000000000009', 9.0,  '2025-03-01'),
    ('55555555-0000-0000-0000-000000000009', 8.7,  '2025-04-01');

-- Execução Orçamentária
INSERT INTO valores_indicador (indicador_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000013', 72.1, '2024-05-01'),
    ('55555555-0000-0000-0000-000000000013', 75.3, '2024-06-01'),
    ('55555555-0000-0000-0000-000000000013', 78.5, '2024-07-01'),
    ('55555555-0000-0000-0000-000000000013', 81.0, '2024-08-01'),
    ('55555555-0000-0000-0000-000000000013', 83.2, '2024-09-01'),
    ('55555555-0000-0000-0000-000000000013', 85.6, '2024-10-01'),
    ('55555555-0000-0000-0000-000000000013', 87.4, '2024-11-01'),
    ('55555555-0000-0000-0000-000000000013', 89.2, '2024-12-01'),
    ('55555555-0000-0000-0000-000000000013', 15.3, '2025-01-01'),
    ('55555555-0000-0000-0000-000000000013', 22.7, '2025-02-01'),
    ('55555555-0000-0000-0000-000000000013', 31.4, '2025-03-01'),
    ('55555555-0000-0000-0000-000000000013', 39.8, '2025-04-01');

-- Coleta Seletiva
INSERT INTO valores_indicador (indicador_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000019', 75.0, '2024-05-01'),
    ('55555555-0000-0000-0000-000000000019', 76.5, '2024-06-01'),
    ('55555555-0000-0000-0000-000000000019', 78.0, '2024-07-01'),
    ('55555555-0000-0000-0000-000000000019', 79.2, '2024-08-01'),
    ('55555555-0000-0000-0000-000000000019', 80.5, '2024-09-01'),
    ('55555555-0000-0000-0000-000000000019', 82.0, '2024-10-01'),
    ('55555555-0000-0000-0000-000000000019', 83.5, '2024-11-01'),
    ('55555555-0000-0000-0000-000000000019', 85.0, '2024-12-01'),
    ('55555555-0000-0000-0000-000000000019', 86.0, '2025-01-01'),
    ('55555555-0000-0000-0000-000000000019', 87.5, '2025-02-01'),
    ('55555555-0000-0000-0000-000000000019', 89.0, '2025-03-01'),
    ('55555555-0000-0000-0000-000000000019', 90.2, '2025-04-01');

-- -------------------------------------------------------------
-- OBRAS
-- -------------------------------------------------------------
INSERT INTO obras (id, municipio_id, bairro_id, titulo, descricao, categoria, valor_contrato, valor_executado, percentual_execucao, data_inicio, data_prevista_fim, data_conclusao, status, latitude, longitude, responsavel)
VALUES
    ('66666666-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001',
     'Recapeamento da Av. Bady Bassitt', 'Recapeamento asfáltico com drenagem pluvial na Av. Bady Bassitt, trecho do km 0 ao km 3', 'Pavimentação',
     2850000.00, 2850000.00, 100.0, '2023-03-01', '2023-09-30', '2023-10-05', 'CONCLUIDA', -20.8150, -49.3760, 'Eng. Carlos Menezes'),

    ('66666666-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000002',
     'Construção UBS Boa Vista', 'Construção de nova Unidade Básica de Saúde no bairro Boa Vista com 12 consultórios', 'Saúde',
     4200000.00, 3150000.00, 75.0, '2024-01-15', '2024-12-31', NULL, 'EM_EXECUCAO', -20.8050, -49.3630, 'Arq. Fernanda Lima'),

    ('66666666-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000003',
     'Revitalização Praça Vila São Pedro', 'Revitalização completa da praça central com novo paisagismo, iluminação LED e academia ao ar livre', 'Lazer',
     680000.00, 544000.00, 80.0, '2024-03-01', '2024-07-31', NULL, 'EM_EXECUCAO', -20.8295, -49.3905, 'Arq. Paulo Rodrigues'),

    ('66666666-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000004',
     'EMEF Jardim Paulista - Ampliação', 'Construção de 8 novas salas de aula e quadra poliesportiva coberta', 'Educação',
     3100000.00, 310000.00, 10.0, '2024-06-01', '2025-06-30', NULL, 'EM_EXECUCAO', -20.8455, -49.3685, 'Eng. Roberto Santos'),

    ('66666666-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000005',
     'Implantação Câmeras de Segurança Redentora', 'Instalação de 45 câmeras de segurança em pontos estratégicos do bairro Redentora', 'Segurança',
     890000.00, 890000.00, 100.0, '2023-09-01', '2024-01-31', '2024-01-28', 'CONCLUIDA', -20.7985, -49.3825, 'Tec. Marcos Vieira'),

    ('66666666-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000001', NULL,
     'Pavimentação Rua das Acácias', 'Pavimentação e calçamento de nova via com extensão de 1,2 km', 'Pavimentação',
     750000.00, 0.00, 0.0, '2024-09-01', '2025-03-31', NULL, 'PLANEJADA', -20.8200, -49.3700, 'Eng. Ana Costa'),

    ('66666666-0000-0000-0000-000000000007', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001',
     'Modernização Iluminação Pública Centro', 'Substituição de 1.200 luminárias por LED no Centro histórico', 'Iluminação',
     1850000.00, 1850000.00, 100.0, '2022-11-01', '2023-04-30', '2023-04-25', 'CONCLUIDA', -20.8190, -49.3750, 'Eng. Lucia Ferreira'),

    ('66666666-0000-0000-0000-000000000008', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000002',
     'Reforma Terminal Urbano Boa Vista', 'Reforma e modernização do terminal urbano com nova cobertura e sanitários', 'Transporte',
     1200000.00, 420000.00, 35.0, '2024-04-01', '2024-10-31', NULL, 'PARALISADA', -20.8055, -49.3618, 'Eng. Marcelo Pereira'),

    ('66666666-0000-0000-0000-000000000009', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000003',
     'Instalação Parque Linear Ribeirão Preto', 'Criação de parque linear às margens do córrego com ciclovia e área de lazer', 'Meio Ambiente',
     2400000.00, 0.00, 0.0, '2025-01-01', '2026-01-31', NULL, 'PLANEJADA', -20.8305, -49.3898, 'Arq. Claudia Souza'),

    ('66666666-0000-0000-0000-000000000010', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000004',
     'Centro de Referência de Assistência Social', 'Construção do CRAS Jardim Paulista com 6 salas de atendimento', 'Assistência Social',
     1600000.00, 1600000.00, 100.0, '2023-05-01', '2023-12-31', '2024-01-10', 'CONCLUIDA', -20.8458, -49.3682, 'Arq. Patricia Lima');

-- -------------------------------------------------------------
-- CONTRATOS
-- -------------------------------------------------------------
INSERT INTO contratos (id, municipio_id, numero, objeto, fornecedor_nome, fornecedor_cnpj, valor, data_assinatura, data_inicio, data_fim, modalidade, status, link_documento)
VALUES
    ('77777777-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001',
     'CT-001/2024', 'Fornecimento de medicamentos para rede pública', 'Distribuidora Saúde SP Ltda', '12.345.678/0001-99',
     3500000.00, '2024-01-15', '2024-02-01', '2025-01-31', 'Pregão Eletrônico', 'VIGENTE', 'https://licitacoes.sjrp.sp.gov.br/ct001-2024'),

    ('77777777-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001',
     'CT-002/2024', 'Manutenção e conservação de vias públicas', 'Construtora Viasul Ltda', '23.456.789/0001-88',
     8200000.00, '2024-01-20', '2024-02-01', '2024-12-31', 'Concorrência Pública', 'VIGENTE', 'https://licitacoes.sjrp.sp.gov.br/ct002-2024'),

    ('77777777-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000001',
     'CT-003/2024', 'Serviços de coleta e transporte de resíduos sólidos', 'Limpeza Urbana do Interior S.A.', '34.567.890/0001-77',
     12000000.00, '2024-02-01', '2024-03-01', '2026-02-28', 'Tomada de Preços', 'VIGENTE', 'https://licitacoes.sjrp.sp.gov.br/ct003-2024'),

    ('77777777-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000001',
     'CT-004/2024', 'Construção da UBS Boa Vista', 'Construtora Nova Vida Ltda', '45.678.901/0001-66',
     4200000.00, '2023-12-10', '2024-01-15', '2024-12-31', 'Concorrência Pública', 'VIGENTE', 'https://licitacoes.sjrp.sp.gov.br/ct004-2024'),

    ('77777777-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000001',
     'CT-005/2024', 'Fornecimento de merenda escolar', 'Cooperativa Agro SP', '56.789.012/0001-55',
     5600000.00, '2024-02-15', '2024-03-01', '2025-02-28', 'Pregão Eletrônico', 'VIGENTE', 'https://licitacoes.sjrp.sp.gov.br/ct005-2024'),

    ('77777777-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000001',
     'CT-006/2023', 'Modernização da iluminação pública com LED', 'Iluminar Soluções Ltda', '67.890.123/0001-44',
     1850000.00, '2022-10-15', '2022-11-01', '2023-04-30', 'Pregão Eletrônico', 'CONCLUIDO', 'https://licitacoes.sjrp.sp.gov.br/ct006-2023'),

    ('77777777-0000-0000-0000-000000000007', '11111111-0000-0000-0000-000000000001',
     'CT-007/2024', 'Sistema de monitoramento e câmeras de segurança', 'TechSeg Sistemas Ltda', '78.901.234/0001-33',
     890000.00, '2023-08-01', '2023-09-01', '2024-01-31', 'Pregão Eletrônico', 'CONCLUIDO', 'https://licitacoes.sjrp.sp.gov.br/ct007-2024'),

    ('77777777-0000-0000-0000-000000000008', '11111111-0000-0000-0000-000000000001',
     'CT-008/2024', 'Serviços de tecnologia da informação', 'DataCity Solutions Ltda', '89.012.345/0001-22',
     1200000.00, '2024-03-01', '2024-04-01', '2025-03-31', 'Pregão Eletrônico', 'VIGENTE', 'https://licitacoes.sjrp.sp.gov.br/ct008-2024'),

    ('77777777-0000-0000-0000-000000000009', '11111111-0000-0000-0000-000000000001',
     'CT-009/2024', 'Manutenção de parques e jardins públicos', 'Verde Urbano Ltda', '90.123.456/0001-11',
     980000.00, '2024-01-05', '2024-02-01', '2025-01-31', 'Tomada de Preços', 'VIGENTE', 'https://licitacoes.sjrp.sp.gov.br/ct009-2024'),

    ('77777777-0000-0000-0000-000000000010', '11111111-0000-0000-0000-000000000001',
     'CT-010/2024', 'Serviços de transporte escolar', 'Translucente Transportes Ltda', '01.234.567/0001-00',
     2800000.00, '2024-02-20', '2024-03-01', '2025-02-28', 'Concorrência Pública', 'VIGENTE', 'https://licitacoes.sjrp.sp.gov.br/ct010-2024');

-- -------------------------------------------------------------
-- DESPESAS
-- -------------------------------------------------------------
INSERT INTO despesas (municipio_id, descricao, categoria, valor, data_despesa, credor, numero_empenho, fonte_recurso)
VALUES
    ('11111111-0000-0000-0000-000000000001', 'Pagamento de salários e encargos - Saúde Abril/2025', 'Pessoal', 4200000.00, '2025-04-30', 'Servidores Municipais', '2025-EMP-001', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Aquisição de medicamentos - Estoque UBSs', 'Saúde', 285000.00, '2025-04-15', 'Distribuidora Saúde SP Ltda', '2025-EMP-002', 'SUS/Federal'),
    ('11111111-0000-0000-0000-000000000001', 'Serviços de coleta de lixo - Abril/2025', 'Limpeza Urbana', 980000.00, '2025-04-30', 'Limpeza Urbana do Interior S.A.', '2025-EMP-003', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Merenda escolar - Abril/2025', 'Educação', 460000.00, '2025-04-25', 'Cooperativa Agro SP', '2025-EMP-004', 'FNDE/Federal'),
    ('11111111-0000-0000-0000-000000000001', 'Combustível frota municipal - Abril/2025', 'Transporte', 125000.00, '2025-04-20', 'Petrobras Distribuidora', '2025-EMP-005', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Manutenção de equipamentos hospitalares', 'Saúde', 78000.00, '2025-04-10', 'MedEquip Manutenções Ltda', '2025-EMP-006', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Pagamento de salários - Educação Março/2025', 'Pessoal', 3800000.00, '2025-03-31', 'Servidores Municipais', '2025-EMP-007', 'FUNDEB'),
    ('11111111-0000-0000-0000-000000000001', 'Obra UBS Boa Vista - Medição 4', 'Obras', 780000.00, '2025-03-28', 'Construtora Nova Vida Ltda', '2025-EMP-008', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Serviços de TI - Sistemas de Gestão', 'Tecnologia', 98000.00, '2025-03-20', 'DataCity Solutions Ltda', '2025-EMP-009', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Material de expediente - Diversos', 'Material de Consumo', 15200.00, '2025-03-15', 'Papelaria Centro Ltda', '2025-EMP-010', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Energia elétrica - Prédios públicos Março', 'Serviços Públicos', 342000.00, '2025-03-05', 'CPFL Energia', '2025-EMP-011', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Manutenção de parques e jardins - Março', 'Meio Ambiente', 82000.00, '2025-03-25', 'Verde Urbano Ltda', '2025-EMP-012', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Transporte escolar - Março/2025', 'Educação', 232000.00, '2025-03-31', 'Translucente Transportes Ltda', '2025-EMP-013', 'FNDE/Federal'),
    ('11111111-0000-0000-0000-000000000001', 'Serviços de segurança patrimonial', 'Segurança', 145000.00, '2025-03-10', 'VigilMax Segurança Ltda', '2025-EMP-014', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Obras de pavimentação - Medição 2', 'Obras', 680000.00, '2025-02-28', 'Construtora Viasul Ltda', '2025-EMP-015', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Fornecimento de uniformes escolares', 'Educação', 195000.00, '2025-02-15', 'Confecções Alegria Ltda', '2025-EMP-016', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Manutenção de iluminação pública', 'Infraestrutura', 68000.00, '2025-02-20', 'Eletro SP Manutenções Ltda', '2025-EMP-017', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Serviços de comunicação institucional', 'Comunicação', 42000.00, '2025-02-10', 'Agência Mídias SP', '2025-EMP-018', 'Tesouro Municipal'),
    ('11111111-0000-0000-0000-000000000001', 'Material hospitalar - Estoque HMSJRP', 'Saúde', 320000.00, '2025-02-25', 'MedSupply Distribuidora', '2025-EMP-019', 'SUS/Federal'),
    ('11111111-0000-0000-0000-000000000001', 'Reforma de equipamentos de parques', 'Infraestrutura', 38000.00, '2025-01-30', 'Metalúrgica Parque Ltda', '2025-EMP-020', 'Tesouro Municipal');

-- -------------------------------------------------------------
-- RECEITAS
-- -------------------------------------------------------------
INSERT INTO receitas (municipio_id, descricao, categoria, valor, data_receita, fonte)
VALUES
    ('11111111-0000-0000-0000-000000000001', 'IPTU - Arrecadação Abril/2025', 'IPTU', 4850000.00, '2025-04-30', 'Tributos Municipais'),
    ('11111111-0000-0000-0000-000000000001', 'ISS - Imposto sobre Serviços Março/2025', 'ISS', 3200000.00, '2025-03-31', 'Tributos Municipais'),
    ('11111111-0000-0000-0000-000000000001', 'FPM - Fundo de Participação dos Municípios Abril', 'Transferências Federais', 12500000.00, '2025-04-15', 'União/STN'),
    ('11111111-0000-0000-0000-000000000001', 'ICMS - Quota-parte Estadual Março/2025', 'Transferências Estaduais', 8300000.00, '2025-03-25', 'Estado de SP/SEFAZ'),
    ('11111111-0000-0000-0000-000000000001', 'SUS - Transferências do Sistema Único de Saúde', 'Transferências Federais', 5600000.00, '2025-04-10', 'Ministério da Saúde'),
    ('11111111-0000-0000-0000-000000000001', 'FUNDEB - Fundo da Educação', 'Transferências Federais', 9200000.00, '2025-04-05', 'FNDE/MEC'),
    ('11111111-0000-0000-0000-000000000001', 'ISSQN Retido na Fonte - Março', 'ISS', 650000.00, '2025-03-31', 'Tributos Municipais'),
    ('11111111-0000-0000-0000-000000000001', 'Taxas e Emolumentos - Alvará e Licenças', 'Taxas', 380000.00, '2025-04-20', 'Tributos Municipais'),
    ('11111111-0000-0000-0000-000000000001', 'Convênio Estadual - Pavimentação', 'Convênios', 2100000.00, '2025-02-28', 'Governo do Estado SP'),
    ('11111111-0000-0000-0000-000000000001', 'Royalties e Participações Especiais', 'Outras Receitas', 420000.00, '2025-04-30', 'ANP');

-- -------------------------------------------------------------
-- DENÚNCIAS
-- -------------------------------------------------------------
INSERT INTO denuncias (id, municipio_id, bairro_id, protocolo, titulo, descricao, categoria, status, prioridade, latitude, longitude, nome_cidadao, email_cidadao, criado_em)
VALUES
    ('88888888-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001',
     'DEN-2025-0001', 'Buraco na Rua XV de Novembro', 'Grande buraco na calçada próximo ao número 452 da Rua XV de Novembro, causando risco a pedestres, especialmente idosos', 'Pavimentação', 'RESOLVIDA', 'ALTA', -20.8195, -49.3748, 'Maria Santos', 'maria.santos@email.com', '2025-01-15 09:30:00'),

    ('88888888-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000002',
     'DEN-2025-0002', 'Lâmpada queimada - Rua das Palmeiras', 'Lâmpada apagada há mais de 3 semanas na Rua das Palmeiras altura do número 200, causando insegurança', 'Iluminação', 'RESOLVIDA', 'MEDIA', -20.8060, -49.3625, 'João Oliveira', 'joao.oliveira@gmail.com', '2025-01-20 14:15:00'),

    ('88888888-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000003',
     'DEN-2025-0003', 'Descarte irregular de lixo - Vila São Pedro', 'Terreno baldio sendo usado como depósito irregular de lixo e entulho na Rua das Flores, 850', 'Meio Ambiente', 'EM_ANDAMENTO', 'ALTA', -20.8308, -49.3902, 'Carlos Ferreira', 'carlos.f@email.com', '2025-02-03 11:00:00'),

    ('88888888-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000004',
     'DEN-2025-0004', 'Falta de médico na UBS Jardim Paulista', 'A UBS do Jardim Paulista está sem médico clínico há duas semanas, prejudicando atendimentos', 'Saúde', 'EM_ANALISE', 'URGENTE', -20.8450, -49.3680, 'Ana Costa', 'ana.costa@email.com', '2025-02-10 08:45:00'),

    ('88888888-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000005',
     'DEN-2025-0005', 'Semáforo com defeito - Av. Redentora', 'Semáforo da Av. Redentora com a Rua Abolição está piscando em amarelo há 5 dias', 'Trânsito', 'ABERTA', 'ALTA', -20.7990, -49.3830, 'Pedro Alves', 'pedro.alves@email.com', '2025-02-15 16:20:00'),

    ('88888888-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001',
     'DEN-2025-0006', 'Vazamento de água - Rua Voluntários da Pátria', 'Vazamento de água encanada na calçada há mais de uma semana desperdiçando recursos', 'Saneamento', 'RESOLVIDA', 'MEDIA', -20.8175, -49.3760, 'Lucia Mendes', 'lucia.m@email.com', '2025-02-18 10:30:00'),

    ('88888888-0000-0000-0000-000000000007', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000002',
     'DEN-2025-0007', 'Barulho excessivo de bar noturno', 'Bar na Rua Sete de Setembro faz barulho excessivo até às 3h da manhã todos os fins de semana', 'Ruído/Poluição Sonora', 'EM_ANDAMENTO', 'MEDIA', -20.8062, -49.3618, 'Roberto Lima', 'roberto.lima@email.com', '2025-03-01 22:15:00'),

    ('88888888-0000-0000-0000-000000000008', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000003',
     'DEN-2025-0008', 'Árvore com risco de queda', 'Árvore de grande porte com galhos secos apresenta risco de queda sobre fiação e casas próximas', 'Meio Ambiente', 'ABERTA', 'URGENTE', -20.8295, -49.3892, 'Fernanda Souza', 'fernanda.s@email.com', '2025-03-05 09:00:00'),

    ('88888888-0000-0000-0000-000000000009', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000004',
     'DEN-2025-0009', 'Cratera na Av. Anísio Haddad', 'Cratera formada após chuvas na Av. Anísio Haddad próximo ao colégio, oferece perigo a veículos', 'Pavimentação', 'EM_ANALISE', 'ALTA', -20.8462, -49.3676, 'Marcos Pereira', 'marcos.p@email.com', '2025-03-10 07:30:00'),

    ('88888888-0000-0000-0000-000000000010', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000005',
     'DEN-2025-0010', 'Falta de vagas na creche municipal', 'Minha filha de 2 anos está na fila da creche municipal Redentora há 8 meses sem previsão de vaga', 'Educação', 'EM_ANDAMENTO', 'MEDIA', -20.7978, -49.3815, 'Simone Rodrigues', 'simone.r@email.com', '2025-03-15 14:00:00'),

    ('88888888-0000-0000-0000-000000000011', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001',
     'DEN-2025-0011', 'Calçada danificada - Centro', 'Calçada totalmente destruída na frente do Calçadão do Centro, impossibilitando acessibilidade', 'Acessibilidade', 'ABERTA', 'MEDIA', -20.8192, -49.3745, 'Claudio Santos', 'claudio.santos@email.com', '2025-03-20 11:45:00'),

    ('88888888-0000-0000-0000-000000000012', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000002',
     'DEN-2025-0012', 'Obra parada há meses', 'Obra de reforma do terminal urbano do Boa Vista está parada há mais de 1 mês sem informação', 'Obras Públicas', 'EM_ANALISE', 'MEDIA', -20.8058, -49.3620, 'Patricia Alves', 'patricia.a@email.com', '2025-03-25 15:30:00'),

    ('88888888-0000-0000-0000-000000000013', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000003',
     'DEN-2025-0013', 'Poluição em córrego urbano', 'Córrego da Vila São Pedro recebendo despejo irregular de esgoto, causando mau cheiro e poluição', 'Meio Ambiente', 'ABERTA', 'URGENTE', -20.8312, -49.3895, 'Eduardo Costa', 'eduardo.c@email.com', '2025-04-01 10:00:00'),

    ('88888888-0000-0000-0000-000000000014', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000004',
     'DEN-2025-0014', 'Parque da praça precisando de manutenção', 'Brinquedos da praça do Jardim Paulista estão enferrujados e com parafusos soltos, risco para crianças', 'Lazer', 'ABERTA', 'MEDIA', -20.8448, -49.3672, 'Renata Silva', 'renata.s@email.com', '2025-04-05 16:00:00'),

    ('88888888-0000-0000-0000-000000000015', '11111111-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000005',
     'DEN-2025-0015', 'Ponto de ônibus sem cobertura', 'Ponto de ônibus da Av. Redentora com Rua das Acácias está sem cobertura há mais de 1 ano', 'Transporte', 'ABERTA', 'BAIXA', -20.7985, -49.3828, 'Thiago Mendes', 'thiago.m@email.com', '2025-04-08 09:15:00');

-- -------------------------------------------------------------
-- ATUALIZAÇÕES DAS DENÚNCIAS
-- -------------------------------------------------------------
INSERT INTO atualizacoes_denuncia (denuncia_id, status_anterior, status_novo, comentario, usuario_id, criado_em)
VALUES
    ('88888888-0000-0000-0000-000000000001', 'ABERTA', 'EM_ANALISE', 'Denúncia recebida e encaminhada para a Secretaria de Obras', '22222222-0000-0000-0000-000000000002', '2025-01-15 14:00:00'),
    ('88888888-0000-0000-0000-000000000001', 'EM_ANALISE', 'EM_ANDAMENTO', 'Equipe de manutenção agendada para o local', '22222222-0000-0000-0000-000000000002', '2025-01-18 10:00:00'),
    ('88888888-0000-0000-0000-000000000001', 'EM_ANDAMENTO', 'RESOLVIDA', 'Buraco tapado e calçada restaurada. Obra concluída.', '22222222-0000-0000-0000-000000000002', '2025-01-22 16:00:00'),

    ('88888888-0000-0000-0000-000000000002', 'ABERTA', 'EM_ANALISE', 'Registrado na Secretaria de Obras - equipe de iluminação notificada', '22222222-0000-0000-0000-000000000002', '2025-01-21 09:00:00'),
    ('88888888-0000-0000-0000-000000000002', 'EM_ANALISE', 'RESOLVIDA', 'Lâmpada substituída por modelo LED', '22222222-0000-0000-0000-000000000002', '2025-01-25 15:00:00'),

    ('88888888-0000-0000-0000-000000000003', 'ABERTA', 'EM_ANALISE', 'Fiscalização ambiental notificada', '22222222-0000-0000-0000-000000000002', '2025-02-05 11:00:00'),
    ('88888888-0000-0000-0000-000000000003', 'EM_ANALISE', 'EM_ANDAMENTO', 'Proprietário do terreno notificado. Remoção do lixo agendada', '22222222-0000-0000-0000-000000000002', '2025-02-10 14:00:00'),

    ('88888888-0000-0000-0000-000000000004', 'ABERTA', 'EM_ANALISE', 'Secretaria de Saúde notificada sobre ausência de médico', '22222222-0000-0000-0000-000000000002', '2025-02-11 09:00:00'),

    ('88888888-0000-0000-0000-000000000006', 'ABERTA', 'EM_ANALISE', 'SEMAE acionado para verificar o vazamento', '22222222-0000-0000-0000-000000000002', '2025-02-19 08:30:00'),
    ('88888888-0000-0000-0000-000000000006', 'EM_ANALISE', 'EM_ANDAMENTO', 'Equipe do SEMAE no local realizando reparos', '22222222-0000-0000-0000-000000000002', '2025-02-20 13:00:00'),
    ('88888888-0000-0000-0000-000000000006', 'EM_ANDAMENTO', 'RESOLVIDA', 'Vazamento reparado com sucesso', '22222222-0000-0000-0000-000000000002', '2025-02-21 17:00:00'),

    ('88888888-0000-0000-0000-000000000007', 'ABERTA', 'EM_ANALISE', 'Fiscalização de posturas municipais notificada', '22222222-0000-0000-0000-000000000002', '2025-03-03 09:00:00'),
    ('88888888-0000-0000-0000-000000000007', 'EM_ANALISE', 'EM_ANDAMENTO', 'Auto de infração aplicado. Prazo de 15 dias para adequação', '22222222-0000-0000-0000-000000000002', '2025-03-08 14:00:00');

-- -------------------------------------------------------------
-- NOTÍCIAS
-- -------------------------------------------------------------
INSERT INTO noticias (municipio_id, titulo, resumo, conteudo, imagem_url, publicado, data_publicacao, categoria)
VALUES
    ('11111111-0000-0000-0000-000000000001',
     'Nova UBS do Boa Vista terá 12 consultórios e atendimento 24h',
     'A nova Unidade Básica de Saúde do bairro Boa Vista está com 75% das obras concluídas e deve ser inaugurada até dezembro.',
     'A construção da nova Unidade Básica de Saúde (UBS) do bairro Boa Vista avança a passos largos. Com investimento de R$ 4,2 milhões provenientes do Governo Federal e Municipal, a nova unidade contará com 12 consultórios médicos, sala de vacinas, farmácia básica e atendimento 24 horas para urgências de baixa complexidade. A previsão de inauguração é para dezembro de 2024, quando a unidade passará a atender uma área com mais de 35 mil habitantes.', NULL, true, '2025-04-20 10:00:00', 'Saúde'),

    ('11111111-0000-0000-0000-000000000001',
     'Prefeitura lança programa de câmeras em 50 bairros até 2025',
     'O programa Olhos da Cidade prevê a instalação de mais de 500 câmeras de segurança em pontos estratégicos do município.',
     'O prefeito de São José do Rio Preto anunciou nesta semana o lançamento do programa "Olhos da Cidade", que prevê a instalação de 500 câmeras de monitoramento em 50 bairros da cidade até o final de 2025. O investimento total é de R$ 8,5 milhões, sendo R$ 4 milhões provenientes de convênio com o Governo do Estado. As imagens serão monitoradas em tempo real pela Central Integrada de Operações, que funcionará 24 horas por dia.', NULL, true, '2025-04-15 09:00:00', 'Segurança'),

    ('11111111-0000-0000-0000-000000000001',
     'IDEB municipal sobe para 6,4 e supera média estadual',
     'São José do Rio Preto atingiu nota 6,4 no IDEB 2024, acima da média do estado de São Paulo de 6,1.',
     'Os resultados do Índice de Desenvolvimento da Educação Básica (IDEB) 2024 mostram que São José do Rio Preto atingiu a nota 6,4, superando tanto a meta estabelecida de 6,2 quanto a média estadual de 6,1. O avanço foi impulsionado pelo programa municipal de reforço escolar, pela distribuição de tablets para estudantes do Ensino Fundamental II e pela formação continuada de professores. A meta para 2026 é alcançar nota 7,0.', NULL, true, '2025-04-10 14:00:00', 'Educação'),

    ('11111111-0000-0000-0000-000000000001',
     'Coleta seletiva chega a 90% dos bairros da cidade',
     'O programa de coleta seletiva expandiu para novos bairros e agora atende 90% da população municipal.',
     'O programa de coleta seletiva de resíduos sólidos de São José do Rio Preto atingiu a cobertura de 90% dos bairros, beneficiando mais de 420 mil habitantes. O material coletado — papel, plástico, metal e vidro — é direcionado para cooperativas de reciclagem que empregam mais de 200 catadores cadastrados. No ano passado, foram recicladas mais de 8.500 toneladas de material que seriam destinadas ao aterro sanitário. A meta é atingir 100% de cobertura até o final do ano.', NULL, true, '2025-04-05 11:00:00', 'Meio Ambiente'),

    ('11111111-0000-0000-0000-000000000001',
     'Prefeitura abre licitação para novo Parque Linear no Ribeirão',
     'O projeto do Parque Linear irá revitalizar 4,5 km de margem do córrego com ciclovia, trilhas e espaço de lazer.',
     'A Prefeitura de São José do Rio Preto abriu processo licitatório para a construção do Parque Linear às margens do Ribeirão Preto. O projeto, elaborado por equipe de arquitetos e urbanistas, prevê a criação de 4,5 km de área verde com ciclovia, pista de caminhada, playground, academia ao ar livre, quiosques e iluminação LED solar. O investimento total é de R$ 2,4 milhões, com recursos do Governo Federal via PAC Cidades. As obras devem iniciar em janeiro de 2025 e têm prazo de 12 meses para conclusão.', NULL, true, '2025-03-28 16:00:00', 'Meio Ambiente');
