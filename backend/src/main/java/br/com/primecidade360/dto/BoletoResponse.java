package br.com.primecidade360.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
public class BoletoResponse {
    private String nossoNumero;
    private String linhaDigitavel;
    private String codigoBarras;
    private String beneficiario;
    private String cnpjBeneficiario;
    private String pagador;
    private String cpfCnpjPagador;
    private String emailPagador;
    private String tipo;
    private String descricao;
    private LocalDate dataDocumento;
    private LocalDate dataVencimento;
    private BigDecimal valor;
    private String localPagamento;
    private String origem;       // "PF" | "PJ"
    private UUID impostoId;
}
