-- =============================================================
-- PrimeCidade 360 - Tabelas
-- =============================================================
SET search_path TO public;

-- -------------------------------------------------------------
-- MUNICIPIOS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS municipios (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome            VARCHAR(150) NOT NULL,
    estado          CHAR(2) NOT NULL,
    codigo_ibge     VARCHAR(10) UNIQUE,
    populacao       INTEGER,
    area_km2        NUMERIC(10, 2),
    latitude        NUMERIC(10, 7),
    longitude       NUMERIC(10, 7),
    brasao_url      TEXT,
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- USUARIOS
-- -------------------------------------------------------------
CREATE TYPE perfil_usuario AS ENUM ('ADMIN', 'GESTOR', 'CIDADAO', 'VEREADOR');

CREATE TABLE IF NOT EXISTS usuarios (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome            VARCHAR(150) NOT NULL,
    email           VARCHAR(200) NOT NULL UNIQUE,
    senha_hash      VARCHAR(255) NOT NULL,
    perfil          perfil_usuario NOT NULL DEFAULT 'CIDADAO',
    municipio_id    UUID REFERENCES municipios(id) ON DELETE CASCADE,
    ativo           BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- BAIRROS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bairros (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id    UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    nome            VARCHAR(150) NOT NULL,
    populacao       INTEGER,
    area_km2        NUMERIC(8, 2),
    latitude        NUMERIC(10, 7),
    longitude       NUMERIC(10, 7),
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- CATEGORIAS DE INDICADOR
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categorias_indicador (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome        VARCHAR(100) NOT NULL UNIQUE,
    icone       VARCHAR(50),
    cor         VARCHAR(20),
    descricao   TEXT,
    ordem       SMALLINT NOT NULL DEFAULT 0
);

-- -------------------------------------------------------------
-- INDICADORES
-- -------------------------------------------------------------
CREATE TYPE periodicidade_indicador AS ENUM ('MENSAL', 'TRIMESTRAL', 'ANUAL');

CREATE TABLE IF NOT EXISTS indicadores (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    categoria_id    UUID NOT NULL REFERENCES categorias_indicador(id) ON DELETE RESTRICT,
    nome            VARCHAR(200) NOT NULL,
    descricao       TEXT,
    unidade_medida  VARCHAR(50),
    meta_valor      NUMERIC(15, 4),
    meta_ano        SMALLINT,
    fonte           VARCHAR(200),
    periodicidade   periodicidade_indicador NOT NULL DEFAULT 'MENSAL',
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- VALORES DE INDICADOR
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS valores_indicador (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    indicador_id    UUID NOT NULL REFERENCES indicadores(id) ON DELETE CASCADE,
    municipio_id    UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    bairro_id       UUID REFERENCES bairros(id) ON DELETE SET NULL,
    valor           NUMERIC(15, 4) NOT NULL,
    data_referencia DATE NOT NULL,
    observacao      TEXT,
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- OBRAS
-- -------------------------------------------------------------
CREATE TYPE status_obra AS ENUM ('PLANEJADA', 'EM_EXECUCAO', 'CONCLUIDA', 'PARALISADA', 'CANCELADA');

CREATE TABLE IF NOT EXISTS obras (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id            UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    bairro_id               UUID REFERENCES bairros(id) ON DELETE SET NULL,
    titulo                  VARCHAR(300) NOT NULL,
    descricao               TEXT,
    categoria               VARCHAR(100),
    valor_contrato          NUMERIC(15, 2),
    valor_executado         NUMERIC(15, 2) DEFAULT 0,
    percentual_execucao     NUMERIC(5, 2) DEFAULT 0,
    data_inicio             DATE,
    data_prevista_fim       DATE,
    data_conclusao          DATE,
    status                  status_obra NOT NULL DEFAULT 'PLANEJADA',
    latitude                NUMERIC(10, 7),
    longitude               NUMERIC(10, 7),
    responsavel             VARCHAR(200),
    criado_em               TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em           TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- CONTRATOS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contratos (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id        UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    numero              VARCHAR(50) NOT NULL,
    objeto              TEXT NOT NULL,
    fornecedor_nome     VARCHAR(200) NOT NULL,
    fornecedor_cnpj     VARCHAR(20),
    valor               NUMERIC(15, 2) NOT NULL,
    data_assinatura     DATE,
    data_inicio         DATE,
    data_fim            DATE,
    modalidade          VARCHAR(100),
    status              VARCHAR(50),
    link_documento      TEXT,
    criado_em           TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- DESPESAS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS despesas (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id    UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    descricao       TEXT NOT NULL,
    categoria       VARCHAR(100),
    valor           NUMERIC(15, 2) NOT NULL,
    data_despesa    DATE NOT NULL,
    credor          VARCHAR(200),
    numero_empenho  VARCHAR(50),
    fonte_recurso   VARCHAR(100),
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- RECEITAS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS receitas (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id    UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    descricao       TEXT NOT NULL,
    categoria       VARCHAR(100),
    valor           NUMERIC(15, 2) NOT NULL,
    data_receita    DATE NOT NULL,
    fonte           VARCHAR(200),
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- DENUNCIAS
-- -------------------------------------------------------------
CREATE TYPE status_denuncia AS ENUM ('ABERTA', 'EM_ANALISE', 'EM_ANDAMENTO', 'RESOLVIDA', 'ARQUIVADA');
CREATE TYPE prioridade_denuncia AS ENUM ('BAIXA', 'MEDIA', 'ALTA', 'URGENTE');

CREATE TABLE IF NOT EXISTS denuncias (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id    UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    bairro_id       UUID REFERENCES bairros(id) ON DELETE SET NULL,
    protocolo       VARCHAR(20) NOT NULL UNIQUE,
    titulo          VARCHAR(300) NOT NULL,
    descricao       TEXT NOT NULL,
    categoria       VARCHAR(100),
    status          status_denuncia NOT NULL DEFAULT 'ABERTA',
    prioridade      prioridade_denuncia NOT NULL DEFAULT 'MEDIA',
    foto_url        TEXT,
    latitude        NUMERIC(10, 7),
    longitude       NUMERIC(10, 7),
    nome_cidadao    VARCHAR(150),
    email_cidadao   VARCHAR(200),
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- ATUALIZACOES DE DENUNCIA
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS atualizacoes_denuncia (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    denuncia_id     UUID NOT NULL REFERENCES denuncias(id) ON DELETE CASCADE,
    status_anterior status_denuncia,
    status_novo     status_denuncia NOT NULL,
    comentario      TEXT,
    usuario_id      UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- NOTICIAS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS noticias (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id    UUID NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    titulo          VARCHAR(300) NOT NULL,
    resumo          TEXT,
    conteudo        TEXT,
    imagem_url      TEXT,
    publicado       BOOLEAN NOT NULL DEFAULT FALSE,
    data_publicacao TIMESTAMP,
    categoria       VARCHAR(100),
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- ACEITE DE TERMOS
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS aceite_termos (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id   UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    versao       VARCHAR(20) NOT NULL DEFAULT '1.0',
    ip           VARCHAR(45),
    user_agent   TEXT,
    aceito_em    TIMESTAMP NOT NULL DEFAULT NOW()
);
