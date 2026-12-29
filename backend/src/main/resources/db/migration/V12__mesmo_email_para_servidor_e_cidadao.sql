-- Servidor também é cidadão: o mesmo e-mail pode ter uma conta de cada tipo, com senhas separadas.
ALTER TABLE usuarios DROP CONSTRAINT usuarios_email_key;
CREATE UNIQUE INDEX uk_usuarios_email_equipe  ON usuarios (email) WHERE perfil <> 'CIDADAO';
CREATE UNIQUE INDEX uk_usuarios_email_cidadao ON usuarios (email) WHERE perfil = 'CIDADAO';
