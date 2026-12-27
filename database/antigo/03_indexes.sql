-- =============================================================
-- PrimeCidade 360 - Indexes
-- =============================================================
SET search_path TO public;

-- USUARIOS
CREATE INDEX IF NOT EXISTS idx_usuarios_email        ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_municipio    ON usuarios(municipio_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_perfil       ON usuarios(perfil);
CREATE INDEX IF NOT EXISTS idx_usuarios_ativo        ON usuarios(ativo);

-- BAIRROS
CREATE INDEX IF NOT EXISTS idx_bairros_municipio     ON bairros(municipio_id);
CREATE INDEX IF NOT EXISTS idx_bairros_nome          ON bairros(nome);

-- INDICADORES
CREATE INDEX IF NOT EXISTS idx_indicadores_categoria ON indicadores(categoria_id);
CREATE INDEX IF NOT EXISTS idx_indicadores_nome      ON indicadores(nome);

-- VALORES_INDICADOR
CREATE INDEX IF NOT EXISTS idx_valores_indicador     ON valores_indicador(indicador_id);
CREATE INDEX IF NOT EXISTS idx_valores_municipio     ON valores_indicador(municipio_id);
CREATE INDEX IF NOT EXISTS idx_valores_bairro        ON valores_indicador(bairro_id);
CREATE INDEX IF NOT EXISTS idx_valores_data          ON valores_indicador(data_referencia DESC);
CREATE INDEX IF NOT EXISTS idx_valores_ind_data      ON valores_indicador(indicador_id, data_referencia DESC);
CREATE INDEX IF NOT EXISTS idx_valores_mun_ind_data  ON valores_indicador(municipio_id, indicador_id, data_referencia DESC);

-- OBRAS
CREATE INDEX IF NOT EXISTS idx_obras_municipio       ON obras(municipio_id);
CREATE INDEX IF NOT EXISTS idx_obras_bairro          ON obras(bairro_id);
CREATE INDEX IF NOT EXISTS idx_obras_status          ON obras(status);
CREATE INDEX IF NOT EXISTS idx_obras_categoria       ON obras(categoria);
CREATE INDEX IF NOT EXISTS idx_obras_data_inicio     ON obras(data_inicio);

-- CONTRATOS
CREATE INDEX IF NOT EXISTS idx_contratos_municipio   ON contratos(municipio_id);
CREATE INDEX IF NOT EXISTS idx_contratos_numero      ON contratos(numero);
CREATE INDEX IF NOT EXISTS idx_contratos_fornecedor  ON contratos(fornecedor_cnpj);
CREATE INDEX IF NOT EXISTS idx_contratos_data        ON contratos(data_assinatura DESC);
CREATE INDEX IF NOT EXISTS idx_contratos_status      ON contratos(status);

-- DESPESAS
CREATE INDEX IF NOT EXISTS idx_despesas_municipio    ON despesas(municipio_id);
CREATE INDEX IF NOT EXISTS idx_despesas_data         ON despesas(data_despesa DESC);
CREATE INDEX IF NOT EXISTS idx_despesas_categoria    ON despesas(categoria);
CREATE INDEX IF NOT EXISTS idx_despesas_empenho      ON despesas(numero_empenho);

-- RECEITAS
CREATE INDEX IF NOT EXISTS idx_receitas_municipio    ON receitas(municipio_id);
CREATE INDEX IF NOT EXISTS idx_receitas_data         ON receitas(data_receita DESC);
CREATE INDEX IF NOT EXISTS idx_receitas_categoria    ON receitas(categoria);

-- DENUNCIAS
CREATE INDEX IF NOT EXISTS idx_denuncias_municipio   ON denuncias(municipio_id);
CREATE INDEX IF NOT EXISTS idx_denuncias_bairro      ON denuncias(bairro_id);
CREATE INDEX IF NOT EXISTS idx_denuncias_protocolo   ON denuncias(protocolo);
CREATE INDEX IF NOT EXISTS idx_denuncias_status      ON denuncias(status);
CREATE INDEX IF NOT EXISTS idx_denuncias_prioridade  ON denuncias(prioridade);
CREATE INDEX IF NOT EXISTS idx_denuncias_email       ON denuncias(email_cidadao);
CREATE INDEX IF NOT EXISTS idx_denuncias_criado_em   ON denuncias(criado_em DESC);

-- ATUALIZACOES_DENUNCIA
CREATE INDEX IF NOT EXISTS idx_atu_denuncia          ON atualizacoes_denuncia(denuncia_id);
CREATE INDEX IF NOT EXISTS idx_atu_usuario           ON atualizacoes_denuncia(usuario_id);

-- NOTICIAS
CREATE INDEX IF NOT EXISTS idx_noticias_municipio    ON noticias(municipio_id);
CREATE INDEX IF NOT EXISTS idx_noticias_publicado    ON noticias(publicado);
CREATE INDEX IF NOT EXISTS idx_noticias_data_pub     ON noticias(data_publicacao DESC);
CREATE INDEX IF NOT EXISTS idx_noticias_categoria    ON noticias(categoria);

-- ACEITE TERMOS
CREATE INDEX IF NOT EXISTS idx_aceite_termos_usuario ON aceite_termos(usuario_id);
