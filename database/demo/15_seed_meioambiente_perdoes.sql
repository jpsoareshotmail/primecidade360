-- ============================================================
-- Seed: Meio Ambiente - Perdões/MG
-- Municipio ID: 428081cc-48fe-43d7-8f89-2f3ac5ce4ad9
-- ============================================================
SET search_path TO public;

DO $$
DECLARE
  mid UUID := '428081cc-48fe-43d7-8f89-2f3ac5ce4ad9';
BEGIN

-- ── 1. Coleta Seletiva ────────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'meio-ambiente','coleta-seletiva','Coleta Seletiva — Centro — Terça e Quinta','Total',
 '{"bairro":"Centro","diaSemana":"Terça-feira","horario":"07:00","cobertura":"Total","volumeMensal":"4200","tiposMateriais":"Papel, Plástico, Metal, Vidro","operador":"Cooperativa Recicla Perdões","mesReferencia":"05/2026"}'),
(mid,'meio-ambiente','coleta-seletiva','Coleta Seletiva — Jardim das Flores — Quarta','Total',
 '{"bairro":"Jardim das Flores","diaSemana":"Quarta-feira","horario":"07:30","cobertura":"Total","volumeMensal":"2800","tiposMateriais":"Papel, Plástico, Metal","operador":"Cooperativa Recicla Perdões","mesReferencia":"05/2026"}'),
(mid,'meio-ambiente','coleta-seletiva','Coleta Seletiva — São Sebastião — Segunda','Parcial',
 '{"bairro":"São Sebastião","diaSemana":"Segunda-feira","horario":"08:00","cobertura":"Parcial","volumeMensal":"1950","tiposMateriais":"Papel, Plástico","operador":"Cooperativa Recicla Perdões","mesReferencia":"05/2026"}'),
(mid,'meio-ambiente','coleta-seletiva','Coleta Seletiva — Vila Operária — Sexta','Parcial',
 '{"bairro":"Vila Operária","diaSemana":"Sexta-feira","horario":"08:00","cobertura":"Parcial","volumeMensal":"1600","tiposMateriais":"Papel, Plástico, Metal","operador":"Cooperativa Recicla Perdões","mesReferencia":"05/2026"}'),
(mid,'meio-ambiente','coleta-seletiva','Coleta Seletiva — Bairro dos Lagos — Quinta','Total',
 '{"bairro":"Bairro dos Lagos","diaSemana":"Quinta-feira","horario":"07:00","cobertura":"Total","volumeMensal":"2100","tiposMateriais":"Papel, Plástico, Metal, Vidro","operador":"Cooperativa Recicla Perdões","mesReferencia":"05/2026"}'),
(mid,'meio-ambiente','coleta-seletiva','Coleta Seletiva — Centro — Ecoponto Apr/2026','Total',
 '{"bairro":"Centro","diaSemana":"Sábado","horario":"08:00","cobertura":"Total","volumeMensal":"3100","tiposMateriais":"Eletrônicos, Óleo de cozinha, Pilhas, Baterias","operador":"Prefeitura Municipal","mesReferencia":"04/2026"}');

-- ── 2. Qualidade do Ar ────────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'meio-ambiente','qualidade-ar','Estação Centro — 03/05/2026','Bom',
 '{"estacao":"Estação Centro","dataLeitura":"2026-05-03","iqar":"42","nivel":"Bom","poluente":"PM2.5","concentracao":"8.4","alertaEmitido":"Não"}'),
(mid,'meio-ambiente','qualidade-ar','Estação Vila Operária — 03/05/2026','Moderado',
 '{"estacao":"Estação Vila Operária","dataLeitura":"2026-05-03","iqar":"78","nivel":"Moderado","poluente":"PM10","concentracao":"52.1","alertaEmitido":"Não"}'),
(mid,'meio-ambiente','qualidade-ar','Estação Centro — 25/04/2026','Bom',
 '{"estacao":"Estação Centro","dataLeitura":"2026-04-25","iqar":"38","nivel":"Bom","poluente":"O3","concentracao":"44.2","alertaEmitido":"Não"}'),
(mid,'meio-ambiente','qualidade-ar','Estação Jardim das Flores — 03/05/2026','Bom',
 '{"estacao":"Estação Jardim das Flores","dataLeitura":"2026-05-03","iqar":"31","nivel":"Bom","poluente":"NO2","concentracao":"18.6","alertaEmitido":"Não"}'),
(mid,'meio-ambiente','qualidade-ar','Estação Vila Operária — 15/04/2026','Inadequado',
 '{"estacao":"Estação Vila Operária","dataLeitura":"2026-04-15","iqar":"102","nivel":"Inadequado","poluente":"PM10","concentracao":"91.3","alertaEmitido":"Sim"}'),
(mid,'meio-ambiente','qualidade-ar','Estação Bairro dos Lagos — 01/05/2026','Bom',
 '{"estacao":"Estação Bairro dos Lagos","dataLeitura":"2026-05-01","iqar":"25","nivel":"Bom","poluente":"PM2.5","concentracao":"5.2","alertaEmitido":"Não"}');

-- ── 3. Recursos Hídricos ──────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'meio-ambiente','recursos-hidricos','Represa Municipal — Mai/2026','Própria',
 '{"manancial":"Represa Municipal de Perdões","dataColeta":"2026-05-02","nivel":"74","qualidade":"Própria","turbidez":"1.8","ph":"7.1","fluoreto":"0.7","observacao":"Nível dentro do esperado para a época. Monitoramento quinzenal."}'),
(mid,'meio-ambiente','recursos-hidricos','Córrego São Sebastião — Mai/2026','Própria',
 '{"manancial":"Córrego São Sebastião","dataColeta":"2026-05-01","nivel":"","qualidade":"Própria","turbidez":"3.2","ph":"6.9","fluoreto":"0.5","observacao":"Sem indícios de contaminação. Preservação da mata ciliar em bom estado."}'),
(mid,'meio-ambiente','recursos-hidricos','Ribeirão das Flores — Abr/2026','Alerta',
 '{"manancial":"Ribeirão das Flores","dataColeta":"2026-04-20","nivel":"","qualidade":"Alerta","turbidez":"12.4","ph":"6.2","fluoreto":"0.3","observacao":"Turbidez elevada após chuvas fortes. Possível carreamento de sedimentos da área agrícola adjacente."}'),
(mid,'meio-ambiente','recursos-hidricos','Represa Municipal — Abr/2026','Própria',
 '{"manancial":"Represa Municipal de Perdões","dataColeta":"2026-04-10","nivel":"71","qualidade":"Própria","turbidez":"2.1","ph":"7.0","fluoreto":"0.7","observacao":"Nível levemente abaixo da média histórica para abril."}'),
(mid,'meio-ambiente','recursos-hidricos','Poço Artesiano Bairro Lagos — Mai/2026','Própria',
 '{"manancial":"Poço Artesiano Bairro dos Lagos","dataColeta":"2026-05-03","nivel":"","qualidade":"Própria","turbidez":"0.4","ph":"7.3","fluoreto":"0.6","observacao":"Qualidade excelente. Poço dentro dos padrões de potabilidade."}'),
(mid,'meio-ambiente','recursos-hidricos','Córrego Vila Operária — Mar/2026','Imprópria',
 '{"manancial":"Córrego Vila Operária","dataColeta":"2026-03-15","nivel":"","qualidade":"Imprópria","turbidez":"28.7","ph":"5.8","fluoreto":"0.1","observacao":"Identificado lançamento irregular de esgoto. Notificação emitida. Fiscalização acionada."}');

-- ── 4. Arborização ───────────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'meio-ambiente','arborizacao','Plantio — Av. Getúlio Vargas — Centro','Executado',
 '{"via":"Av. Getúlio Vargas","bairro":"Centro","acao":"Plantio","quantidade":"24","especie":"Ipê-amarelo (Handroanthus albus)","responsavel":"Sec. Meio Ambiente","dataExecucao":"2026-04-10","status":"Executado"}'),
(mid,'meio-ambiente','arborizacao','Poda — Rua das Acácias — Jardim das Flores','Executado',
 '{"via":"Rua das Acácias","bairro":"Jardim das Flores","acao":"Poda","quantidade":"18","especie":"Diversas","responsavel":"Sec. Meio Ambiente","dataExecucao":"2026-04-18","status":"Executado"}'),
(mid,'meio-ambiente','arborizacao','Plantio — Rua Tiradentes — São Sebastião','Executado',
 '{"via":"Rua Tiradentes","bairro":"São Sebastião","acao":"Plantio","quantidade":"15","especie":"Sibipiruna (Cenostigma pluviosum)","responsavel":"Sec. Meio Ambiente","dataExecucao":"2026-03-22","status":"Executado"}'),
(mid,'meio-ambiente','arborizacao','Supressão — Rua Inconfidentes — Vila Operária','Executado',
 '{"via":"Rua Inconfidentes","bairro":"Vila Operária","acao":"Supressão","quantidade":"3","especie":"Ficus benjamina","responsavel":"Sec. Meio Ambiente","dataExecucao":"2026-03-05","status":"Executado"}'),
(mid,'meio-ambiente','arborizacao','Inventário — Bairro dos Lagos','Executado',
 '{"via":"Todas as vias","bairro":"Bairro dos Lagos","acao":"Inventário","quantidade":"312","especie":"Diversas (levantamento)","responsavel":"Sec. Meio Ambiente","dataExecucao":"2026-02-20","status":"Executado"}'),
(mid,'meio-ambiente','arborizacao','Tratamento fitossanitário — Praça Central','Executado',
 '{"via":"Praça Coronel Moraes","bairro":"Centro","acao":"Tratamento fitossanitário","quantidade":"8","especie":"Ficus e Tipuanas","responsavel":"Sec. Meio Ambiente","dataExecucao":"2026-04-25","status":"Executado"}'),
(mid,'meio-ambiente','arborizacao','Plantio — Marginal Ribeirão das Flores','Pendente',
 '{"via":"Marginal Ribeirão das Flores","bairro":"Bairro dos Lagos","acao":"Plantio","quantidade":"40","especie":"Aroeira-do-sertão (Myracrodruon urundeuva)","responsavel":"Sec. Meio Ambiente","dataExecucao":"2026-06-01","status":"Pendente"}');

-- ── 5. Áreas de Preservação ───────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'meio-ambiente','areas-preservacao','APP Ribeirão das Flores','Preservada',
 '{"nome":"APP Ribeirão das Flores","tipo":"APP","areaHa":"18.4","bairro":"Bairro dos Lagos","statusConservacao":"Preservada","responsavel":"Sec. Meio Ambiente","observacao":"Mata ciliar em bom estado. Monitoramento trimestral realizado. Área protegida por decreto municipal."}'),
(mid,'meio-ambiente','areas-preservacao','Parque Municipal das Nascentes','Em recuperação',
 '{"nome":"Parque Municipal das Nascentes","tipo":"Parque Municipal","areaHa":"32.7","bairro":"São Sebastião","statusConservacao":"Em recuperação","responsavel":"Sec. Meio Ambiente","observacao":"Área parcialmente degradada por atividade agrícola anterior. Reflorestamento em andamento desde 2024."}'),
(mid,'meio-ambiente','areas-preservacao','Reserva Legal — Fazenda São João','Preservada',
 '{"nome":"Reserva Legal Fazenda São João","tipo":"Reserva Legal","areaHa":"45.2","bairro":"Zona Rural","statusConservacao":"Preservada","responsavel":"Proprietário Rural (averbada)","observacao":"Reserva legal averbada em cartório. Vegetação nativa preservada. Fiscalização anual realizada."}'),
(mid,'meio-ambiente','areas-preservacao','APP Córrego São Sebastião','Degradada',
 '{"nome":"APP Córrego São Sebastião","tipo":"APP","areaHa":"6.8","bairro":"São Sebastião","statusConservacao":"Degradada","responsavel":"Sec. Meio Ambiente","observacao":"Vegetação ripária suprimida em trecho urbano. PRAD em elaboração para recuperação em 2026."}'),
(mid,'meio-ambiente','areas-preservacao','Área de Uso Sustentável — Lagoa Municipal','Preservada',
 '{"nome":"Área de Uso Sustentável Lagoa Municipal","tipo":"Área de Uso Sustentável","areaHa":"12.5","bairro":"Bairro dos Lagos","statusConservacao":"Preservada","responsavel":"Sec. Meio Ambiente","observacao":"Área de lazer e preservação. Pesca controlada permitida. Projeto de ecoturismo em planejamento."}');

-- ── 6. Energia Limpa ─────────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'meio-ambiente','energia-limpa','Usina Solar — Prédio da Prefeitura — Mai/2026','Operacional',
 '{"unidade":"Prédio da Prefeitura Municipal","tipo":"Solar fotovoltaico","capacidadeKwp":"42","geracaoMensalKwh":"4850","economiaReais":"3280","co2EvitadoKg":"2328","mesReferencia":"05/2026"}'),
(mid,'meio-ambiente','energia-limpa','Usina Solar — EMEF Dep. Pedro Soares — Mai/2026','Operacional',
 '{"unidade":"EMEF Dep. Pedro Soares","tipo":"Solar fotovoltaico","capacidadeKwp":"28","geracaoMensalKwh":"3220","economiaReais":"2175","co2EvitadoKg":"1546","mesReferencia":"05/2026"}'),
(mid,'meio-ambiente','energia-limpa','Usina Solar — UBS Centro — Abr/2026','Operacional',
 '{"unidade":"UBS Centro","tipo":"Solar fotovoltaico","capacidadeKwp":"18","geracaoMensalKwh":"2080","economiaReais":"1404","co2EvitadoKg":"998","mesReferencia":"04/2026"}'),
(mid,'meio-ambiente','energia-limpa','Biogás — Aterro Sanitário Municipal — Abr/2026','Operacional',
 '{"unidade":"Aterro Sanitário Municipal","tipo":"Biogás","capacidadeKwp":"15","geracaoMensalKwh":"9600","economiaReais":"6480","co2EvitadoKg":"4608","mesReferencia":"04/2026"}'),
(mid,'meio-ambiente','energia-limpa','Usina Solar — Ginásio Municipal — Mar/2026','Operacional',
 '{"unidade":"Ginásio Municipal de Esportes","tipo":"Solar fotovoltaico","capacidadeKwp":"22","geracaoMensalKwh":"2530","economiaReais":"1708","co2EvitadoKg":"1214","mesReferencia":"03/2026"}'),
(mid,'meio-ambiente','energia-limpa','Usina Solar — Secretaria de Educação — Mar/2026','Operacional',
 '{"unidade":"Secretaria Municipal de Educação","tipo":"Solar fotovoltaico","capacidadeKwp":"12","geracaoMensalKwh":"1380","economiaReais":"931","co2EvitadoKg":"662","mesReferencia":"03/2026"}');

-- ── 7. Alertas Ambientais ─────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'meio-ambiente','alertas-ambientais','Descarte irregular — Rua das Acácias','Resolvido',
 '{"tipo":"Descarte irregular","dataOcorrencia":"2026-04-28","local":"Rua das Acácias, Nº 120 — Jardim das Flores","gravidade":"Média","statusAtendimento":"Resolvido","responsavel":"Fiscalização Ambiental","descricao":"Descarte irregular de entulho e resíduos domésticos em terreno baldio. Notificação emitida ao proprietário. Resíduos removidos em 48h."}'),
(mid,'meio-ambiente','alertas-ambientais','Queimada — Zona Rural Norte','Em atendimento',
 '{"tipo":"Queimada","dataOcorrencia":"2026-05-01","local":"Estrada Municipal MG-390, km 4 — Zona Rural Norte","gravidade":"Alta","statusAtendimento":"Em atendimento","responsavel":"Defesa Civil / Bombeiros","descricao":"Foco de incêndio em área de pastagem com risco de alastramento para APP adjacente. Brigadistas acionados. Área de 3 ha afetada."}'),
(mid,'meio-ambiente','alertas-ambientais','Poluição hídrica — Córrego Vila Operária','Em atendimento',
 '{"tipo":"Poluição hídrica","dataOcorrencia":"2026-03-15","local":"Córrego Vila Operária — trecho urbano","gravidade":"Alta","statusAtendimento":"Em atendimento","responsavel":"Sec. Meio Ambiente","descricao":"Lançamento irregular de efluentes domésticos no córrego. Notificação emitida. Monitoramento semanal iniciado. COPAM acionado."}'),
(mid,'meio-ambiente','alertas-ambientais','Desmatamento — Margem Ribeirão das Flores','Resolvido',
 '{"tipo":"Desmatamento","dataOcorrencia":"2026-02-10","local":"Margem direita Ribeirão das Flores — Bairro dos Lagos","gravidade":"Média","statusAtendimento":"Resolvido","responsavel":"Fiscalização Ambiental","descricao":"Supressão de vegetação nativa sem autorização em APP. Auto de infração lavrado. Área embargada. Proprietário notificado para recuperação."}'),
(mid,'meio-ambiente','alertas-ambientais','Poluição sonora — Evento Vila Operária','Resolvido',
 '{"tipo":"Poluição sonora","dataOcorrencia":"2026-04-19","local":"Rua Inconfidentes, 450 — Vila Operária","gravidade":"Baixa","statusAtendimento":"Resolvido","responsavel":"Fiscalização Municipal","descricao":"Reclamação de moradores sobre nível de ruído em evento particular após 22h. Fiscais compareceram ao local. Evento encerrado às 23h30."}'),
(mid,'meio-ambiente','alertas-ambientais','Contaminação solo — Posto de combustível','Registrado',
 '{"tipo":"Contaminação solo","dataOcorrencia":"2026-04-30","local":"Av. Getúlio Vargas, 780 — Centro","gravidade":"Alta","statusAtendimento":"Registrado","responsavel":"Sec. Meio Ambiente","descricao":"Suspeita de vazamento de combustível em tanque subterrâneo de posto. Solo com odor de hidrocarboneto. Laudo geotécnico solicitado."}');

-- ── 8. Inventário de Emissões ────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'meio-ambiente','inventario-emissoes','Emissões Setor Transporte — 2025','Consolidado',
 '{"setor":"Transporte","exercicio":"2025","emissoesTco2":"4820","metaReducao":"10","acoesMitigacao":"Renovação da frota municipal com veículos flex e elétricos. Ampliação do transporte coletivo. Programa de ciclovias.","status":"Consolidado"}'),
(mid,'meio-ambiente','inventario-emissoes','Emissões Setor Resíduos — 2025','Consolidado',
 '{"setor":"Resíduos","exercicio":"2025","emissoesTco2":"1240","metaReducao":"15","acoesMitigacao":"Ampliação da coleta seletiva. Aproveitamento de biogás do aterro sanitário. Compostagem doméstica subsidiada.","status":"Consolidado"}'),
(mid,'meio-ambiente','inventario-emissoes','Emissões Setor Energia — 2025','Consolidado',
 '{"setor":"Energia","exercicio":"2025","emissoesTco2":"2310","metaReducao":"20","acoesMitigacao":"Expansão do programa de energia solar nos prédios públicos. Substituição de iluminação pública por LED. Meta: 50% de energia renovável até 2028.","status":"Consolidado"}'),
(mid,'meio-ambiente','inventario-emissoes','Emissões Setor Agricultura — 2025','Consolidado',
 '{"setor":"Agricultura","exercicio":"2025","emissoesTco2":"3180","metaReducao":"8","acoesMitigacao":"Programa de boas práticas agropecuárias. Incentivo ao plantio direto. Assistência técnica para redução de queimadas.","status":"Consolidado"}'),
(mid,'meio-ambiente','inventario-emissoes','Emissões Setor Indústria — 2025','Rascunho',
 '{"setor":"Indústria","exercicio":"2025","emissoesTco2":"890","metaReducao":"12","acoesMitigacao":"Programa de eficiência energética para indústrias locais. Incentivos fiscais para certificação ISO 14001.","status":"Rascunho"}'),
(mid,'meio-ambiente','inventario-emissoes','Inventário Consolidado Municipal — 2024','Consolidado',
 '{"setor":"Outros","exercicio":"2024","emissoesTco2":"12650","metaReducao":"12","acoesMitigacao":"Plano Municipal de Mitigação e Adaptação às Mudanças Climáticas (PMAMC) aprovado em 2023. Revisão prevista para 2026.","status":"Consolidado"}');

-- ── 9. Fiscalização Ambiental ─────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'meio-ambiente','fiscalizacao-ambiental','AUTO-2026-0018 — Descarte irregular','Pago',
 '{"numeroAuto":"AUTO-2026-0018","tipo":"Descarte irregular","infrator":"João Carlos Mendes","local":"Rua das Acácias, 120 — Jardim das Flores","dataLavratura":"2026-04-28","multa":"1500.00","status":"Pago"}'),
(mid,'meio-ambiente','fiscalizacao-ambiental','AUTO-2026-0021 — Desmatamento APP','Autuado',
 '{"numeroAuto":"AUTO-2026-0021","tipo":"Desmatamento","infrator":"Agropecuária Boa Vista Ltda","local":"Margem Ribeirão das Flores — Bairro dos Lagos","dataLavratura":"2026-02-10","multa":"8500.00","status":"Autuado"}'),
(mid,'meio-ambiente','fiscalizacao-ambiental','AUTO-2026-0035 — Poluição hídrica','Notificado',
 '{"numeroAuto":"AUTO-2026-0035","tipo":"Poluição","infrator":"Condomínio Vila Nova","local":"Córrego Vila Operária — trecho urbano","dataLavratura":"2026-03-18","multa":"5000.00","status":"Notificado"}'),
(mid,'meio-ambiente','fiscalizacao-ambiental','AUTO-2025-0142 — Construção irregular em APP','Recursado',
 '{"numeroAuto":"AUTO-2025-0142","tipo":"Construção irregular","infrator":"Maria Aparecida Sousa","local":"Margem Córrego São Sebastião — São Sebastião","dataLavratura":"2025-11-20","multa":"12000.00","status":"Recursado"}'),
(mid,'meio-ambiente','fiscalizacao-ambiental','AUTO-2026-0041 — Queimada área rural','Notificado',
 '{"numeroAuto":"AUTO-2026-0041","tipo":"Desmatamento","infrator":"Fazenda Santa Clara","local":"Estrada Municipal MG-390, km 4","dataLavratura":"2026-05-01","multa":"6000.00","status":"Notificado"}'),
(mid,'meio-ambiente','fiscalizacao-ambiental','AUTO-2025-0098 — Descarte de resíduos industriais','Pago',
 '{"numeroAuto":"AUTO-2025-0098","tipo":"Descarte irregular","infrator":"Metalúrgica Perdões ME","local":"Av. Industrial, 340 — Distrito Industrial","dataLavratura":"2025-08-14","multa":"9500.00","status":"Pago"}'),
(mid,'meio-ambiente','fiscalizacao-ambiental','AUTO-2026-0055 — Contaminação solo — posto','Registrado',
 '{"numeroAuto":"AUTO-2026-0055","tipo":"Poluição","infrator":"Auto Posto Central Ltda","local":"Av. Getúlio Vargas, 780 — Centro","dataLavratura":"2026-04-30","multa":"15000.00","status":"Notificado"}');

END $$;
