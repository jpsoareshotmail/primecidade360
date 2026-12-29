-- Conta do cidadão no site. Nome, e-mail e senha ficam em usuarios, com perfil CIDADAO.
CREATE TABLE cidadaos (
    usuario_id      UUID        PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    municipio_id    UUID        NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    cpf             VARCHAR(11) NOT NULL,
    data_nascimento DATE        NOT NULL,
    telefone        VARCHAR(30),
    confirmado_em   TIMESTAMP,  -- abriu o link enviado ao e-mail
    verificado_em   TIMESTAMP,  -- identidade confirmada: libera impostos e imóveis
    verificado_por  UUID        REFERENCES usuarios(id) ON DELETE SET NULL,
    criado_em       TIMESTAMP   NOT NULL DEFAULT NOW()
);
-- O CPF só fica reservado depois da confirmação: cadastrar o de outra pessoa não a impede de entrar
CREATE UNIQUE INDEX uk_cidadaos_cpf_verificado ON cidadaos (municipio_id, cpf) WHERE verificado_em IS NOT NULL;
CREATE INDEX idx_cidadaos_municipio ON cidadaos (municipio_id, criado_em);

-- Link de uso único para criar ou trocar a senha. Guarda só o resumo do código.
CREATE TABLE links_senha (
    usuario_id UUID        PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    codigo     VARCHAR(64) NOT NULL UNIQUE,
    expira_em  TIMESTAMP   NOT NULL,
    criado_em  TIMESTAMP   NOT NULL
);

-- Perguntas frequentes e vagas de emprego no site
ALTER TABLE portal_itens DROP CONSTRAINT portal_itens_tipo_check;
ALTER TABLE portal_itens ADD CONSTRAINT portal_itens_tipo_check
    CHECK (tipo IN ('SERVICO', 'EVENTO', 'TELEFONE', 'PUBLICACAO', 'PERGUNTA', 'VAGA'));
ALTER TABLE portal_itens ALTER COLUMN descricao TYPE VARCHAR(2000);
