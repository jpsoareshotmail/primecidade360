package br.com.primecidade360.dto;

/** Filtros do mapa; o que não vier na consulta não filtra nada. Inclui areaMin e exclui areaMax. */
public record FiltroConstrucoes(Double areaMin, Double areaMax, Double certeza) {

    public FiltroConstrucoes {
        areaMin = areaMin == null ? 0 : areaMin;
        areaMax = areaMax == null ? 1e9 : areaMax;
        certeza = certeza == null ? 0 : certeza;
    }

    public static final FiltroConstrucoes NENHUM = new FiltroConstrucoes(null, null, null);
}
