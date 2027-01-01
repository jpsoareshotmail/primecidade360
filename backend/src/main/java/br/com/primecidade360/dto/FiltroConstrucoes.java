package br.com.primecidade360.dto;

/** Filtros do mapa; o que não vier na consulta não filtra nada. Inclui areaMin e exclui areaMax. novasDesde: só as que apareceram a partir desse ano. */
public record FiltroConstrucoes(Double areaMin, Double areaMax, Double certeza, Integer novasDesde) {

    public FiltroConstrucoes {
        areaMin = areaMin == null ? 0 : areaMin;
        areaMax = areaMax == null ? 1e9 : areaMax;
        certeza = certeza == null ? 0 : certeza;
        novasDesde = novasDesde == null ? 0 : novasDesde;
    }

    public static final FiltroConstrucoes NENHUM = new FiltroConstrucoes(null, null, null, null);
}
