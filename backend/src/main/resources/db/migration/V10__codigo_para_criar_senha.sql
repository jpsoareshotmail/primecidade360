-- O e-mail passa a levar um código de 6 números, no lugar do link. Por ser curto, tem limite de tentativas e de envios.
DROP TABLE links_senha;
CREATE TABLE codigos_senha (
    usuario_id     UUID        PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    codigo         VARCHAR(64) NOT NULL,  -- só o resumo
    expira_em      TIMESTAMP   NOT NULL,
    criado_em      TIMESTAMP   NOT NULL,
    tentativas     INT         NOT NULL DEFAULT 0,
    envios         INT         NOT NULL DEFAULT 1,
    primeiro_envio TIMESTAMP   NOT NULL
);
