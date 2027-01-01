-- Ano em que a construção apareceu nas imagens (database/mapa/marcar_novas.py). Vazio: sem indício de que seja nova.
ALTER TABLE construcoes_mapeadas ADD COLUMN apareceu_em SMALLINT;
DROP INDEX idx_construcoes_posicao;
CREATE INDEX idx_construcoes_posicao ON construcoes_mapeadas (municipio_id, latitude, longitude) INCLUDE (area, confianca, apareceu_em);
