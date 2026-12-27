-- Os scripts anteriores criam denúncias no formato antigo; aqui elas passam para o atendimento.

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
