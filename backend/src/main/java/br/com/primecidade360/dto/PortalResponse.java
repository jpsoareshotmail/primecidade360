package br.com.primecidade360.dto;

import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Builder
public record PortalResponse(
        UUID municipioId, boolean demonstracao, boolean assistente, boolean mapeamento, String nome, String estado, Integer populacao, BigDecimal areaKm2,
        String titulo, String mensagem, String aviso, String sobre, String prefeito, String endereco,
        String telefone, String email, String horario, String instagram, String facebook,
        String brasaoUrl, String capaUrl, String cidadeUrl, String creditoCapa, String creditoCidade, LocalDateTime atualizadoEm) {
}
