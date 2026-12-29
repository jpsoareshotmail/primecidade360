package br.com.primecidade360.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PortalRequest(
        @Size(max = 120, message = "Título muito longo") String titulo,
        @Size(max = 400, message = "Mensagem muito longa") String mensagem,
        @Size(max = 300, message = "Aviso muito longo") String aviso,
        @Size(max = 10000, message = "Texto sobre a cidade muito longo") String sobre,
        @Size(max = 150, message = "Nome do prefeito muito longo") String prefeito,
        @Size(max = 250, message = "Endereço muito longo") String endereco,
        @Size(max = 40, message = "Telefone muito longo") String telefone,
        @Email(message = "E-mail inválido") @Size(max = 200, message = "E-mail muito longo") String email,
        @Size(max = 150, message = "Horário muito longo") String horario,
        // Só https: impede publicar link que execute código na página
        @Pattern(regexp = "|https://\\S+", message = "Instagram: use o endereço completo, começando com https://")
        @Size(max = 300, message = "Link do Instagram muito longo") String instagram,
        @Pattern(regexp = "|https://\\S+", message = "Facebook: use o endereço completo, começando com https://")
        @Size(max = 300, message = "Link do Facebook muito longo") String facebook,
        @Size(max = 200, message = "Crédito da foto muito longo") String creditoCapa,
        @Size(max = 200, message = "Crédito da foto muito longo") String creditoCidade) {
}
