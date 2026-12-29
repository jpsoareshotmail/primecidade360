-- =============================================================
-- Dados fictícios de demonstração — valores dos indicadores
-- Município: Mairiporã - SP
-- =============================================================

-- ── SAÚDE ────────────────────────────────────────────────────

-- Tempo Médio de Espera UPA (MENSAL) — melhorando ao longo do tempo
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 38.0, '2024-05-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 36.5, '2024-06-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 35.0, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 34.2, '2024-08-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 33.0, '2024-09-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 32.0, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 31.0, '2024-11-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 30.5, '2024-12-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 29.5, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 28.8, '2025-02-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 28.2, '2025-03-01'),
  ('55555555-0000-0000-0000-000000000002', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 28.0, '2025-04-01');

-- Leitos por 1000 Habitantes (TRIMESTRAL)
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000004', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 3.5, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000004', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 3.6, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000004', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 3.7, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000004', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 3.8, '2025-04-01');

-- ── EDUCAÇÃO ──────────────────────────────────────────────────

-- Taxa de Matrícula na Educação Básica (ANUAL)
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000005', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 97.2, '2022-01-01'),
  ('55555555-0000-0000-0000-000000000005', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 97.8, '2023-01-01'),
  ('55555555-0000-0000-0000-000000000005', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 98.5, '2024-01-01');

-- Taxa de Evasão Escolar (ANUAL) — melhorando
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000007', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 2.5, '2022-01-01'),
  ('55555555-0000-0000-0000-000000000007', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 2.1, '2023-01-01'),
  ('55555555-0000-0000-0000-000000000007', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 1.8, '2024-01-01');

-- Alunos por Professor (TRIMESTRAL)
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000008', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 20.5, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000008', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 20.2, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000008', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 19.8, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000008', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 19.5, '2025-04-01');

-- ── SEGURANÇA ─────────────────────────────────────────────────

-- Furtos e Roubos (MENSAL) — redução gradual
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 248, '2024-05-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 235, '2024-06-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 242, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 238, '2024-08-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 230, '2024-09-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 225, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 221, '2024-11-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 215, '2024-12-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 212, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 224, '2025-02-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 219, '2025-03-01'),
  ('55555555-0000-0000-0000-000000000010', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 218, '2025-04-01');

-- Tempo Resposta PM (MENSAL) — melhorando
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 9.5, '2024-05-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 9.2, '2024-06-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 8.8, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 8.5, '2024-08-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 8.2, '2024-09-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 8.0, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 7.8, '2024-11-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 7.6, '2024-12-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 7.5, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 7.5, '2025-02-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 7.5, '2025-03-01'),
  ('55555555-0000-0000-0000-000000000011', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 7.5, '2025-04-01');

-- ── FINANÇAS ──────────────────────────────────────────────────

-- Receita Corrente Líquida (MENSAL) — crescimento estável
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 82500000, '2024-05-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 83100000, '2024-06-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 83800000, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 84200000, '2024-08-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 84900000, '2024-09-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 85300000, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 85800000, '2024-11-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 86200000, '2024-12-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 86800000, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 87100000, '2025-02-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 87500000, '2025-03-01'),
  ('55555555-0000-0000-0000-000000000012', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 87200000, '2025-04-01');

-- Índice de Endividamento (TRIMESTRAL) — reduzindo
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000014', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 25.8, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000014', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 24.6, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000014', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 23.5, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000014', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 22.5, '2025-04-01');

-- Arrecadação de IPTU (MENSAL) — sazonalidade: pico em jan-abr
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'),  850000, '2024-05-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'),  780000, '2024-06-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'),  820000, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'),  900000, '2024-08-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'),  830000, '2024-09-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'),  860000, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'),  890000, '2024-11-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'),  920000, '2024-12-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 5200000, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 4100000, '2025-02-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 3800000, '2025-03-01'),
  ('55555555-0000-0000-0000-000000000015', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 4850000, '2025-04-01');

-- ── INFRAESTRUTURA ────────────────────────────────────────────

-- Cobertura de Asfalto (TRIMESTRAL) — crescimento lento
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000016', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 87.2, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000016', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 88.0, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000016', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 88.8, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000016', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 89.5, '2025-04-01');

-- Cobertura de Esgoto (TRIMESTRAL) — já próxima da meta
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000017', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 96.8, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000017', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 97.2, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000017', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 97.8, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000017', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 98.2, '2025-04-01');

-- Iluminação Pública LED (MENSAL) — expansão constante
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 72.0, '2024-05-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 73.5, '2024-06-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 75.0, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 76.2, '2024-08-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 77.8, '2024-09-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 79.2, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 80.5, '2024-11-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 81.8, '2024-12-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 82.6, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 83.4, '2025-02-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 84.2, '2025-03-01'),
  ('55555555-0000-0000-0000-000000000018', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 85.3, '2025-04-01');

-- ── MEIO AMBIENTE ─────────────────────────────────────────────

-- Área Verde per capita (ANUAL)
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000020', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 15.2, '2022-01-01'),
  ('55555555-0000-0000-0000-000000000020', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 15.8, '2023-01-01'),
  ('55555555-0000-0000-0000-000000000020', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 16.2, '2024-01-01');

-- Índice de Qualidade do Ar (MENSAL) — sazonalidade: piora no inverno (jun-ago)
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 38, '2024-05-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 46, '2024-06-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 54, '2024-07-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 52, '2024-08-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 48, '2024-09-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 44, '2024-10-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 41, '2024-11-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 39, '2024-12-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 40, '2025-01-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 38, '2025-02-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 40, '2025-03-01'),
  ('55555555-0000-0000-0000-000000000021', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 42, '2025-04-01');

-- Cobertura Atenção Básica
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 88.5, '2024-05-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 89.2, '2024-06-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 89.8, '2024-07-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 90.1, '2024-08-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 90.7, '2024-09-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 91.2, '2024-10-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 91.8, '2024-11-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 92.3, '2024-12-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 92.5, '2025-01-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 93.0, '2025-02-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 93.4, '2025-03-01'),
    ('55555555-0000-0000-0000-000000000001', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 93.8, '2025-04-01');

-- Taxa de Vacinação
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 94.2, '2024-05-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 94.8, '2024-06-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 95.5, '2024-07-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 95.9, '2024-08-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 96.1, '2024-09-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 96.4, '2024-10-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 96.8, '2024-11-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 97.0, '2024-12-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 97.2, '2025-01-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 97.5, '2025-02-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 97.8, '2025-03-01'),
    ('55555555-0000-0000-0000-000000000003', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 97.9, '2025-04-01');

-- IDEB Municipal
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000006', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 5.8, '2022-01-01'),
    ('55555555-0000-0000-0000-000000000006', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 6.1, '2023-01-01'),
    ('55555555-0000-0000-0000-000000000006', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 6.4, '2024-01-01');

-- Taxa de Homicídios
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 12.3, '2024-05-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 11.8, '2024-06-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 11.5, '2024-07-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 11.2, '2024-08-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 10.9, '2024-09-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 10.5, '2024-10-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 10.1, '2024-11-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 9.8,  '2024-12-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 9.5,  '2025-01-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 9.2,  '2025-02-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 9.0,  '2025-03-01'),
    ('55555555-0000-0000-0000-000000000009', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 8.7,  '2025-04-01');

-- Execução Orçamentária
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 72.1, '2024-05-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 75.3, '2024-06-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 78.5, '2024-07-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 81.0, '2024-08-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 83.2, '2024-09-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 85.6, '2024-10-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 87.4, '2024-11-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 89.2, '2024-12-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 15.3, '2025-01-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 22.7, '2025-02-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 31.4, '2025-03-01'),
    ('55555555-0000-0000-0000-000000000013', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 39.8, '2025-04-01');

-- Coleta Seletiva
INSERT INTO valores_indicador (indicador_id, municipio_id, valor, data_referencia) VALUES
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 75.0, '2024-05-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 76.5, '2024-06-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 78.0, '2024-07-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 79.2, '2024-08-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 80.5, '2024-09-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 82.0, '2024-10-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 83.5, '2024-11-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 85.0, '2024-12-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 86.0, '2025-01-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 87.5, '2025-02-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 89.0, '2025-03-01'),
    ('55555555-0000-0000-0000-000000000019', (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), 90.2, '2025-04-01');
