-- =============================================================
-- PrimeCidade 360 - Vínculo empresa_id em imóveis
-- =============================================================
SET search_path TO public;

ALTER TABLE imoveis ADD COLUMN IF NOT EXISTS empresa_id UUID REFERENCES empresas(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_imoveis_empresa ON imoveis(empresa_id);
