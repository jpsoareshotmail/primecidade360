package br.com.primecidade360.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class MunicipeImportResultDto {
    private int totalLinhas;
    private int importados;
    private int atualizados;
    private int ignorados;
    private List<String> erros;
}
