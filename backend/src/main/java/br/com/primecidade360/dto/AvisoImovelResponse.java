package br.com.primecidade360.dto;

import br.com.primecidade360.entity.MedicaoImovel.Situacao;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/** O que o proprietário vê da medição do próprio imóvel. */
public record AvisoImovelResponse(UUID id, String inscricao, Situacao situacao, BigDecimal construidaCadastrada, BigDecimal construidaApurada,
                                  BigDecimal terrenoCadastrado, BigDecimal terrenoApurado, String observacao, LocalDate prazo,
                                  boolean podeResponder, LocalDateTime aceitaEm, String contestacao, String resposta, List<UUID> fotos) {
}
