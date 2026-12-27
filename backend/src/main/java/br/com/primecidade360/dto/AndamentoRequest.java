package br.com.primecidade360.dto;

import br.com.primecidade360.entity.Atendimento;
import br.com.primecidade360.entity.AtendimentoAndamento;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record AndamentoRequest(
        @NotNull(message = "Escolha a ação") AtendimentoAndamento.Acao acao,
        @Size(max = 10000, message = "Texto muito longo") String comentario,
        UUID setorId,
        Atendimento.Resultado resultado,
        Atendimento.Prioridade prioridade) {
}
