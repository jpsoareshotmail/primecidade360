package br.com.primecidade360.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/** Conta de cidadão vista pela prefeitura, ao lado do registro municipal com o mesmo CPF, para comparar. */
public record CidadaoResponse(UUID id, String nome, String email, String cpf, LocalDate dataNascimento, String telefone,
                              boolean ativo, LocalDateTime verificadoEm, LocalDateTime criadoEm,
                              String registroNome, LocalDate registroNascimento) {
}
