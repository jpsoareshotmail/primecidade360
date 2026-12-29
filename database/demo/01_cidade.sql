-- Demonstração: Prefeitura de Mairiporã - SP. Todos os dados são fictícios.
-- O cadastro da cidade é criado pelo backend, com CIDADE_IBGE=3528502 e DEMONSTRACAO=true.
SET search_path TO public;

-- Senha das três contas: admin@123
INSERT INTO usuarios (id, nome, email, senha_hash, perfil, municipio_id, ativo)
VALUES
    ('22222222-0000-0000-0000-000000000001', 'Administrador do Sistema', 'admin@primecidade360.com.br',
     '$2a$10$5lQv6nQjAcHDw/bso6iMpOw3SZkagw/q8tqvWWvfE97qeQ4zgZPAq', 'ADMIN',
     (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), true),
    ('22222222-0000-0000-0000-000000000002', 'Gestor Municipal', 'gestor@primecidade360.com.br',
     '$2a$10$5lQv6nQjAcHDw/bso6iMpOw3SZkagw/q8tqvWWvfE97qeQ4zgZPAq', 'GESTOR',
     (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), true),
    ('22222222-0000-0000-0000-000000000003', 'Vereador João Silva', 'vereador@primecidade360.com.br',
     '$2a$10$5lQv6nQjAcHDw/bso6iMpOw3SZkagw/q8tqvWWvfE97qeQ4zgZPAq', 'VEREADOR',
     (SELECT id FROM municipios WHERE codigo_ibge = '3528502'), true);

INSERT INTO portal_conteudo (municipio_id, mensagem, sobre)
SELECT id, 'Faça pedidos à prefeitura, acompanhe as respostas e consulte as contas públicas pela internet.',
       'Mairiporã fica na Região Metropolitana de São Paulo, junto à Serra da Cantareira.'
FROM municipios WHERE codigo_ibge = '3528502'
ON CONFLICT DO NOTHING;
