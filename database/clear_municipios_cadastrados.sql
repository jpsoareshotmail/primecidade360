-- =============================================================
-- Apaga todos os municípios cadastrados via formulário de cadastro
-- (preserva apenas o município semente de id fixo)
--
-- Efeitos em cascata (todos ON DELETE CASCADE):
--   usuarios, bairros, obras, denuncias, contratos,
--   despesas, receitas, noticias → registros deletados
-- =============================================================

BEGIN;

-- Visualizar o que será removido antes de confirmar
SELECT id, nome, estado, cnpj, criado_em
FROM   municipios
WHERE  id != '11111111-0000-0000-0000-000000000001'
ORDER  BY criado_em;

-- Remover
DELETE FROM municipios
WHERE  id != '11111111-0000-0000-0000-000000000001';

-- Confirmar
-- COMMIT;

-- Para apagar TODOS (incluindo o município semente):
-- DELETE FROM municipios;
-- COMMIT;
