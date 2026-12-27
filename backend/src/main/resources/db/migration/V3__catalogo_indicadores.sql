-- Categorias e indicadores usados por todas as prefeituras.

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
