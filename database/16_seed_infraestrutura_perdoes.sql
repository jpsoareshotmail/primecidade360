-- ============================================================
-- Seed: Infraestrutura - Perdões/MG
-- Municipio ID: 428081cc-48fe-43d7-8f89-2f3ac5ce4ad9
-- ============================================================
SET search_path TO public;

DO $$
DECLARE
  mid UUID := '428081cc-48fe-43d7-8f89-2f3ac5ce4ad9';
BEGIN

-- ── 1. Gestão de Obras ────────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'infraestrutura','gestao-obras','Pavimentação Rua das Acácias — Jardim das Flores','Em execução',
 '{"titulo":"Pavimentação Rua das Acácias","categoria":"Pavimentação","bairro":"Jardim das Flores","responsavel":"Construtora Alves & Filhos Ltda","valorContrato":"420000.00","valorExecutado":"210000.00","percentualExecucao":"50","dataInicio":"2026-03-01","dataFim":"2026-06-30","status":"Em execução"}'),
(mid,'infraestrutura','gestao-obras','Construção da UBS Bairro dos Lagos','Em execução',
 '{"titulo":"Construção da UBS Bairro dos Lagos","categoria":"Saúde","bairro":"Bairro dos Lagos","responsavel":"Construtora Horizonte MG Ltda","valorContrato":"980000.00","valorExecutado":"392000.00","percentualExecucao":"40","dataInicio":"2026-01-15","dataFim":"2026-12-15","status":"Em execução"}'),
(mid,'infraestrutura','gestao-obras','Reforma e Ampliação EMEF Dep. Pedro Soares','Concluída',
 '{"titulo":"Reforma e Ampliação EMEF Dep. Pedro Soares","categoria":"Educação","bairro":"Centro","responsavel":"Engenharia Minas Construtora","valorContrato":"650000.00","valorExecutado":"650000.00","percentualExecucao":"100","dataInicio":"2025-08-01","dataFim":"2026-02-28","status":"Concluída"}'),
(mid,'infraestrutura','gestao-obras','Implantação de Ciclovia — Av. Getúlio Vargas','Planejada',
 '{"titulo":"Implantação de Ciclovia Av. Getúlio Vargas","categoria":"Transporte","bairro":"Centro","responsavel":"Sec. Infraestrutura Urbana","valorContrato":"185000.00","valorExecutado":"0.00","percentualExecucao":"0","dataInicio":"2026-07-01","dataFim":"2026-10-31","status":"Planejada"}'),
(mid,'infraestrutura','gestao-obras','Revitalização Praça Coronel Moraes','Concluída',
 '{"titulo":"Revitalização Praça Coronel Moraes","categoria":"Lazer","bairro":"Centro","responsavel":"Jardinagem & Paisagismo Perdões","valorContrato":"120000.00","valorExecutado":"120000.00","percentualExecucao":"100","dataInicio":"2025-11-10","dataFim":"2026-01-20","status":"Concluída"}'),
(mid,'infraestrutura','gestao-obras','Rede de Drenagem Pluvial — São Sebastião','Paralisada',
 '{"titulo":"Rede de Drenagem Pluvial São Sebastião","categoria":"Saneamento","bairro":"São Sebastião","responsavel":"Hidro-Obras Ltda","valorContrato":"560000.00","valorExecutado":"140000.00","percentualExecucao":"25","dataInicio":"2025-10-01","dataFim":"2026-04-30","status":"Paralisada"}'),
(mid,'infraestrutura','gestao-obras','Recapeamento Vila Operária — Fase 1','Em execução',
 '{"titulo":"Recapeamento Asfáltico Vila Operária Fase 1","categoria":"Pavimentação","bairro":"Vila Operária","responsavel":"Pavimentadora Centro-Oeste Ltda","valorContrato":"310000.00","valorExecutado":"186000.00","percentualExecucao":"60","dataInicio":"2026-02-15","dataFim":"2026-05-31","status":"Em execução"}'),
(mid,'infraestrutura','gestao-obras','Iluminação Pública LED — Centro','Concluída',
 '{"titulo":"Modernização Iluminação Pública LED Centro","categoria":"Iluminação","bairro":"Centro","responsavel":"Iluminação Minas Gerais Ltda","valorContrato":"245000.00","valorExecutado":"245000.00","percentualExecucao":"100","dataInicio":"2025-09-01","dataFim":"2025-12-20","status":"Concluída"}');

-- ── 2. Mapa de Obras ──────────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'infraestrutura','mapa-obras','Pavimentação Rua das Acácias','Em execução',
 '{"obra":"Pavimentação Rua das Acácias","bairro":"Jardim das Flores","latitude":"-21.0780","longitude":"-45.0870","descricao":"Pavimentação asfáltica de 480m lineares com guia e sarjeta. Previsão de conclusão: jun/2026.","status":"Em execução"}'),
(mid,'infraestrutura','mapa-obras','Construção UBS Bairro dos Lagos','Em execução',
 '{"obra":"Construção UBS Bairro dos Lagos","bairro":"Bairro dos Lagos","latitude":"-21.0760","longitude":"-45.1000","descricao":"Nova unidade básica de saúde com 12 consultórios, farmácia, sala de vacinas e recepção. 40% concluído.","status":"Em execução"}'),
(mid,'infraestrutura','mapa-obras','Reforma EMEF Dep. Pedro Soares','Concluída',
 '{"obra":"Reforma e Ampliação EMEF Dep. Pedro Soares","bairro":"Centro","latitude":"-21.0830","longitude":"-45.0920","descricao":"Reforma geral e ampliação com 4 salas de aula, biblioteca e quadra coberta. Concluída em fev/2026.","status":"Concluída"}'),
(mid,'infraestrutura','mapa-obras','Rede de Drenagem São Sebastião','Paralisada',
 '{"obra":"Rede de Drenagem Pluvial São Sebastião","bairro":"São Sebastião","latitude":"-21.0890","longitude":"-45.0980","descricao":"Implantação de 620m de galeria pluvial. Paralisada por irregularidade contratual. Retomada prevista jun/2026.","status":"Paralisada"}'),
(mid,'infraestrutura','mapa-obras','Recapeamento Vila Operária Fase 1','Em execução',
 '{"obra":"Recapeamento Asfáltico Vila Operária Fase 1","bairro":"Vila Operária","latitude":"-21.0850","longitude":"-45.0840","descricao":"Recapeamento de 7 ruas totalizando 1.200m. 60% concluído. Conclusão prevista mai/2026.","status":"Em execução"}'),
(mid,'infraestrutura','mapa-obras','Ciclovia Av. Getúlio Vargas','Planejada',
 '{"obra":"Implantação de Ciclovia Av. Getúlio Vargas","bairro":"Centro","latitude":"-21.0825","longitude":"-45.0915","descricao":"Ciclovia bidirecional de 1.800m com sinalização e lombofaixas. Início previsto jul/2026.","status":"Planejada"}');

-- ── 3. Saneamento ─────────────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'infraestrutura','saneamento','Água Tratada — Centro — Mai/2026','Atualizado',
 '{"zona":"Centro","tipo":"Água tratada","percentualCobertura":"98","domiciliosAtendidos":"3820","domiciliosTotal":"3898","mesReferencia":"05/2026","observacao":"Cobertura quase total. 78 domicílios irregulares sem ligação formal."}'),
(mid,'infraestrutura','saneamento','Esgoto Coletado — Centro — Mai/2026','Atualizado',
 '{"zona":"Centro","tipo":"Esgoto coletado","percentualCobertura":"84","domiciliosAtendidos":"3274","domiciliosTotal":"3898","mesReferencia":"05/2026","observacao":"Obra de extensão da rede em andamento. Meta 95% até dez/2026."}'),
(mid,'infraestrutura','saneamento','Água Tratada — Jardim das Flores — Mai/2026','Atualizado',
 '{"zona":"Jardim das Flores","tipo":"Água tratada","percentualCobertura":"95","domiciliosAtendidos":"1862","domiciliosTotal":"1960","mesReferencia":"05/2026","observacao":"Expansão da rede prevista para o 2º semestre."}'),
(mid,'infraestrutura','saneamento','Esgoto Tratado — Municipal — Abr/2026','Atualizado',
 '{"zona":"Perímetro Urbano","tipo":"Esgoto tratado","percentualCobertura":"72","domiciliosAtendidos":"10840","domiciliosTotal":"15056","mesReferencia":"04/2026","observacao":"ETE municipal operando a 88% da capacidade. Ampliação contratada — conclusão prev. 2027."}'),
(mid,'infraestrutura','saneamento','Lixo Coletado — Municipal — Mai/2026','Atualizado',
 '{"zona":"Perímetro Urbano + Rural","tipo":"Lixo coletado","percentualCobertura":"97","domiciliosAtendidos":"14604","domiciliosTotal":"15056","mesReferencia":"05/2026","observacao":"Coleta domiciliar diária na área urbana e 2x/semana na rural. 452 domicílios rurais remotos sem acesso."}'),
(mid,'infraestrutura','saneamento','Água Tratada — Bairro dos Lagos — Mai/2026','Atualizado',
 '{"zona":"Bairro dos Lagos","tipo":"Água tratada","percentualCobertura":"88","domiciliosAtendidos":"1210","domiciliosTotal":"1375","mesReferencia":"05/2026","observacao":"Expansão da adutora em fase de licitação."}');

-- ── 4. Iluminação ─────────────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'infraestrutura','iluminacao-infra','Centro — Mai/2026','Atualizado',
 '{"bairro":"Centro","mesReferencia":"05/2026","totalPontos":"1240","pontosLED":"1180","pontosVapSodio":"60","pontosDefeito":"8","consumoMensalKwh":"18600","custoMensal":"12558"}'),
(mid,'infraestrutura','iluminacao-infra','Jardim das Flores — Mai/2026','Atualizado',
 '{"bairro":"Jardim das Flores","mesReferencia":"05/2026","totalPontos":"820","pontosLED":"640","pontosVapSodio":"180","pontosDefeito":"22","consumoMensalKwh":"16400","custoMensal":"11070"}'),
(mid,'infraestrutura','iluminacao-infra','São Sebastião — Mai/2026','Atualizado',
 '{"bairro":"São Sebastião","mesReferencia":"05/2026","totalPontos":"710","pontosLED":"520","pontosVapSodio":"190","pontosDefeito":"31","consumoMensalKwh":"15620","custoMensal":"10543"}'),
(mid,'infraestrutura','iluminacao-infra','Vila Operária — Mai/2026','Atualizado',
 '{"bairro":"Vila Operária","mesReferencia":"05/2026","totalPontos":"580","pontosLED":"380","pontosVapSodio":"200","pontosDefeito":"45","consumoMensalKwh":"13920","custoMensal":"9396"}'),
(mid,'infraestrutura','iluminacao-infra','Bairro dos Lagos — Mai/2026','Atualizado',
 '{"bairro":"Bairro dos Lagos","mesReferencia":"05/2026","totalPontos":"490","pontosLED":"410","pontosVapSodio":"80","pontosDefeito":"14","consumoMensalKwh":"8820","custoMensal":"5953"}'),
(mid,'infraestrutura','iluminacao-infra','Zona Rural — Mai/2026','Atualizado',
 '{"bairro":"Zona Rural","mesReferencia":"05/2026","totalPontos":"210","pontosLED":"80","pontosVapSodio":"130","pontosDefeito":"18","consumoMensalKwh":"6300","custoMensal":"4252"}');

-- ── 5. Frota Municipal ────────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'infraestrutura','frota-municipal','PDO-4821 — Caminhão Caçamba','Disponível',
 '{"placa":"PDO-4821","tipo":"Caminhão","marca":"Mercedes-Benz","modelo":"Atego 2426","ano":"2021","secretaria":"Sec. de Obras e Infraestrutura","status":"Disponível","ultimaManutencao":"2026-04-10"}'),
(mid,'infraestrutura','frota-municipal','PDO-3312 — Retroescavadeira','Em uso',
 '{"placa":"PDO-3312","tipo":"Retroescavadeira","marca":"Case","modelo":"580N","ano":"2019","secretaria":"Sec. de Obras e Infraestrutura","status":"Em uso","ultimaManutencao":"2026-03-22"}'),
(mid,'infraestrutura','frota-municipal','PDO-5501 — Ônibus Escolar','Disponível',
 '{"placa":"PDO-5501","tipo":"Ônibus","marca":"Volkswagen","modelo":"17.280 OT","ano":"2022","secretaria":"Sec. de Educação","status":"Disponível","ultimaManutencao":"2026-04-28"}'),
(mid,'infraestrutura','frota-municipal','PDO-2240 — Van Saúde','Disponível',
 '{"placa":"PDO-2240","tipo":"Van","marca":"Ford","modelo":"Transit 2.2","ano":"2020","secretaria":"Sec. de Saúde","status":"Disponível","ultimaManutencao":"2026-04-15"}'),
(mid,'infraestrutura','frota-municipal','PDO-1188 — Trator Agrícola','Manutenção',
 '{"placa":"PDO-1188","tipo":"Trator","marca":"New Holland","modelo":"TL75E","ano":"2017","secretaria":"Sec. de Agricultura","status":"Manutenção","ultimaManutencao":"2026-05-02"}'),
(mid,'infraestrutura','frota-municipal','PDO-6630 — Caminhão Pipa','Disponível',
 '{"placa":"PDO-6630","tipo":"Caminhão","marca":"Iveco","modelo":"Tector 170E28","ano":"2023","secretaria":"Sec. de Meio Ambiente","status":"Disponível","ultimaManutencao":"2026-04-20"}'),
(mid,'infraestrutura','frota-municipal','PDO-0974 — Carro Administrativo','Em uso',
 '{"placa":"PDO-0974","tipo":"Carro","marca":"Chevrolet","modelo":"S10 2.8 CD","ano":"2022","secretaria":"Gabinete do Prefeito","status":"Em uso","ultimaManutencao":"2026-03-18"}'),
(mid,'infraestrutura','frota-municipal','PDO-7745 — Caminhão Compactador','Disponível',
 '{"placa":"PDO-7745","tipo":"Caminhão","marca":"Volkswagen","modelo":"Constellation 17.250","ano":"2020","secretaria":"Sec. de Serviços Urbanos","status":"Disponível","ultimaManutencao":"2026-04-05"}');

-- ── 6. Manutenção de Vias ─────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'infraestrutura','manutencao-vias','Buraco — Rua Coronel Moraes, 340 — Centro','Concluída',
 '{"endereco":"Rua Coronel Moraes, 340","bairro":"Centro","tipo":"Buraco","prioridade":"Alta","dataAbertura":"2026-04-15","dataExecucao":"2026-04-17","status":"Concluída","responsavel":"Equipe de Tapa-buracos"}'),
(mid,'infraestrutura','manutencao-vias','Sinalização — Av. Getúlio Vargas c/ Rua XV — Centro','Concluída',
 '{"endereco":"Av. Getúlio Vargas c/ Rua XV de Novembro","bairro":"Centro","tipo":"Sinalização","prioridade":"Média","dataAbertura":"2026-03-20","dataExecucao":"2026-04-02","status":"Concluída","responsavel":"Sec. de Trânsito"}'),
(mid,'infraestrutura','manutencao-vias','Buraco — Rua das Acácias, 88 — Jardim das Flores','Em execução',
 '{"endereco":"Rua das Acácias, 88","bairro":"Jardim das Flores","tipo":"Buraco","prioridade":"Média","dataAbertura":"2026-04-28","dataExecucao":"","status":"Em execução","responsavel":"Equipe de Tapa-buracos"}'),
(mid,'infraestrutura','manutencao-vias','Drenagem — Rua Tiradentes — São Sebastião','Aberta',
 '{"endereco":"Rua Tiradentes, trecho 200-400","bairro":"São Sebastião","tipo":"Drenagem","prioridade":"Alta","dataAbertura":"2026-05-01","dataExecucao":"","status":"Aberta","responsavel":"Sec. de Obras"}'),
(mid,'infraestrutura','manutencao-vias','Recapeamento — Rua Inconfidentes — Vila Operária','Em execução',
 '{"endereco":"Rua Inconfidentes, trecho completo","bairro":"Vila Operária","tipo":"Recapeamento","prioridade":"Alta","dataAbertura":"2026-02-15","dataExecucao":"","status":"Em execução","responsavel":"Pavimentadora Centro-Oeste Ltda"}'),
(mid,'infraestrutura','manutencao-vias','Calçada — Av. das Flores — Bairro dos Lagos','Aberta',
 '{"endereco":"Av. das Flores, 50-320","bairro":"Bairro dos Lagos","tipo":"Calçada","prioridade":"Baixa","dataAbertura":"2026-04-10","dataExecucao":"","status":"Aberta","responsavel":"Sec. de Obras"}'),
(mid,'infraestrutura','manutencao-vias','Buraco — Rua São João — São Sebastião','Concluída',
 '{"endereco":"Rua São João, 120","bairro":"São Sebastião","tipo":"Buraco","prioridade":"Urgente","dataAbertura":"2026-04-22","dataExecucao":"2026-04-23","status":"Concluída","responsavel":"Equipe de Tapa-buracos"}');

-- ── 7. Contratos de Obras ─────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'infraestrutura','contratos-obras','CT-INFRA-2026-001 — Pavimentação Jardim das Flores','Vigente',
 '{"numero":"CT-INFRA-2026-001","objeto":"Pavimentação asfáltica Rua das Acácias e adjacentes — Jardim das Flores","empreiteira":"Construtora Alves & Filhos Ltda","cnpj":"12.345.678/0001-90","valor":"420000.00","dataAssinatura":"2026-02-20","prazoMeses":"5","percentualMedicao":"50","status":"Vigente"}'),
(mid,'infraestrutura','contratos-obras','CT-INFRA-2026-002 — UBS Bairro dos Lagos','Vigente',
 '{"numero":"CT-INFRA-2026-002","objeto":"Construção da Unidade Básica de Saúde no Bairro dos Lagos","empreiteira":"Construtora Horizonte MG Ltda","cnpj":"23.456.789/0001-01","valor":"980000.00","dataAssinatura":"2026-01-10","prazoMeses":"12","percentualMedicao":"40","status":"Vigente"}'),
(mid,'infraestrutura','contratos-obras','CT-INFRA-2025-008 — EMEF Dep. Pedro Soares','Concluído',
 '{"numero":"CT-INFRA-2025-008","objeto":"Reforma e ampliação da EMEF Dep. Pedro Soares — salas de aula, biblioteca e quadra","empreiteira":"Engenharia Minas Construtora","cnpj":"34.567.890/0001-12","valor":"650000.00","dataAssinatura":"2025-07-15","prazoMeses":"8","percentualMedicao":"100","status":"Concluído"}'),
(mid,'infraestrutura','contratos-obras','CT-INFRA-2026-003 — Recapeamento Vila Operária','Vigente',
 '{"numero":"CT-INFRA-2026-003","objeto":"Recapeamento asfáltico de 7 vias na Vila Operária — Fase 1","empreiteira":"Pavimentadora Centro-Oeste Ltda","cnpj":"45.678.901/0001-23","valor":"310000.00","dataAssinatura":"2026-02-01","prazoMeses":"4","percentualMedicao":"60","status":"Vigente"}'),
(mid,'infraestrutura','contratos-obras','CT-INFRA-2025-012 — Drenagem São Sebastião','Rescindido',
 '{"numero":"CT-INFRA-2025-012","objeto":"Implantação de rede de drenagem pluvial no bairro São Sebastião","empreiteira":"Hidro-Obras Ltda","cnpj":"56.789.012/0001-34","valor":"560000.00","dataAssinatura":"2025-09-20","prazoMeses":"7","percentualMedicao":"25","status":"Rescindido"}'),
(mid,'infraestrutura','contratos-obras','CT-INFRA-2025-005 — Iluminação LED Centro','Concluído',
 '{"numero":"CT-INFRA-2025-005","objeto":"Modernização da iluminação pública para LED no Centro — 1.180 pontos","empreiteira":"Iluminação Minas Gerais Ltda","cnpj":"67.890.123/0001-45","valor":"245000.00","dataAssinatura":"2025-08-25","prazoMeses":"5","percentualMedicao":"100","status":"Concluído"}'),
(mid,'infraestrutura','contratos-obras','CT-INFRA-2026-004 — Ciclovia Av. Getúlio Vargas','Vigente',
 '{"numero":"CT-INFRA-2026-004","objeto":"Implantação de ciclovia bidirecional na Av. Getúlio Vargas — 1.800m","empreiteira":"Urbanismo Perdões Ltda","cnpj":"78.901.234/0001-56","valor":"185000.00","dataAssinatura":"2026-06-01","prazoMeses":"4","percentualMedicao":"0","status":"Vigente"}');

-- ── 8. Indicadores de Qualidade ───────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'infraestrutura','indicadores-qualidade','Percentual de vias pavimentadas — Mai/2026','Atualizado',
 '{"indicador":"Percentual de vias pavimentadas","valor":"68","meta":"80","unidade":"%","mesReferencia":"05/2026","fonte":"Sec. de Obras e Infraestrutura","observacao":"Crescimento de 3% em relação a 2025. Obras em andamento devem elevar para 72% até dez/2026."}'),
(mid,'infraestrutura','indicadores-qualidade','Cobertura de abastecimento de água — Mai/2026','Atualizado',
 '{"indicador":"Cobertura de abastecimento de água tratada","valor":"94","meta":"100","unidade":"%","mesReferencia":"05/2026","fonte":"COPASA/SAAE","observacao":"Expansão da rede em licitação para atingir 98% até 2027."}'),
(mid,'infraestrutura','indicadores-qualidade','Cobertura de coleta de esgoto — Mai/2026','Atualizado',
 '{"indicador":"Cobertura de coleta de esgoto","valor":"78","meta":"95","unidade":"%","mesReferencia":"05/2026","fonte":"COPASA","observacao":"Obra de expansão da rede de esgoto em execução no Jardim das Flores e Bairro dos Lagos."}'),
(mid,'infraestrutura','indicadores-qualidade','Pontos de iluminação com LED — Mai/2026','Atualizado',
 '{"indicador":"Percentual de pontos de iluminação com LED","valor":"81","meta":"100","unidade":"%","mesReferencia":"05/2026","fonte":"Sec. de Obras","observacao":"Meta de 100% LED prevista para 2028 conforme Plano de Eficiência Energética Municipal."}'),
(mid,'infraestrutura','indicadores-qualidade','Tempo médio de reparação de vias — Abr/2026','Atualizado',
 '{"indicador":"Tempo médio de atendimento de buracos","valor":"3.2","meta":"2","unidade":"dias","mesReferencia":"04/2026","fonte":"Ouvidoria Municipal","observacao":"Meta de 2 dias ainda não atingida. Equipes reforçadas a partir de maio/2026."}'),
(mid,'infraestrutura','indicadores-qualidade','Obras concluídas no prazo — 2026','Atualizado',
 '{"indicador":"Percentual de obras concluídas no prazo","valor":"62","meta":"85","unidade":"%","mesReferencia":"05/2026","fonte":"Sec. de Obras e Infraestrutura","observacao":"Principais causas de atraso: chuvas excessivas e rescisão contratual (CT-INFRA-2025-012)."}'),
(mid,'infraestrutura','indicadores-qualidade','Satisfação com serviços de infraestrutura — T1/2026','Atualizado',
 '{"indicador":"Índice de satisfação com infraestrutura urbana","valor":"6.8","meta":"8.0","unidade":"(0-10)","mesReferencia":"03/2026","fonte":"Pesquisa de Satisfação Municipal","observacao":"Pesquisa trimestral com 420 entrevistados. Principal queixa: buracos e calçadas irregulares."}');

-- ── 9. Patrimônio Público ─────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados) VALUES
(mid,'infraestrutura','patrimonio-publico','Prédio da Prefeitura Municipal','Ótimo',
 '{"descricao":"Prédio da Prefeitura Municipal de Perdões","tipo":"Edificação","localizacao":"Rua Coronel Moraes, 100 — Centro","valorAvaliado":"2800000.00","areaM2":"1240","conservacao":"Ótimo","responsavel":"Sec. de Administração","observacao":"Construção de 1978, reformada em 2022. Laudos estruturais em dia."}'),
(mid,'infraestrutura','patrimonio-publico','EMEF Dep. Pedro Soares','Ótimo',
 '{"descricao":"Escola Municipal de Ensino Fundamental Dep. Pedro Soares","tipo":"Edificação","localizacao":"Av. Getúlio Vargas, 320 — Centro","valorAvaliado":"3200000.00","areaM2":"2800","conservacao":"Ótimo","responsavel":"Sec. de Educação","observacao":"Reforma e ampliação concluída em fev/2026. Capacidade: 600 alunos."}'),
(mid,'infraestrutura','patrimonio-publico','Ginásio Municipal de Esportes','Bom',
 '{"descricao":"Ginásio Municipal de Esportes Prefeito Antônio Batista","tipo":"Edificação","localizacao":"Rua das Acácias, 500 — Jardim das Flores","valorAvaliado":"1850000.00","areaM2":"3200","conservacao":"Bom","responsavel":"Sec. de Esportes","observacao":"Reforma do telhado necessária. Previsão de licitação 2º sem/2026."}'),
(mid,'infraestrutura','patrimonio-publico','Terreno para Nova UBS — Bairro dos Lagos','Bom',
 '{"descricao":"Terreno destinado à construção da nova UBS","tipo":"Terreno","localizacao":"Rua das Flores, 10 — Bairro dos Lagos","valorAvaliado":"420000.00","areaM2":"1800","conservacao":"Bom","responsavel":"Sec. de Saúde","observacao":"Obra em andamento. Entrega prevista para dez/2026."}'),
(mid,'infraestrutura','patrimonio-publico','Praça Coronel Moraes','Ótimo',
 '{"descricao":"Praça Coronel Moraes (revitalizada em 2026)","tipo":"Edificação","localizacao":"Praça Coronel Moraes — Centro","valorAvaliado":"380000.00","areaM2":"4200","conservacao":"Ótimo","responsavel":"Sec. de Obras","observacao":"Revitalização concluída em jan/2026 com piso novo, iluminação LED, academia ao ar livre e playground."}'),
(mid,'infraestrutura','patrimonio-publico','Aterro Sanitário Municipal','Regular',
 '{"descricao":"Aterro Sanitário Municipal de Perdões","tipo":"Edificação","localizacao":"Estrada Vicinal MG-390, km 8 — Zona Rural","valorAvaliado":"1100000.00","areaM2":"52000","conservacao":"Regular","responsavel":"Sec. de Serviços Urbanos","observacao":"Capacidade atingindo 75%. Estudo de ampliação ou novo local em andamento. Aproveitamento de biogás operacional."}'),
(mid,'infraestrutura','patrimonio-publico','Caminhão Compactador PDO-7745','Bom',
 '{"descricao":"Caminhão Compactador de Resíduos PDO-7745","tipo":"Veículo","localizacao":"Garagem Municipal — Av. Industrial, 10","valorAvaliado":"385000.00","areaM2":"","conservacao":"Bom","responsavel":"Sec. de Serviços Urbanos","observacao":"Adquirido em 2020. Revisão periódica em dia. Vida útil estimada até 2030."}'),
(mid,'infraestrutura','patrimonio-publico','Retroescavadeira Case 580N — PDO-3312','Bom',
 '{"descricao":"Retroescavadeira Case 580N","tipo":"Equipamento","localizacao":"Garagem Municipal — Av. Industrial, 10","valorAvaliado":"320000.00","areaM2":"","conservacao":"Bom","responsavel":"Sec. de Obras e Infraestrutura","observacao":"Adquirida em 2019. Em uso. Próxima revisão prevista para ago/2026."}');

END $$;
