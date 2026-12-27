package br.com.primecidade360.dto;

import br.com.primecidade360.entity.Atendimento;
import br.com.primecidade360.entity.AtendimentoAndamento;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class AtendimentoResponse {
    private UUID id;
    private String protocolo;
    /** Devolvido uma única vez, na abertura. */
    private String chave;
    /** Consulta sem o código de acesso: só a situação é informada. */
    private boolean restrito;
    private boolean podeResponder;

    private String municipioNome;
    private Atendimento.Tipo tipo;
    private String assunto;
    private String titulo;
    private String descricao;
    private Atendimento.Status status;
    private Atendimento.Prioridade prioridade;
    private Atendimento.Resultado resultado;
    private LocalDate prazo;
    private Boolean prorrogado;
    private UUID setorId;
    private String setorNome;
    private String bairroNome;

    private Boolean anonimo;
    private String nome;
    private String documento;
    private String email;
    private String telefone;

    private LocalDateTime criadoEm;
    private LocalDateTime concluidoEm;
    private List<Andamento> andamentos;

    public record Andamento(UUID id, AtendimentoAndamento.Acao acao, Atendimento.Status status, String setorNome,
                            String comentario, boolean publico, String autor, LocalDateTime criadoEm, List<Anexo> anexos) {}

    public record Anexo(UUID id, String nome, String tipo, Integer tamanho) {}
}
