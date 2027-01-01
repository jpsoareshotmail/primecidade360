-- Todas as construções vistas por satélite na cidade, antes de comparar com o cadastro.
-- Carregadas por deploy/carregar-construcoes.sh.
CREATE TABLE construcoes_mapeadas (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    municipio_id UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    latitude     DOUBLE PRECISION NOT NULL,
    longitude    DOUBLE PRECISION NOT NULL,
    area         NUMERIC(10,2) NOT NULL, -- projeção do telhado
    confianca    NUMERIC(4,3) NOT NULL,  -- de 0 a 1, dada por quem gerou o contorno
    contorno     JSONB NOT NULL
);
CREATE INDEX idx_construcoes_posicao ON construcoes_mapeadas (municipio_id, latitude, longitude);
