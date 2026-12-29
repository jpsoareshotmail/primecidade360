-- Serviços, agenda, telefones e publicações oficiais do site, editados pelo administrador.
CREATE TABLE portal_itens (
    id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id  UUID         NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    tipo          VARCHAR(12)  NOT NULL CHECK (tipo IN ('SERVICO', 'EVENTO', 'TELEFONE', 'PUBLICACAO')),
    titulo        VARCHAR(200) NOT NULL,
    grupo         VARCHAR(100),
    descricao     VARCHAR(500),
    local         VARCHAR(250),
    telefone      VARCHAR(40),
    horario       VARCHAR(150),
    data          DATE,
    link          VARCHAR(500),
    criado_em     TIMESTAMP    NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_portal_itens_municipio ON portal_itens (municipio_id, tipo);

-- Foto da seção "A cidade" e autoria das fotos
ALTER TABLE portal_imagens DROP CONSTRAINT portal_imagens_tipo_check;
ALTER TABLE portal_imagens ADD CONSTRAINT portal_imagens_tipo_check CHECK (tipo IN ('BRASAO', 'CAPA', 'CIDADE'));
ALTER TABLE portal_conteudo ADD COLUMN credito_capa VARCHAR(200), ADD COLUMN credito_cidade VARCHAR(200);

ALTER TABLE noticias ADD COLUMN imagem_credito VARCHAR(200);
CREATE TABLE noticia_imagens (
    noticia_id UUID        PRIMARY KEY REFERENCES noticias(id) ON DELETE CASCADE,
    formato    VARCHAR(20) NOT NULL,
    conteudo   BYTEA       NOT NULL
);
