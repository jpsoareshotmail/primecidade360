package br.com.primecidade360.dto;

import java.time.LocalDate;

/** "temCadastro" diz se há registro municipal com o CPF; só é informado depois da confirmação da identidade. */
public record ContaCidadaoResponse(String nome, String email, String cpf, LocalDate dataNascimento, String telefone,
                                   boolean verificado, boolean temCadastro) {
}
