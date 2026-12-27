-- Fila de avisos por e-mail ao cidadão. O agendador do backend envia e repete em caso de falha temporária.
CREATE TABLE email_fila (
    id                UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    atendimento_id    UUID         NOT NULL REFERENCES atendimentos(id) ON DELETE CASCADE,
    acao              VARCHAR(20)  NOT NULL,
    destinatario      VARCHAR(200) NOT NULL,
    assunto           VARCHAR(200) NOT NULL,
    corpo             TEXT         NOT NULL,
    status            VARCHAR(20)  NOT NULL DEFAULT 'PENDENTE'
        CHECK (status IN ('PENDENTE', 'ENVIANDO', 'ENVIADO', 'FALHOU')),
    tentativas        INTEGER      NOT NULL DEFAULT 0,
    erro              VARCHAR(500),
    -- PENDENTE: quando tentar. ENVIANDO: até quando esperar antes de devolver à fila.
    proxima_tentativa TIMESTAMP    NOT NULL DEFAULT NOW(),
    criado_em         TIMESTAMP    NOT NULL DEFAULT NOW(),
    enviado_em        TIMESTAMP
);
CREATE INDEX idx_email_fila_pendentes    ON email_fila (proxima_tentativa) WHERE status IN ('PENDENTE', 'ENVIANDO');
CREATE INDEX idx_email_fila_destinatario ON email_fila (destinatario, criado_em);
CREATE INDEX idx_email_fila_atendimento  ON email_fila (atendimento_id);
