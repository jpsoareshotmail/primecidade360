-- =============================================================
-- PrimeCidade 360 - Registros de Módulos Setoriais
-- =============================================================
SET search_path TO public;

CREATE TABLE IF NOT EXISTS registros_modulo (
    id              UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id    UUID         NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    modulo          VARCHAR(50)  NOT NULL,
    funcionalidade  VARCHAR(100) NOT NULL,
    titulo          VARCHAR(500) NOT NULL,
    status          VARCHAR(50),
    dados           TEXT         NOT NULL DEFAULT '{}',
    criado_em       TIMESTAMP    NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reg_modulo_municipio
    ON registros_modulo(municipio_id);

CREATE INDEX IF NOT EXISTS idx_reg_modulo_lookup
    ON registros_modulo(municipio_id, modulo, funcionalidade);

CREATE INDEX IF NOT EXISTS idx_reg_modulo_stats
    ON registros_modulo(municipio_id, modulo);
