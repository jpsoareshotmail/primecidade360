-- Conversa entre o cidadão com conta e a equipe da prefeitura. Cada cidadão tem uma conversa.
CREATE TABLE chat_mensagens (
    id           UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
    cidadao_id   UUID          NOT NULL REFERENCES cidadaos(usuario_id) ON DELETE CASCADE,
    da_prefeitura BOOLEAN      NOT NULL,
    autor_id     UUID          REFERENCES usuarios(id) ON DELETE SET NULL,
    texto        VARCHAR(2000) NOT NULL,
    lida         BOOLEAN       NOT NULL DEFAULT FALSE,
    criado_em    TIMESTAMP     NOT NULL
);
CREATE INDEX idx_chat_mensagens_conversa ON chat_mensagens (cidadao_id, criado_em);
CREATE INDEX idx_chat_mensagens_novas ON chat_mensagens (cidadao_id) WHERE NOT lida;
