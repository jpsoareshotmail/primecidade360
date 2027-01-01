-- O total e os quadrados do mapa saem só do índice, sem ler os contornos. Faz diferença em cidade grande.
DROP INDEX idx_construcoes_posicao;
CREATE INDEX idx_construcoes_posicao ON construcoes_mapeadas (municipio_id, latitude, longitude) INCLUDE (area, confianca);
