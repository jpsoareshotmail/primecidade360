-- ============================================================
-- Seed: Cemitério - Mairiporã/SP
-- Módulo: cemiterio  (tabela registros_modulo)
-- ============================================================
SET search_path TO public;

DO $$
DECLARE
  mid UUID := (SELECT id FROM municipios WHERE codigo_ibge = '3528502');
BEGIN

-- ── 1. Registro de Sepultamentos ─────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'cemiterio','registro-sepultamentos','José Antônio da Silva','Inumação',
 '{"nomeFalecido":"José Antônio da Silva","dataNascimento":"1942-03-15","dataFalecimento":"2026-04-28","dataSepultamento":"2026-04-29","tipo":"Inumação","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"C","numero":"145","familiar":"Maria da Silva","telefone":"(11) 99888-1111","numeroLicenca":"LIC-2026-0145"}'),
(mid,'cemiterio','registro-sepultamentos','Ana Beatriz Ferreira','Inumação',
 '{"nomeFalecido":"Ana Beatriz Ferreira","dataNascimento":"1958-07-22","dataFalecimento":"2026-04-30","dataSepultamento":"2026-05-01","tipo":"Inumação","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"A","numero":"89","familiar":"Carlos Ferreira","telefone":"(11) 99777-2222","numeroLicenca":"LIC-2026-0089"}'),
(mid,'cemiterio','registro-sepultamentos','Roberto Alves Costa','Translado',
 '{"nomeFalecido":"Roberto Alves Costa","dataNascimento":"1965-11-08","dataFalecimento":"2026-04-25","dataSepultamento":"2026-04-27","tipo":"Translado","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"F","numero":"22","familiar":"Família Costa","telefone":"(11) 99666-3333","numeroLicenca":"LIC-2026-0022"}'),
(mid,'cemiterio','registro-sepultamentos','Maria Luíza Pereira','Inumação',
 '{"nomeFalecido":"Maria Luíza Pereira","dataNascimento":"1935-02-10","dataFalecimento":"2026-04-20","dataSepultamento":"2026-04-21","tipo":"Inumação","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"B","numero":"67","familiar":"Pedro Pereira","telefone":"(11) 99555-4444","numeroLicenca":"LIC-2026-0067"}'),
(mid,'cemiterio','registro-sepultamentos','Francisco de Souza','Exumação',
 '{"nomeFalecido":"Francisco de Souza","dataNascimento":"1950-09-03","dataFalecimento":"2020-11-14","dataSepultamento":"2026-04-15","tipo":"Exumação","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"D","numero":"201","familiar":"Família Souza","telefone":"(11) 99444-5555","numeroLicenca":"EXU-2026-0201"}'),
(mid,'cemiterio','registro-sepultamentos','Tereza Cristina Nunes','Inumação',
 '{"nomeFalecido":"Tereza Cristina Nunes","dataNascimento":"1947-06-18","dataFalecimento":"2026-03-30","dataSepultamento":"2026-03-31","tipo":"Inumação","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"G","numero":"33","familiar":"João Nunes","telefone":"(11) 99333-6666","numeroLicenca":"LIC-2026-0033"}'),
(mid,'cemiterio','registro-sepultamentos','Antônio Carlos Moreira','Inumação',
 '{"nomeFalecido":"Antônio Carlos Moreira","dataNascimento":"1939-12-25","dataFalecimento":"2026-03-10","dataSepultamento":"2026-03-11","tipo":"Inumação","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"E","numero":"112","familiar":"Sônia Moreira","telefone":"(11) 99222-7777","numeroLicenca":"LIC-2026-0112"}'),
(mid,'cemiterio','registro-sepultamentos','Rosângela Batista Lima','Cremação',
 '{"nomeFalecido":"Rosângela Batista Lima","dataNascimento":"1963-05-07","dataFalecimento":"2026-02-18","dataSepultamento":"2026-02-19","tipo":"Cremação","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"—","numero":"—","familiar":"Lucas Lima","telefone":"(11) 99111-8888","numeroLicenca":"CRE-2026-0018"}');

-- ── 2. Concessões e Contratos ─────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'cemiterio','concessoes-contratos','Jazigo 145-C — Família Silva','Ativo',
 '{"numeroConcessao":"CON-2010-0145","concessionario":"Maria da Silva","cpf":"123.456.789-00","telefone":"(11) 99888-1111","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"C","numero":"145","tipo":"Perpétuo","dataInicio":"2010-06-15","dataVencimento":"","valorPago":"3500.00","status":"Ativo"}'),
(mid,'cemiterio','concessoes-contratos','Jazigo 89-A — Carlos Ferreira','Ativo',
 '{"numeroConcessao":"CON-2015-0089","concessionario":"Carlos Ferreira","cpf":"234.567.890-11","telefone":"(11) 99777-2222","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"A","numero":"89","tipo":"Temporário 10 anos","dataInicio":"2015-03-20","dataVencimento":"2025-03-20","valorPago":"1800.00","status":"Vencido"}'),
(mid,'cemiterio','concessoes-contratos','Jazigo 201-D — Família Souza','Em renovação',
 '{"numeroConcessao":"CON-2016-0201","concessionario":"Família Souza","cpf":"345.678.901-22","telefone":"(11) 99444-5555","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"D","numero":"201","tipo":"Temporário 10 anos","dataInicio":"2016-07-01","dataVencimento":"2026-07-01","valorPago":"1800.00","status":"Em renovação"}'),
(mid,'cemiterio','concessoes-contratos','Jazigo 67-B — Pedro Pereira','Ativo',
 '{"numeroConcessao":"CON-2020-0067","concessionario":"Pedro Pereira","cpf":"456.789.012-33","telefone":"(11) 99555-4444","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"B","numero":"67","tipo":"Perpétuo","dataInicio":"2020-11-10","dataVencimento":"","valorPago":"4200.00","status":"Ativo"}'),
(mid,'cemiterio','concessoes-contratos','Jazigo 33-G — João Nunes','Ativo',
 '{"numeroConcessao":"CON-2018-0033","concessionario":"João Nunes","cpf":"567.890.123-44","telefone":"(11) 99333-6666","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"G","numero":"33","tipo":"Temporário 10 anos","dataInicio":"2018-04-05","dataVencimento":"2028-04-05","valorPago":"1800.00","status":"Ativo"}'),
(mid,'cemiterio','concessoes-contratos','Jazigo 22-F — Família Costa','Ativo',
 '{"numeroConcessao":"CON-2012-0022","concessionario":"Família Costa","cpf":"678.901.234-55","telefone":"(11) 99666-3333","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"F","numero":"22","tipo":"Perpétuo","dataInicio":"2012-09-22","dataVencimento":"","valorPago":"3500.00","status":"Ativo"}'),
(mid,'cemiterio','concessoes-contratos','Ossuário 05 — Família Rocha','Ativo',
 '{"numeroConcessao":"CON-2019-0305","concessionario":"Família Rocha","cpf":"789.012.345-66","telefone":"(11) 99222-9999","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"H","numero":"05","tipo":"Ossuário","dataInicio":"2019-01-30","dataVencimento":"2029-01-30","valorPago":"900.00","status":"Ativo"}');

-- ── 3. Mapa de Sepulturas ─────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'cemiterio','mapa-sepulturas','Quadra A — Nº 89','Ocupada',
 '{"cemiterio":"Cemitério Municipal de Mairiporã","quadra":"A","numero":"89","tipo":"Jazigo","status":"Ocupada","ocupante":"Ana Beatriz Ferreira","dataOcupacao":"2026-05-01","observacao":"Concessão temporária 10 anos — vencida em 03/2025"}'),
(mid,'cemiterio','mapa-sepulturas','Quadra B — Nº 67','Ocupada',
 '{"cemiterio":"Cemitério Municipal de Mairiporã","quadra":"B","numero":"67","tipo":"Jazigo","status":"Ocupada","ocupante":"Maria Luíza Pereira","dataOcupacao":"2026-04-21","observacao":"Concessão perpétua"}'),
(mid,'cemiterio','mapa-sepulturas','Quadra C — Nº 145','Ocupada',
 '{"cemiterio":"Cemitério Municipal de Mairiporã","quadra":"C","numero":"145","tipo":"Jazigo","status":"Ocupada","ocupante":"José Antônio da Silva","dataOcupacao":"2026-04-29","observacao":"Concessão perpétua — família Silva"}'),
(mid,'cemiterio','mapa-sepulturas','Quadra C — Nº 146','Disponível',
 '{"cemiterio":"Cemitério Municipal de Mairiporã","quadra":"C","numero":"146","tipo":"Gaveta dupla","status":"Disponível","ocupante":"","dataOcupacao":"","observacao":"Disponível para nova concessão"}'),
(mid,'cemiterio','mapa-sepulturas','Quadra D — Nº 201','Ocupada',
 '{"cemiterio":"Cemitério Municipal de Mairiporã","quadra":"D","numero":"201","tipo":"Túmulo","status":"Ocupada","ocupante":"Francisco de Souza","dataOcupacao":"2020-11-14","observacao":"Em processo de exumação — autorização concedida"}'),
(mid,'cemiterio','mapa-sepulturas','Quadra E — Nº 112','Ocupada',
 '{"cemiterio":"Cemitério Municipal de Mairiporã","quadra":"E","numero":"112","tipo":"Jazigo","status":"Ocupada","ocupante":"Antônio Carlos Moreira","dataOcupacao":"2026-03-11","observacao":"Concessão perpétua — família Moreira"}'),
(mid,'cemiterio','mapa-sepulturas','Quadra F — Nº 22','Ocupada',
 '{"cemiterio":"Cemitério Municipal de Mairiporã","quadra":"F","numero":"22","tipo":"Jazigo","status":"Ocupada","ocupante":"Roberto Alves Costa","dataOcupacao":"2026-04-27","observacao":"Translado autorizado — concessão perpétua"}'),
(mid,'cemiterio','mapa-sepulturas','Quadra G — Nº 33','Ocupada',
 '{"cemiterio":"Cemitério Municipal de Mairiporã","quadra":"G","numero":"33","tipo":"Gaveta dupla","status":"Ocupada","ocupante":"Tereza Cristina Nunes","dataOcupacao":"2026-03-31","observacao":"Concessão temporária 10 anos"}'),
(mid,'cemiterio','mapa-sepulturas','Quadra H — Nº 05','Ocupada',
 '{"cemiterio":"Cemitério Municipal de Mairiporã","quadra":"H","numero":"05","tipo":"Ossuário","status":"Ocupada","ocupante":"Família Rocha","dataOcupacao":"2019-01-30","observacao":"Ossuário coletivo"}'),
(mid,'cemiterio','mapa-sepulturas','Quadra A — Nº 90','Disponível',
 '{"cemiterio":"Cemitério Municipal de Mairiporã","quadra":"A","numero":"90","tipo":"Gaveta simples","status":"Disponível","ocupante":"","dataOcupacao":"","observacao":""}');

-- ── 4. Agendamento de Serviços ────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'cemiterio','agendamento-servicos','Exumação — Roberto Alves Costa','Confirmado',
 '{"tipoServico":"Exumação","dataAgendamento":"2026-05-05","hora":"09:00","cemiterio":"Cemitério Municipal de Mairiporã","solicitante":"Família Costa","telefone":"(11) 99666-3333","email":"familia.costa@email.com","status":"Confirmado","observacao":"Exumação autorizada para translado ao cemitério de BH"}'),
(mid,'cemiterio','agendamento-servicos','Sepultamento — Falecimento 06/05','Agendado',
 '{"tipoServico":"Sepultamento","dataAgendamento":"2026-05-06","hora":"10:30","cemiterio":"Cemitério Municipal de Mairiporã","solicitante":"Funerária Paz Eterna","telefone":"(11) 3264-9999","email":"funeraria@pazeterna.com","status":"Agendado","observacao":"Aguardando documentação completa"}'),
(mid,'cemiterio','agendamento-servicos','Vistoria Quadra D','Agendado',
 '{"tipoServico":"Vistoria","dataAgendamento":"2026-05-07","hora":"14:00","cemiterio":"Cemitério Municipal de Mairiporã","solicitante":"Sec. de Serviços Urbanos","telefone":"(11) 3264-1000","email":"servicosurbanos@mairipora.example","status":"Agendado","observacao":"Verificação das condições de conservação das sepulturas da quadra D"}'),
(mid,'cemiterio','agendamento-servicos','Translado — Família Ferreira','Confirmado',
 '{"tipoServico":"Translado","dataAgendamento":"2026-05-09","hora":"08:00","cemiterio":"Cemitério Municipal de Mairiporã","solicitante":"Carlos Ferreira","telefone":"(11) 99777-2222","email":"carlos.ferreira@email.com","status":"Confirmado","observacao":"Translado para São Paulo — documentação OK"}'),
(mid,'cemiterio','agendamento-servicos','Manutenção Geral — Setor Norte','Agendado',
 '{"tipoServico":"Manutenção","dataAgendamento":"2026-05-12","hora":"07:30","cemiterio":"Cemitério Municipal de Mairiporã","solicitante":"Equipe de Manutenção","telefone":"(11) 3264-1001","email":"manutencao@mairipora.example","status":"Agendado","observacao":"Limpeza e pintura das muretas do setor norte"}'),
(mid,'cemiterio','agendamento-servicos','Visita Técnica — Expansão Quadra I','Agendado',
 '{"tipoServico":"Visita Técnica","dataAgendamento":"2026-05-14","hora":"09:00","cemiterio":"Cemitério Municipal de Mairiporã","solicitante":"Secretaria de Planejamento","telefone":"(11) 3264-1002","email":"planejamento@mairipora.example","status":"Agendado","observacao":"Avaliação de área para criação da quadra I — estimativa 80 sepulturas"}');

-- ── 5. Digitalização do Acervo ────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'cemiterio','digitalizacao-acervo','Certidão — José Antônio da Silva (2026)','Digitalizado',
 '{"numeroRegistro":"REG-2026-0145","nomeFalecido":"José Antônio da Silva","dataObito":"2026-04-28","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"C","numero":"145","tipoDocumento":"Certidão de Óbito","statusDigitalizacao":"Digitalizado"}'),
(mid,'cemiterio','digitalizacao-acervo','Licença — Ana Beatriz Ferreira (2026)','Digitalizado',
 '{"numeroRegistro":"REG-2026-0089","nomeFalecido":"Ana Beatriz Ferreira","dataObito":"2026-04-30","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"A","numero":"89","tipoDocumento":"Licença de Sepultamento","statusDigitalizacao":"Digitalizado"}'),
(mid,'cemiterio','digitalizacao-acervo','Contrato — Família Silva Jazigo 145-C','Digitalizado',
 '{"numeroRegistro":"REG-2010-0145","nomeFalecido":"—","dataObito":"","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"C","numero":"145","tipoDocumento":"Contrato de Concessão","statusDigitalizacao":"Digitalizado"}'),
(mid,'cemiterio','digitalizacao-acervo','Registro histórico — Manuel Soares (1985)','Digitalizado',
 '{"numeroRegistro":"REG-1985-0042","nomeFalecido":"Manuel Soares","dataObito":"1985-06-12","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"B","numero":"12","tipoDocumento":"Certidão de Óbito","statusDigitalizacao":"Digitalizado"}'),
(mid,'cemiterio','digitalizacao-acervo','Registro histórico — Joana Oliveira (1972)','Em andamento',
 '{"numeroRegistro":"REG-1972-0008","nomeFalecido":"Joana Oliveira","dataObito":"1972-03-20","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"A","numero":"08","tipoDocumento":"Certidão de Óbito","statusDigitalizacao":"Em andamento"}'),
(mid,'cemiterio','digitalizacao-acervo','Contrato — Família Rocha Ossuário H-05','Digitalizado',
 '{"numeroRegistro":"REG-2019-0305","nomeFalecido":"—","dataObito":"","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"H","numero":"05","tipoDocumento":"Contrato de Concessão","statusDigitalizacao":"Digitalizado"}'),
(mid,'cemiterio','digitalizacao-acervo','Termo de Exumação — Francisco de Souza','Digitalizado',
 '{"numeroRegistro":"REG-2026-0201E","nomeFalecido":"Francisco de Souza","dataObito":"2020-11-14","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"D","numero":"201","tipoDocumento":"Termo de Exumação","statusDigitalizacao":"Digitalizado"}'),
(mid,'cemiterio','digitalizacao-acervo','Registro histórico — Arquivo 1960-1970','Pendente',
 '{"numeroRegistro":"LOTE-1960-1970","nomeFalecido":"(lote de registros)","dataObito":"","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"Variadas","numero":"Variados","tipoDocumento":"Certidão de Óbito","statusDigitalizacao":"Pendente"}');

-- ── 6. Atendimento às Famílias ────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'cemiterio','atendimento-familias','Localização de sepultura — Família Costa','Resolvido',
 '{"solicitante":"Família Costa","cpf":"678.901.234-55","telefone":"(11) 99666-3333","email":"familia.costa@email.com","tipoSolicitacao":"Localização de sepultura","descricao":"Família solicita localização exata da sepultura do Sr. Roberto Alves Costa para preparação do translado.","status":"Resolvido"}'),
(mid,'cemiterio','atendimento-familias','2ª via de licença — Carlos Ferreira','Resolvido',
 '{"solicitante":"Carlos Ferreira","cpf":"234.567.890-11","telefone":"(11) 99777-2222","email":"carlos.ferreira@email.com","tipoSolicitacao":"2ª via de documento","descricao":"Solicitação de segunda via da licença de sepultamento de Ana Beatriz Ferreira.","status":"Resolvido"}'),
(mid,'cemiterio','atendimento-familias','Renovação de concessão — Jazigo 89-A','Em atendimento',
 '{"solicitante":"Carlos Ferreira","cpf":"234.567.890-11","telefone":"(11) 99777-2222","email":"carlos.ferreira@email.com","tipoSolicitacao":"Renovação de concessão","descricao":"Concessão do jazigo 89-A venceu em março/2025. Família solicita renovação por mais 10 anos.","status":"Em atendimento"}'),
(mid,'cemiterio','atendimento-familias','Agendamento de exumação — Família Souza','Resolvido',
 '{"solicitante":"Família Souza","cpf":"345.678.901-22","telefone":"(11) 99444-5555","email":"familia.souza@email.com","tipoSolicitacao":"Agendamento de serviço","descricao":"Solicitação de agendamento de exumação para translado dos restos mortais do Sr. Francisco de Souza.","status":"Resolvido"}'),
(mid,'cemiterio','atendimento-familias','Localização — João Batista Rocha (1998)','Aberto',
 '{"solicitante":"Ana Rocha","cpf":"890.123.456-77","telefone":"(11) 99000-1234","email":"ana.rocha@email.com","tipoSolicitacao":"Localização de sepultura","descricao":"Família busca registro do sepultamento do Sr. João Batista Rocha falecido em 1998. Não possui documentação.","status":"Aberto"}'),
(mid,'cemiterio','atendimento-familias','2ª via de contrato — Família Pereira','Aberto',
 '{"solicitante":"Pedro Pereira","cpf":"456.789.012-33","telefone":"(11) 99555-4444","email":"pedro.pereira@email.com","tipoSolicitacao":"2ª via de documento","descricao":"Solicitação de segunda via do contrato de concessão do jazigo B-67.","status":"Aberto"}');

-- ── 7. Alertas de Vencimento ──────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'cemiterio','alertas-vencimento','Jazigo 89-A — Carlos Ferreira (VENCIDO)','Vencido',
 '{"concessionario":"Carlos Ferreira","cpf":"234.567.890-11","email":"carlos.ferreira@email.com","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"A","numero":"89","dataVencimento":"2025-03-20","diasRestantes":"-44","notificacaoEnviada":"Sim","status":"Vencido"}'),
(mid,'cemiterio','alertas-vencimento','Jazigo 201-D — Família Souza (60 dias)','Pendente',
 '{"concessionario":"Família Souza","cpf":"345.678.901-22","email":"familia.souza@email.com","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"D","numero":"201","dataVencimento":"2026-07-01","diasRestantes":"59","notificacaoEnviada":"Não","status":"Pendente"}'),
(mid,'cemiterio','alertas-vencimento','Jazigo 33-G — João Nunes (2028)','Notificado',
 '{"concessionario":"João Nunes","cpf":"567.890.123-44","email":"joao.nunes@email.com","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"G","numero":"33","dataVencimento":"2028-04-05","diasRestantes":"703","notificacaoEnviada":"Sim","status":"Notificado"}'),
(mid,'cemiterio','alertas-vencimento','Ossuário H-05 — Família Rocha (2029)','Notificado',
 '{"concessionario":"Família Rocha","cpf":"789.012.345-66","email":"familia.rocha@email.com","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"H","numero":"05","dataVencimento":"2029-01-30","diasRestantes":"1002","notificacaoEnviada":"Sim","status":"Notificado"}'),
(mid,'cemiterio','alertas-vencimento','Jazigo B-12 — Família Soares (90 dias)','Pendente',
 '{"concessionario":"João Pereira","cpf":"123.456.789-00","email":"joao.pereira@example.com","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"B","numero":"12","dataVencimento":"2026-07-31","diasRestantes":"89","notificacaoEnviada":"Não","status":"Pendente"}');

-- ── 8. Pesquisa de Falecidos ──────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'cemiterio','pesquisa-falecidos','José Antônio da Silva','Localizado',
 '{"nomeFalecido":"José Antônio da Silva","dataFalecimento":"2026-04-28","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"C","numero":"145","concessionario":"Maria da Silva","observacao":"Inumação realizada em 29/04/2026. Concessão perpétua ativa."}'),
(mid,'cemiterio','pesquisa-falecidos','Ana Beatriz Ferreira','Localizado',
 '{"nomeFalecido":"Ana Beatriz Ferreira","dataFalecimento":"2026-04-30","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"A","numero":"89","concessionario":"Carlos Ferreira","observacao":"Inumação realizada em 01/05/2026. Concessão vencida — em processo de renovação."}'),
(mid,'cemiterio','pesquisa-falecidos','Francisco de Souza','Localizado',
 '{"nomeFalecido":"Francisco de Souza","dataFalecimento":"2020-11-14","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"D","numero":"201","concessionario":"Família Souza","observacao":"Exumação agendada para 15/05/2026 para translado."}'),
(mid,'cemiterio','pesquisa-falecidos','Manuel Soares','Localizado',
 '{"nomeFalecido":"Manuel Soares","dataFalecimento":"1985-06-12","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"B","numero":"12","concessionario":"Família Soares","observacao":"Registro histórico digitalizado. Concessão temporária encerrada — restos em ossuário."}'),
(mid,'cemiterio','pesquisa-falecidos','Joana Oliveira','Em pesquisa',
 '{"nomeFalecido":"Joana Oliveira","dataFalecimento":"1972-03-20","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"A","numero":"08","concessionario":"(desconhecido)","observacao":"Registro histórico em processo de digitalização. Localização estimada."}'),
(mid,'cemiterio','pesquisa-falecidos','Tereza Cristina Nunes','Localizado',
 '{"nomeFalecido":"Tereza Cristina Nunes","dataFalecimento":"2026-03-30","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"G","numero":"33","concessionario":"João Nunes","observacao":"Inumação realizada em 31/03/2026."}'),
(mid,'cemiterio','pesquisa-falecidos','Antônio Carlos Moreira','Localizado',
 '{"nomeFalecido":"Antônio Carlos Moreira","dataFalecimento":"2026-03-10","cemiterio":"Cemitério Municipal de Mairiporã","quadra":"E","numero":"112","concessionario":"Sônia Moreira","observacao":"Inumação realizada em 11/03/2026. Concessão perpétua ativa."}');

-- ── 9. Indicadores e Relatórios ──────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'cemiterio','indicadores-relatorios','Taxa de ocupação — Mai/2026','Atualizado',
 '{"indicador":"Taxa de ocupação de sepulturas","valor":"87","unidade":"%","mesReferencia":"05/2026","cemiterio":"Cemitério Municipal de Mairiporã","meta":"95","observacao":"Crescimento de 2% em relação ao mês anterior. Projeção de esgotamento em 4 anos."}'),
(mid,'cemiterio','indicadores-relatorios','Sepultamentos realizados — Abr/2026','Atualizado',
 '{"indicador":"Número de sepultamentos realizados","valor":"34","unidade":"unidades","mesReferencia":"04/2026","cemiterio":"Cemitério Municipal de Mairiporã","meta":"","observacao":"Sendo 28 inumações, 4 exumações e 2 translados."}'),
(mid,'cemiterio','indicadores-relatorios','Acervo digitalizado — Mai/2026','Atualizado',
 '{"indicador":"Percentual do acervo digitalizado","valor":"72","unidade":"%","mesReferencia":"05/2026","cemiterio":"Cemitério Municipal de Mairiporã","meta":"100","observacao":"Registros anteriores a 1980 ainda pendentes de digitalização."}'),
(mid,'cemiterio','indicadores-relatorios','Concessões vencidas — Mai/2026','Atualizado',
 '{"indicador":"Concessões vencidas ou a vencer em 90 dias","valor":"12","unidade":"contratos","mesReferencia":"05/2026","cemiterio":"Cemitério Municipal de Mairiporã","meta":"0","observacao":"3 já vencidas e 9 a vencer nos próximos 90 dias. Notificações enviadas para 7 famílias."}'),
(mid,'cemiterio','indicadores-relatorios','Tempo médio emissão de licença — Abr/2026','Atualizado',
 '{"indicador":"Tempo médio de emissão de licença de sepultamento","valor":"1.2","unidade":"dias","mesReferencia":"04/2026","cemiterio":"Cemitério Municipal de Mairiporã","meta":"1","observacao":"Meta de 1 dia quase atingida. Gargalo no setor jurídico."}'),
(mid,'cemiterio','indicadores-relatorios','Contratos de concessão em dia — Mai/2026','Atualizado',
 '{"indicador":"Percentual de contratos de concessão em dia","valor":"85","unidade":"%","mesReferencia":"05/2026","cemiterio":"Cemitério Municipal de Mairiporã","meta":"100","observacao":"15% com pendências: 8 vencidos e 4 sem documentação completa."}'),
(mid,'cemiterio','indicadores-relatorios','Jazigos perpétuos vs temporários — Mai/2026','Atualizado',
 '{"indicador":"Número de jazigos perpétuos vs temporários","valor":"312","unidade":"perpétuos / 498 temporários","mesReferencia":"05/2026","cemiterio":"Cemitério Municipal de Mairiporã","meta":"","observacao":"Total de 810 jazigos cadastrados. 38% perpétuos, 62% temporários."}');

END $$;
