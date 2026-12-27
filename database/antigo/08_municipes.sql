-- =============================================================
-- PrimeCidade 360 - Munícipes
-- =============================================================
SET search_path TO public;

CREATE TABLE IF NOT EXISTS municipes (
    id                  UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id        UUID         NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,

    -- Dados pessoais
    nome                VARCHAR(200) NOT NULL,
    cpf                 VARCHAR(14),
    data_nascimento     DATE,
    sexo                VARCHAR(20),
    estado_civil        VARCHAR(30),
    naturalidade        VARCHAR(100),
    nacionalidade       VARCHAR(50)  DEFAULT 'Brasileiro(a)',

    -- Contato
    telefone            VARCHAR(20),
    celular             VARCHAR(20),
    email               VARCHAR(200),

    -- Endereço
    cep                 VARCHAR(10),
    logradouro          VARCHAR(300),
    numero              VARCHAR(20),
    complemento         VARCHAR(100),
    bairro              VARCHAR(100),
    cidade              VARCHAR(100),
    uf                  CHAR(2),

    -- Documentos
    rg                  VARCHAR(30),
    rg_orgao_emissor    VARCHAR(30),
    rg_data_emissao     DATE,
    titulo_eleitor      VARCHAR(20),
    zona_eleitoral      VARCHAR(10),
    secao_eleitoral     VARCHAR(10),
    pis_pasep           VARCHAR(20),

    -- Dados sociais
    nis                 VARCHAR(20),
    cns                 VARCHAR(20),
    deficiencia         VARCHAR(30),
    escolaridade        VARCHAR(60),
    renda_familiar      NUMERIC(12, 2),
    situacao_ocupacional VARCHAR(40),
    observacoes         TEXT,

    ativo               BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em           TIMESTAMP    NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMP    NOT NULL DEFAULT NOW(),

    UNIQUE (municipio_id, cpf)
);

CREATE INDEX IF NOT EXISTS idx_municipes_municipio  ON municipes(municipio_id);
CREATE INDEX IF NOT EXISTS idx_municipes_nome       ON municipes(municipio_id, nome);
CREATE INDEX IF NOT EXISTS idx_municipes_cpf        ON municipes(cpf);
