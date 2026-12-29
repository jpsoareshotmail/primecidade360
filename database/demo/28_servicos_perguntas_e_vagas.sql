-- Serviços e perguntas publicados pela Prefeitura de Mairiporã, consultados em 29/12/2026:
-- https://www.mairipora.sp.gov.br/cidadao, /empresas e /contato/perguntas-frequentes
-- As vagas de emprego são fictícias.
SET search_path TO public;

INSERT INTO portal_itens (municipio_id, tipo, titulo, grupo, descricao, link)
SELECT m.id, 'SERVICO', v.* FROM municipios m, (VALUES
  ('Segunda via do IPTU', 'Cidadão', 'Emita o boleto do imposto', 'https://portal.cidadao.conam.com.br/mairipora/2via_iptu_soap.php'),
  ('Isenção de IPTU', 'Cidadão', 'Quem tem direito e como pedir', 'https://www.mairipora.sp.gov.br/cidadao/isencao-de-iptu'),
  ('Dívida ativa', 'Cidadão', 'Consulte débitos com o município', 'https://portal.cidadao.conam.com.br/mairipora/'),
  ('ITBI', 'Cidadão', 'Imposto na compra de imóvel', 'https://www.mairipora.sp.gov.br/cidadao/itbi'),
  ('Coleta de lixo', 'Cidadão', 'Dias da coleta em cada bairro', 'https://www.mairipora.sp.gov.br/cidadao/cronograma-coleta-de-lixo'),
  ('Vagas em creche', 'Cidadão', 'Lista de espera e inscrição', 'https://www.mairipora.sp.gov.br/cidadao/vagas-creche'),
  ('Cardápio da merenda', 'Cidadão', 'Alimentação nas escolas', 'https://www.mairipora.sp.gov.br/cardapio-alimentacao-escolar'),
  ('Estoque de medicamentos', 'Cidadão', 'Remédios disponíveis na rede', 'https://mairipora.sp.gov.br/estoque-de-medicamentos'),
  ('Conselho Tutelar', 'Cidadão', 'Proteção de crianças e adolescentes', 'https://www.mairipora.sp.gov.br/conselho-tutelar'),
  ('Procon', 'Cidadão', 'Defesa do consumidor', 'https://www.mairipora.sp.gov.br/procon'),
  ('Zona Azul', 'Cidadão', 'Estacionamento rotativo', 'https://parkgold.com.br/site/'),
  ('Mairiporã Aprova Online', 'Cidadão', 'Alvará e aprovação de obras', 'https://mairiporaaprovaonline.mairipora.sp.gov.br/alvara-mairipora/login.html'),
  ('Turismo', 'Cidadão', 'Passeios e atrativos da cidade', 'https://www.mairipora.sp.gov.br/cidadao/turismo'),
  ('Nota fiscal eletrônica municipal', 'Empresas', 'NF-e de serviços de Mairiporã', 'https://nfe.etransparencia.com.br/sp.mairipora'),
  ('Segunda via de ISS e taxas', 'Empresas', 'Emita o boleto', 'https://portal.cidadao.conam.com.br/mairipora/'),
  ('Empresa Fácil', 'Empresas', 'Abertura e alteração de empresa', 'https://empresafacil.conam.com.br/mairipora.sp/'),
  ('Emprega Mairiporã', 'Empresas', 'Anuncie vagas de emprego', 'https://www.mairipora.sp.gov.br/empregamairipora')
) AS v(titulo, grupo, descricao, link)
WHERE m.codigo_ibge = '3528502' AND NOT EXISTS (
  SELECT 1 FROM portal_itens i WHERE i.municipio_id = m.id AND i.tipo = 'SERVICO' AND i.titulo = v.titulo);

INSERT INTO portal_itens (municipio_id, tipo, titulo, grupo, descricao)
SELECT m.id, 'PERGUNTA', v.* FROM municipios m, (VALUES
  ('Como aviso sobre um poste sem luz?', 'Iluminação', 'Ligue para 0800 276 5020 ou mande WhatsApp para (11) 99575-1825. Você também pode fazer o pedido por este site, em "Iluminação pública".'),
  ('Como marco uma consulta pelo SUS?', 'Saúde', 'Leve a guia de solicitação da consulta ou do exame, um documento com foto e o cartão do SUS à unidade de saúde do seu bairro. A marcação é feita nas UBSs e nas unidades de Saúde da Família.'),
  ('Onde faço o cartão do SUS?', 'Saúde', 'Nas unidades de saúde do seu bairro. Veja os endereços em "Telefones úteis".'),
  ('Como marco o transporte da Saúde?', 'Saúde', 'Vá ao Setor de Transporte da Secretaria de Saúde, na Rua Um de Maio, 151, com o comprovante da consulta ou do exame e documento com foto do paciente e do acompanhante. O telefone é (11) 4419-8499.'),
  ('Onde fica o PAT?', 'Trabalho', 'O Posto de Atendimento ao Trabalhador fica na Secretaria de Desenvolvimento Econômico, na Rua XV de Novembro, 101, Centro.'),
  ('Onde fica a Junta Militar?', 'Documentos', 'Na Central Agiliza, no paço municipal: Alameda Tibiriçá, 374, Vila Nova.'),
  ('Como agendo uma reunião com o prefeito?', 'Prefeitura', 'Ligue para (11) 4419-8056 ou (11) 4419-8053, ou vá à recepção da prefeitura das 8h30 às 12h e das 13h30 às 16h30.')
) AS v(titulo, grupo, descricao)
WHERE m.codigo_ibge = '3528502' AND NOT EXISTS (
  SELECT 1 FROM portal_itens i WHERE i.municipio_id = m.id AND i.tipo = 'PERGUNTA' AND i.titulo = v.titulo);

INSERT INTO portal_itens (municipio_id, tipo, titulo, grupo, descricao, local, data)
SELECT m.id, 'VAGA', v.* FROM municipios m, (VALUES
  ('Auxiliar de cozinha', 'Restaurante Exemplo', '2 vagas. Ensino fundamental.', 'Centro', CURRENT_DATE + 30),
  ('Atendente de loja', 'Comércio Exemplo', '1 vaga. Ensino médio completo.', 'Terra Preta', CURRENT_DATE + 30),
  ('Motorista categoria D', 'Transportes Exemplo', '3 vagas. Experiência de 6 meses.', 'Terra Preta', CURRENT_DATE + 45),
  ('Recepcionista', 'Hotel Exemplo', '1 vaga. Trabalho em fins de semana.', 'Centro', CURRENT_DATE + 45)
) AS v(titulo, grupo, descricao, local, data)
WHERE m.codigo_ibge = '3528502' AND NOT EXISTS (
  SELECT 1 FROM portal_itens i WHERE i.municipio_id = m.id AND i.tipo = 'VAGA');

UPDATE portal_conteudo SET instagram = COALESCE(instagram, 'https://www.instagram.com/prefeiturademairipora'),
                           facebook  = COALESCE(facebook, 'https://www.facebook.com/prefeiturademairipora')
WHERE municipio_id = (SELECT id FROM municipios WHERE codigo_ibge = '3528502');
