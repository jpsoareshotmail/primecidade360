-- Conta de cidadão da demonstração, com a identidade já confirmada. Senha: admin@123
-- Usa o CPF fictício do primeiro munícipe, que tem imóveis, IPTU pago e em aberto.
SET search_path TO public;

INSERT INTO usuarios (id, nome, email, senha_hash, perfil, municipio_id, ativo)
SELECT '22222222-0000-0000-0000-000000000009', 'João Pereira', 'cidadao@primecidade360.com.br',
       '$2a$10$5lQv6nQjAcHDw/bso6iMpOw3SZkagw/q8tqvWWvfE97qeQ4zgZPAq', 'CIDADAO', id, true
FROM municipios WHERE codigo_ibge = '3528502'
ON CONFLICT DO NOTHING;

INSERT INTO cidadaos (usuario_id, municipio_id, cpf, data_nascimento, telefone, confirmado_em, verificado_em)
SELECT id, municipio_id, '12345678900', '1980-01-01', '(11) 99999-0000', NOW(), NOW()
FROM usuarios WHERE id = '22222222-0000-0000-0000-000000000009'
ON CONFLICT DO NOTHING;
