-- =============================================================
-- PrimeCidade 360 - Taxa de iluminação pública em imóveis
-- =============================================================
SET search_path TO public;

ALTER TABLE imoveis ADD COLUMN IF NOT EXISTS taxa_iluminacao NUMERIC(12,2);
