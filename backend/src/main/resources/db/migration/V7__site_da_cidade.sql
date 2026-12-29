-- Conteúdo da página pública de cada prefeitura, editado pelo administrador.
CREATE TABLE portal_conteudo (
    municipio_id  UUID         PRIMARY KEY REFERENCES municipios(id) ON DELETE CASCADE,
    titulo        VARCHAR(120),
    mensagem      VARCHAR(400),
    aviso         VARCHAR(300),
    sobre         TEXT,
    prefeito      VARCHAR(150),
    endereco      VARCHAR(250),
    telefone      VARCHAR(40),
    email         VARCHAR(200),
    horario       VARCHAR(150),
    instagram     VARCHAR(300),
    facebook      VARCHAR(300),
    atualizado_em TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE portal_imagens (
    id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id  UUID        NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    tipo          VARCHAR(10) NOT NULL CHECK (tipo IN ('BRASAO', 'CAPA')),
    formato       VARCHAR(20) NOT NULL,
    conteudo      BYTEA       NOT NULL,
    atualizado_em TIMESTAMP   NOT NULL DEFAULT NOW(),
    UNIQUE (municipio_id, tipo)
);
