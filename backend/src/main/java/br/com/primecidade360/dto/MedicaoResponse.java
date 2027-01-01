package br.com.primecidade360.dto;

import br.com.primecidade360.entity.MedicaoAndamento.Acao;
import com.fasterxml.jackson.annotation.JsonUnwrapped;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record MedicaoResponse(@JsonUnwrapped MedicaoItemResponse item, BigDecimal terrenoCadastrado, BigDecimal areaLote, String fonte,
                              BigDecimal construidaApurada, BigDecimal terrenoApurado, Integer pavimentos, String observacao,
                              LocalDateTime notificadaEm, LocalDate prazo, LocalDateTime aceitaEm, String contestacao, String resposta,
                              BigDecimal construidaAnterior, boolean podeAplicar, List<UUID> fotos, List<Andamento> andamentos) {

    public record Andamento(Acao acao, String texto, String autor, LocalDateTime em) {}
}
