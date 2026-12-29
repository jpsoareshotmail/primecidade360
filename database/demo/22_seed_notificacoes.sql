-- Seed: Notificações fictícias para Mairiporã/SP
DO $$
DECLARE mid UUID := (SELECT id FROM municipios WHERE codigo_ibge = '3528502');
BEGIN

-- ── Defesa Civil ───────────────────────────────────────────────
INSERT INTO registros_modulo (municipio_id, modulo, funcionalidade, titulo, status, dados, criado_em) VALUES
(mid,'seguranca','defesa-civil','Risco de inundação — Rio das Pedras', 'Alerta', '{"tipo":"Enchente","descricao":"Nível do Rio das Pedras atingiu cota de atenção (3,2m). Famílias em área de várzea em estado de prontidão para remoção preventiva.","bairro":"Bela Vista","dataOcorrencia":"2025-05-02","familiaAfetadas":"28","danoEstimado":"0","status":"Alerta"}','2025-05-02'),
(mid,'seguranca','defesa-civil','Deslizamento de encosta — Rua do Morro', 'Emergência', '{"tipo":"Deslizamento","descricao":"Deslizamento de terra atingiu 2 residências na Rua do Morro após chuvas intensas de 120mm em 6 horas. Equipes de resgate mobilizadas.","bairro":"Alto da Serra","dataOcorrencia":"2025-04-28","familiaAfetadas":"5","danoEstimado":"180000","status":"Emergência"}','2025-04-28'),
(mid,'seguranca','defesa-civil','Incêndio em vegetação — Zona Rural Sul', 'Alerta', '{"tipo":"Incêndio","descricao":"Foco de incêndio em pastagem com vento de 40km/h. Risco de propagação para área de APP próxima ao Ribeirão das Flores.","bairro":"Zona Rural Sul","dataOcorrencia":"2025-05-01","familiaAfetadas":"0","danoEstimado":"0","status":"Alerta"}','2025-05-01'),
(mid,'seguranca','defesa-civil','Vendaval causou destelhamento no bairro São João', 'Alerta', '{"tipo":"Vendaval","descricao":"Vendaval de 80km/h causou destelhamento em 7 residências e queda de 3 árvores sobre vias públicas. Solicitado apoio da Companhia de Energia para religação.","bairro":"São João","dataOcorrencia":"2025-04-30","familiaAfetadas":"12","danoEstimado":"45000","status":"Alerta"}','2025-04-30'),

-- ── Regulação de Leitos ────────────────────────────────────────
(mid,'saude','regulacao-leitos','UTI — Pronto-Socorro Municipal (maio/2025)','Crítico','{"unidade":"Pronto-Socorro Municipal","tipoLeito":"UTI","totalLeitos":"4","leitosOcupados":"4","leitosLivres":"0","taxaOcupacao":"100","data":"2025-05-03","status":"Crítico"}','2025-05-03'),
(mid,'saude','regulacao-leitos','Pediatria — UPA Centro (maio/2025)','Alerta','{"unidade":"UPA Centro","tipoLeito":"Pediátrico","totalLeitos":"8","leitosOcupados":"7","leitosLivres":"1","taxaOcupacao":"87.5","data":"2025-05-03","status":"Alerta"}','2025-05-03'),
(mid,'saude','regulacao-leitos','Maternidade — Hospital São Lucas (maio/2025)','Alerta','{"unidade":"Hospital São Lucas","tipoLeito":"Maternidade","totalLeitos":"10","leitosOcupados":"9","leitosLivres":"1","taxaOcupacao":"90","data":"2025-05-02","status":"Alerta"}','2025-05-02'),

-- ── Vigilância Epidemiológica ──────────────────────────────────
(mid,'saude','vigilancia-epidemiologica','Dengue — SE 17/2025 — Surto ativo bairro Eldorado','Surto','{"agravo":"Dengue","semanaEpidemiologica":"SE 17/2025","casosSuspeitos":"84","casosConfirmados":"47","casosDescartados":"15","obitos":"0","bairro":"Eldorado","status":"Surto"}','2025-04-28'),
(mid,'saude','vigilancia-epidemiologica','Leptospirose — SE 16/2025 — Monitorando','Monitorando','{"agravo":"Leptospirose","semanaEpidemiologica":"SE 16/2025","casosSuspeitos":"6","casosConfirmados":"2","casosDescartados":"2","obitos":"0","bairro":"Bela Vista","status":"Monitorando"}','2025-04-21'),
(mid,'saude','vigilancia-epidemiologica','Síndrome Gripal — SE 17/2025 — Aumento atípico','Monitorando','{"agravo":"Influenza H3N2","semanaEpidemiologica":"SE 17/2025","casosSuspeitos":"142","casosConfirmados":"89","casosDescartados":"31","obitos":"0","bairro":"Vários","status":"Monitorando"}','2025-04-29'),

-- ── Conformidade LRF ───────────────────────────────────────────
(mid,'financas','conformidade-lrf','Pessoal Câmara — Limite prudencial atingido','Alerta (90%)','{"indicador":"Despesa com Pessoal — Câmara Municipal","competencia":"1º Quadrimestre 2025","limite":"6","valorApurado":"342800","percentualUtilizado":"95.2","recl":"23820000","status":"Alerta (90%)","observacao":"Câmara atingiu 95,2% do sub-limite de 6% da RCL. Limite prudencial é 95%. Necessário controle imediato de novas despesas."}','2025-04-30'),
(mid,'financas','conformidade-lrf','Dívida Consolidada — Monitoramento preventivo','Alerta (90%)','{"indicador":"Dívida Consolidada Líquida — Total","competencia":"2024","limite":"120","valorApurado":"24980000","percentualUtilizado":"104.9","recl":"23820000","status":"Alerta (90%)","observacao":"DCL ultrapassou a RCL. Embora abaixo do limite legal de 120%, requer atenção e plano de amortização para o exercício de 2025."}','2025-04-30'),

-- ── Alertas Fiscais ────────────────────────────────────────────
(mid,'financas','alertas-fiscal','Prazo licitação coleta de lixo — 30 dias','Aberto','{"tipo":"Outro","descricao":"Contrato CT-002/2024 com Ecoplan vence em 31/12/2025. Abertura do edital de licitação deve ocorrer em até 30 dias para evitar emergência contratual e possível interrupção da coleta.","indicadorAfetado":"Contratos Serviços Essenciais","nivel":"Alto","dataAlerta":"2025-05-03","prazoAcao":"2025-06-03","responsavel":"Sec. de Administração","status":"Aberto"}','2025-05-03'),
(mid,'financas','alertas-fiscal','FUNDEB — Execução abaixo do mínimo no 1º bimestre','Em tratamento','{"tipo":"LRF - Educação","descricao":"Aplicação em MDE ficou em 23,4% no 1º bimestre, abaixo dos 25% mínimos. Necessário aumentar empenhos em custeio e investimentos educacionais nos próximos meses.","indicadorAfetado":"Aplicação Mínima FUNDEB","nivel":"Médio","dataAlerta":"2025-03-31","prazoAcao":"2025-06-30","responsavel":"Sec. de Educação","status":"Em tratamento"}','2025-03-31'),
(mid,'financas','alertas-fiscal','SIOPE — Envio quadrimestral pendente','Aberto','{"tipo":"Outro","descricao":"Relatório SIOPE do 1º quadrimestre de 2025 ainda não foi enviado ao FNDE. Prazo final: 30/04/2025. Atraso pode gerar irregularidade e suspensão de repasses federais de saúde.","indicadorAfetado":"Relatórios Obrigatórios","nivel":"Alto","dataAlerta":"2025-04-25","prazoAcao":"2025-04-30","responsavel":"Sec. de Saúde","status":"Aberto"}','2025-04-25'),

-- ── Alertas de Metas — Educação ────────────────────────────────
(mid,'educacao','alertas-metas','EMEF Cônego Ribeiro — IDEB abaixo da meta 2024','Aberto','{"escola":"EMEF Cônego Ribeiro","indicador":"IDEB","metaPrevista":"5.8","valorAtual":"4.9","percentualAtingimento":"84.5","prazo":"2025-12-31","nivel":"Alto","status":"Aberto"}','2025-04-15'),
(mid,'educacao','alertas-metas','EMEI Pequeno Príncipe — Frequência crítica março','Aberto','{"escola":"EMEI Pequeno Príncipe","indicador":"Taxa de Frequência","metaPrevista":"90","valorAtual":"78.3","percentualAtingimento":"87","prazo":"2025-05-31","nivel":"Alto","status":"Aberto"}','2025-04-20'),
(mid,'educacao','alertas-metas','EMEF São Sebastião — Evasão acima do limite','Em tratamento','{"escola":"EMEF São Sebastião","indicador":"Taxa de Evasão","metaPrevista":"2","valorAtual":"5.8","percentualAtingimento":"34.5","prazo":"2025-06-30","nivel":"Crítico","status":"Em tratamento"}','2025-04-10'),
(mid,'educacao','alertas-metas','Transporte escolar rota 3 — irregular há 2 dias','Aberto','{"escola":"Zona Rural — Rota 3","indicador":"Regularidade do Transporte","metaPrevista":"100","valorAtual":"0","percentualAtingimento":"0","prazo":"2025-05-05","nivel":"Crítico","status":"Aberto"}','2025-05-01'),

-- ── Alertas de Hotspots — Segurança ───────────────────────────
(mid,'seguranca','alertas-hotspots','Furtos em série — Centro Histórico','Em tratamento','{"bairro":"Centro","tipoAlerta":"Furto frequente","descricao":"12 furtos registrados em 15 dias na área do comércio central. Padrão indica ação de grupo organizado. Câmeras de monitoramento reforçadas na região.","nivelRisco":"Alto","dataIdentificacao":"2025-04-20","acaoTomada":"Rondas diurnas reforçadas e operação especial planejada para 10/05","status":"Em tratamento"}','2025-04-20'),
(mid,'seguranca','alertas-hotspots','Tráfico de drogas — Vila Operária','Monitorando','{"bairro":"Vila Operária","tipoAlerta":"Tráfico","descricao":"Denúncias anônimas recorrentes indicam ponto de venda na Rua das Flores, 340. Informações repassadas à Polícia Civil para investigação.","nivelRisco":"Crítico","dataIdentificacao":"2025-04-15","acaoTomada":"Informações repassadas à PC/SP. Monitoramento via câmera CAM-07.","status":"Monitorando"}','2025-04-15'),
(mid,'seguranca','alertas-hotspots','Iluminação precária — Bairro Eldorado','Em tratamento','{"bairro":"Eldorado","tipoAlerta":"Iluminação precária","descricao":"Trecho de 400m da Av. das Acácias sem iluminação adequada, concentrando 60% das ocorrências noturnas do bairro.","nivelRisco":"Médio","dataIdentificacao":"2025-04-25","acaoTomada":"Solicitada troca de 18 luminárias. Prazo Eletro Luz: 15/05/2025.","status":"Em tratamento"}','2025-04-25'),

-- ── Alertas de Vencimento — Cemitério ─────────────────────────
(mid,'cemiterio','alertas-vencimento','Concessão vencida — Quadra B Nº 14','Vencido','{"concessionario":"Família Pereira Gomes","cpf":"321.654.987-00","email":"familia.pgomes@email.com","cemiterio":"Cemitério Municipal São João","quadra":"B","numero":"14","dataVencimento":"2025-03-01","diasRestantes":"-63","notificacaoEnviada":"Sim","status":"Vencido"}','2025-03-01'),
(mid,'cemiterio','alertas-vencimento','Concessão a vencer em 10 dias — Quadra C Nº 22','Pendente','{"concessionario":"Família Rodrigues Silva","cpf":"456.123.789-11","email":"rodrigues.silva@email.com","cemiterio":"Cemitério Municipal São João","quadra":"C","numero":"22","dataVencimento":"2025-05-13","diasRestantes":"10","notificacaoEnviada":"Sim","status":"Pendente"}','2025-04-30'),
(mid,'cemiterio','alertas-vencimento','Concessão a vencer em 25 dias — Quadra A Nº 8','Pendente','{"concessionario":"Família Costa Almeida","cpf":"789.456.123-22","email":"costa.almeida@email.com","cemiterio":"Cemitério Municipal São João","quadra":"A","numero":"8","dataVencimento":"2025-05-28","diasRestantes":"25","notificacaoEnviada":"Não","status":"Pendente"}','2025-04-30'),
(mid,'cemiterio','alertas-vencimento','Concessão vencida há 6 meses — Quadra D Nº 31','Vencido','{"concessionario":"Espólio Nunes Barbosa","cpf":"654.321.098-33","email":"","cemiterio":"Cemitério Municipal São João","quadra":"D","numero":"31","dataVencimento":"2024-11-01","diasRestantes":"-183","notificacaoEnviada":"Sim","status":"Vencido"}','2024-11-01');

-- ── Denúncias urgentes ─────────────────────────────────────────
INSERT INTO denuncias (municipio_id, protocolo, titulo, descricao, categoria, status, prioridade, nome_cidadao, email_cidadao, bairro_id, criado_em, atualizado_em)
SELECT mid, 'DEN-2025-0101', 'Buraco profundo na pista — Av. Santos Dumont', 'Buraco de aproximadamente 1 metro de diâmetro e 40cm de profundidade na faixa central da Av. Santos Dumont, altura do nº 620. Já causou acidente com motociclista.', 'Pavimentação', 'ABERTA', 'URGENTE', 'Carlos Eduardo Pires', 'carlos.pires@email.com', id, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'
FROM bairros WHERE municipio_id = mid LIMIT 1;

INSERT INTO denuncias (municipio_id, protocolo, titulo, descricao, categoria, status, prioridade, nome_cidadao, email_cidadao, bairro_id, criado_em, atualizado_em)
SELECT mid, 'DEN-2025-0102', 'Vazamento de esgoto a céu aberto — Rua das Flores', 'Esgoto transbordando da rede na Rua das Flores, nº 280. Situação persiste há 5 dias, gerando mau cheiro e risco sanitário para moradores vizinhos.', 'Saneamento', 'EM_ANDAMENTO', 'URGENTE', 'Maria Aparecida Santos', 'maria.santos2@email.com', id, NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day'
FROM bairros WHERE municipio_id = mid LIMIT 1;

INSERT INTO denuncias (municipio_id, protocolo, titulo, descricao, categoria, status, prioridade, nome_cidadao, email_cidadao, bairro_id, criado_em, atualizado_em)
SELECT mid, 'DEN-2025-0103', 'Árvore com risco de queda — Praça Central', 'Árvore de grande porte na Praça Central com raízes expostas e inclinação perigosa após vendaval. Risco iminente de queda sobre banco público e área de lazer infantil.', 'Meio Ambiente', 'ABERTA', 'URGENTE', 'José Henrique Lopes', 'jose.lopes@email.com', id, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'
FROM bairros WHERE municipio_id = mid LIMIT 1;

INSERT INTO denuncias (municipio_id, protocolo, titulo, descricao, categoria, status, prioridade, nome_cidadao, email_cidadao, bairro_id, criado_em, atualizado_em)
SELECT mid, 'DEN-2025-0104', 'Falta de médico na UBS Eldorado há 3 dias', 'UBS do bairro Eldorado está sem médico clínico há 3 dias consecutivos. Pacientes sendo orientados a procurar UPA, sobrecarregando o serviço de urgência.', 'Saúde', 'ABERTA', 'ALTA', 'Ana Lúcia Ferreira', 'ana.ferreira@email.com', id, NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'
FROM bairros WHERE municipio_id = mid LIMIT 1;

INSERT INTO denuncias (municipio_id, protocolo, titulo, descricao, categoria, status, prioridade, nome_cidadao, email_cidadao, bairro_id, criado_em, atualizado_em)
SELECT mid, 'DEN-2025-0105', 'Descarte irregular de entulho — Estrada Velha', 'Terreno na Estrada Velha, km 3, sendo usado como depósito clandestino de entulho e resíduos de construção. Volume estimado superior a 20 toneladas.', 'Meio Ambiente', 'EM_ANDAMENTO', 'ALTA', 'Roberto Nascimento', 'roberto.nasc@email.com', id, NOW() - INTERVAL '7 days', NOW() - INTERVAL '2 days'
FROM bairros WHERE municipio_id = mid LIMIT 1;

INSERT INTO denuncias (municipio_id, protocolo, titulo, descricao, categoria, status, prioridade, nome_cidadao, email_cidadao, bairro_id, criado_em, atualizado_em)
SELECT mid, 'DEN-2025-0106', 'Iluminação apagada há 10 dias — Bairro Eldorado', 'Trecho de 300m da Rua Amazonas, bairro Eldorado, sem iluminação pública há 10 dias. Moradores relatam sensação de insegurança e já houve ocorrência de furto na região.', 'Iluminação', 'EM_ANALISE', 'ALTA', 'Patrícia Oliveira Mendes', 'patricia.mendes@email.com', id, NOW() - INTERVAL '10 days', NOW() - INTERVAL '4 days'
FROM bairros WHERE municipio_id = mid LIMIT 1;

END $$;
