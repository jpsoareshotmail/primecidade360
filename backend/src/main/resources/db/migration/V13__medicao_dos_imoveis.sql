-- Áreas medidas por imagem aérea, comparadas com o cadastro do IPTU.
-- Contornos em GeoJSON: não depende da extensão PostGIS no servidor.
CREATE TABLE medicoes_imoveis (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    municipio_id             UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    imovel_id                UUID REFERENCES imoveis(id) ON DELETE SET NULL, -- nulo: construção sem cadastro
    codigo                   VARCHAR(20) NOT NULL,
    latitude                 DOUBLE PRECISION NOT NULL,
    longitude                DOUBLE PRECISION NOT NULL,
    lote                     JSONB,
    construcoes              JSONB NOT NULL,
    area_medida              NUMERIC(10,2) NOT NULL CHECK (area_medida >= 0), -- projeção do telhado
    area_lote                NUMERIC(10,2),
    fonte                    VARCHAR(200) NOT NULL,
    situacao                 VARCHAR(12) NOT NULL DEFAULT 'PENDENTE'
        CHECK (situacao IN ('PENDENTE','VISTORIADA','NOTIFICADA','CONTESTADA','APLICADA','DESCARTADA')),
    construida_apurada       NUMERIC(10,2),
    terreno_apurado          NUMERIC(10,2),
    pavimentos               INTEGER,
    observacao               VARCHAR(2000),
    vistoriada_em            TIMESTAMP,
    notificada_em            TIMESTAMP,
    prazo                    DATE,
    aceita_em                TIMESTAMP,
    contestacao              VARCHAR(2000),
    resposta                 VARCHAR(2000),
    encerrada_em             TIMESTAMP,
    construida_anterior      NUMERIC(10,2),
    terreno_anterior         NUMERIC(10,2),
    UNIQUE (municipio_id, codigo)
);
CREATE INDEX idx_medicoes_posicao ON medicoes_imoveis (municipio_id, latitude, longitude);
CREATE INDEX idx_medicoes_imovel ON medicoes_imoveis (imovel_id);
CREATE UNIQUE INDEX uk_medicoes_imovel_aberta ON medicoes_imoveis (imovel_id)
    WHERE situacao NOT IN ('APLICADA','DESCARTADA');

CREATE TABLE medicoes_fotos (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    medicao_id   UUID NOT NULL REFERENCES medicoes_imoveis(id) ON DELETE CASCADE,
    formato      VARCHAR(20) NOT NULL,
    conteudo     BYTEA NOT NULL,
    criado_em    TIMESTAMP NOT NULL
);
CREATE INDEX idx_medicoes_fotos ON medicoes_fotos (medicao_id);

-- Quem fez o quê e quando: a cobrança pode ser discutida depois.
CREATE TABLE medicoes_andamentos (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    medicao_id   UUID NOT NULL REFERENCES medicoes_imoveis(id) ON DELETE CASCADE,
    acao         VARCHAR(20) NOT NULL,
    texto        VARCHAR(2500),
    autor_id     UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    criado_em    TIMESTAMP NOT NULL
);
CREATE INDEX idx_medicoes_andamentos ON medicoes_andamentos (medicao_id, criado_em);
