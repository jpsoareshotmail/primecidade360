-- Atendimento ao cidadão: protocolo digital, ouvidoria e pedidos de informação (e-SIC).

CREATE TABLE setores (
    id           UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id UUID         NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    nome         VARCHAR(100) NOT NULL,
    ativo        BOOLEAN      NOT NULL DEFAULT TRUE,
    UNIQUE (municipio_id, nome)
);

CREATE TABLE atendimentos (
    id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    municipio_id  UUID         NOT NULL REFERENCES municipios(id) ON DELETE CASCADE,
    bairro_id     UUID         REFERENCES bairros(id) ON DELETE SET NULL,
    setor_id      UUID         REFERENCES setores(id) ON DELETE SET NULL,
    usuario_id    UUID         REFERENCES usuarios(id) ON DELETE SET NULL,
    protocolo     VARCHAR(20)  NOT NULL UNIQUE,
    chave_hash    VARCHAR(100),
    tipo          VARCHAR(20)  NOT NULL CHECK (tipo IN ('PROTOCOLO', 'OUVIDORIA', 'ESIC')),
    assunto       VARCHAR(100) NOT NULL,
    titulo        VARCHAR(300) NOT NULL,
    descricao     TEXT         NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'ABERTO'
        CHECK (status IN ('ABERTO', 'EM_ANALISE', 'EM_ANDAMENTO', 'AGUARDANDO_CIDADAO', 'CONCLUIDO', 'ARQUIVADO')),
    prioridade    VARCHAR(20)  NOT NULL DEFAULT 'MEDIA' CHECK (prioridade IN ('BAIXA', 'MEDIA', 'ALTA', 'URGENTE')),
    resultado     VARCHAR(20)  CHECK (resultado IN ('ATENDIDO', 'PARCIAL', 'NAO_ATENDIDO')),
    prazo         DATE         NOT NULL,
    prorrogado    BOOLEAN      NOT NULL DEFAULT FALSE,
    anonimo       BOOLEAN      NOT NULL DEFAULT FALSE,
    nome          VARCHAR(150),
    documento     VARCHAR(20),
    email         VARCHAR(200),
    telefone      VARCHAR(30),
    foto_url      TEXT,
    latitude      NUMERIC(10, 7),
    longitude     NUMERIC(10, 7),
    criado_em     TIMESTAMP    NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMP    NOT NULL DEFAULT NOW(),
    concluido_em  TIMESTAMP
);
CREATE INDEX idx_atendimentos_fila    ON atendimentos (municipio_id, status, prazo);
CREATE INDEX idx_atendimentos_usuario ON atendimentos (usuario_id);

CREATE TABLE atendimento_andamentos (
    id             UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    atendimento_id UUID        NOT NULL REFERENCES atendimentos(id) ON DELETE CASCADE,
    acao           VARCHAR(20) NOT NULL,
    status         VARCHAR(20) NOT NULL,
    setor_nome     VARCHAR(100),
    comentario     TEXT,
    publico        BOOLEAN     NOT NULL,
    usuario_id     UUID        REFERENCES usuarios(id) ON DELETE SET NULL,
    criado_em      TIMESTAMP   NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_andamentos_atendimento ON atendimento_andamentos (atendimento_id, criado_em);

CREATE TABLE atendimento_anexos (
    id             UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    atendimento_id UUID         NOT NULL REFERENCES atendimentos(id) ON DELETE CASCADE,
    andamento_id   UUID         NOT NULL REFERENCES atendimento_andamentos(id) ON DELETE CASCADE,
    nome           VARCHAR(200) NOT NULL,
    tipo           VARCHAR(100) NOT NULL,
    tamanho        INTEGER      NOT NULL,
    conteudo       BYTEA        NOT NULL
);
CREATE INDEX idx_anexos_atendimento ON atendimento_anexos (atendimento_id);

-- Traz as denúncias existentes. A tabela antiga fica como está, só para consulta.
INSERT INTO atendimentos (id, municipio_id, bairro_id, protocolo, tipo, assunto, titulo, descricao, status, prioridade,
                          prazo, nome, email, foto_url, latitude, longitude, criado_em, atualizado_em, concluido_em)
SELECT d.id, d.municipio_id, d.bairro_id, d.protocolo, 'OUVIDORIA', COALESCE(d.categoria, 'Outros'), d.titulo, d.descricao,
       CASE d.status::text WHEN 'ABERTA' THEN 'ABERTO' WHEN 'RESOLVIDA' THEN 'CONCLUIDO'
                           WHEN 'ARQUIVADA' THEN 'ARQUIVADO' ELSE d.status::text END,
       d.prioridade::text, d.criado_em::date + 30, d.nome_cidadao, d.email_cidadao, d.foto_url, d.latitude, d.longitude,
       d.criado_em, d.atualizado_em,
       CASE WHEN d.status::text IN ('RESOLVIDA', 'ARQUIVADA') THEN d.atualizado_em END
FROM denuncias d
WHERE NOT EXISTS (SELECT 1 FROM atendimentos a WHERE a.id = d.id);

INSERT INTO atendimento_andamentos (id, atendimento_id, acao, status, comentario, publico, usuario_id, criado_em)
SELECT u.id, u.denuncia_id,
       CASE u.status_novo::text WHEN 'ABERTA' THEN 'ABERTURA' WHEN 'RESOLVIDA' THEN 'CONCLUIR'
                                WHEN 'ARQUIVADA' THEN 'ARQUIVAR' ELSE 'RESPONDER' END,
       CASE u.status_novo::text WHEN 'ABERTA' THEN 'ABERTO' WHEN 'RESOLVIDA' THEN 'CONCLUIDO'
                                WHEN 'ARQUIVADA' THEN 'ARQUIVADO' ELSE u.status_novo::text END,
       u.comentario, TRUE, u.usuario_id, u.criado_em
FROM atualizacoes_denuncia u
WHERE NOT EXISTS (SELECT 1 FROM atendimento_andamentos x WHERE x.id = u.id);

INSERT INTO atendimento_andamentos (atendimento_id, acao, status, publico, criado_em)
SELECT a.id, 'ABERTURA', 'ABERTO', TRUE, a.criado_em FROM atendimentos a
WHERE NOT EXISTS (SELECT 1 FROM atendimento_andamentos x WHERE x.atendimento_id = a.id AND x.acao = 'ABERTURA');
