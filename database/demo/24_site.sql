-- Agenda, publicações, telefones e serviços da demonstração. Dados fictícios, menos os telefones
-- de emergência e os serviços do governo federal. Os demais telefones estão em 26_telefones.sql.
SET search_path TO public;

INSERT INTO portal_itens (municipio_id, tipo, titulo, grupo, descricao, local, telefone, horario, data, link)
SELECT m.id, v.* FROM municipios m, (VALUES
  ('EVENTO', 'Feira de artesanato e gastronomia', NULL, 'Produtores e artesãos da cidade, com música ao vivo.', 'Praça Central', NULL, 'Das 9h às 17h', CURRENT_DATE + 11, NULL),
  ('EVENTO', 'Mutirão de vacinação', NULL, 'Leve documento com foto e a caderneta de vacinação.', 'UBS Centro', NULL, 'Das 8h às 16h', CURRENT_DATE + 18, NULL),
  ('EVENTO', 'Audiência pública do orçamento', NULL, 'Apresentação das contas e participação dos moradores.', 'Câmara Municipal', NULL, 'Às 19h', CURRENT_DATE + 25, NULL),
  ('EVENTO', 'Caminhada ecológica na represa', NULL, 'Percurso leve de 5 km, com guia.', 'Represa Paiva Castro', NULL, 'Às 7h30', CURRENT_DATE + 39, NULL),
  ('PUBLICACAO', 'Diário Oficial, edição 1.248', 'Diário Oficial', NULL, NULL, NULL, NULL, CURRENT_DATE - 1, NULL),
  ('PUBLICACAO', 'Pregão eletrônico 12: merenda escolar', 'Licitação', 'Propostas até 30 dias após a publicação.', NULL, NULL, NULL, CURRENT_DATE - 4, NULL),
  ('PUBLICACAO', 'Processo seletivo para professores', 'Concurso', '20 vagas para a rede municipal.', NULL, NULL, NULL, CURRENT_DATE - 8, NULL),
  ('PUBLICACAO', 'Decreto 4.310: horário das repartições', 'Lei ou decreto', NULL, NULL, NULL, NULL, CURRENT_DATE - 15, NULL),
  ('TELEFONE', 'Polícia Militar', 'Emergência', NULL, NULL, '190', '24 horas', NULL::date, NULL),
  ('TELEFONE', 'SAMU', 'Emergência', NULL, NULL, '192', '24 horas', NULL, NULL),
  ('TELEFONE', 'Bombeiros', 'Emergência', NULL, NULL, '193', '24 horas', NULL, NULL),
  ('TELEFONE', 'Defesa Civil', 'Emergência', NULL, NULL, '199', '24 horas', NULL, NULL),
  ('SERVICO', 'Meu SUS Digital', 'Cidadão', 'Vacinas, exames e consultas', NULL, NULL, NULL, NULL, 'https://meususdigital.saude.gov.br'),
  ('SERVICO', 'Nota fiscal de serviço', 'Empresas', 'Emissor nacional da NFS-e', NULL, NULL, NULL, NULL, 'https://www.nfse.gov.br/EmissorNacional'),
  ('SERVICO', 'Portal do MEI', 'Empresas', 'Abra e regularize sua empresa', NULL, NULL, NULL, NULL, 'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor')
) AS v(tipo, titulo, grupo, descricao, local, telefone, horario, data, link)
WHERE m.codigo_ibge = '3528502';
