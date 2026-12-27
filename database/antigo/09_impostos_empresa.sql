-- =============================================================
-- PrimeCidade 360 - Impostos por Empresa
-- =============================================================
SET search_path TO public;

CREATE TABLE IF NOT EXISTS impostos_empresa (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    municipio_id    UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    tipo            VARCHAR(60) NOT NULL,
    descricao       VARCHAR(300),
    competencia     DATE NOT NULL,
    vencimento      DATE NOT NULL,
    valor           NUMERIC(12,2) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',
    data_pagamento  DATE,
    valor_pago      NUMERIC(12,2),
    observacao      TEXT,
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_impostos_empresa_empresa   ON impostos_empresa(empresa_id);
CREATE INDEX IF NOT EXISTS idx_impostos_empresa_municipio ON impostos_empresa(municipio_id);
CREATE INDEX IF NOT EXISTS idx_impostos_empresa_status    ON impostos_empresa(status);
