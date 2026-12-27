package br.com.primecidade360.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryResponse {
    private Long totalObras;
    private Long obrasEmExecucao;
    private Long obrasConcluidas;
    private Long obrasParalisadas;
    private Double percentualObrasConcluidas;
    private Long totalContratos;
    private BigDecimal valorTotalContratos;
    private Long totalDenuncias;
    private Long denunciasAbertas;
    private Long denunciasEmAndamento;
    private Long denunciasResolvidas;
    private BigDecimal receitaMes;
    private BigDecimal despesaMes;
    private Long indicadoresAcimaMetа;
    private Long totalMunicipes;
    private Long totalEmpresas;
    private Long totalImoveis;
    private Long impostosEmpresaPendentes;
    private Long impostosEmpresaPagos;
    private java.math.BigDecimal impostosEmpresaSomaPendente;
    private java.math.BigDecimal impostosEmpresaSomaPaga;
    private String nomeMunicipio;
    private String estadoMunicipio;
}
