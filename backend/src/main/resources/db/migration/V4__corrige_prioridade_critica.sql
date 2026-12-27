-- O sistema só reconhece BAIXA, MEDIA, ALTA e URGENTE; CRITICA veio de um script antigo
-- e impedia a listagem das denúncias da cidade.
UPDATE denuncias SET prioridade = 'URGENTE' WHERE prioridade = 'CRITICA';
