package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "municipios_ibge")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MunicipioIbge {

    @Id
    @Column(name = "cd_mun", length = 7)
    private String cdMun;

    @Column(name = "nm_mun", nullable = false, length = 150)
    private String nmMun;

    @Column(name = "sigla_uf", nullable = false, length = 2)
    private String siglaUf;

    @Column(name = "cd_uf", nullable = false, length = 2)
    private String cdUf;

    @Column(name = "cd_rgi", length = 6)
    private String cdRgi;

    @Column(name = "nm_rgi", length = 100)
    private String nmRgi;

    @Column(name = "cd_rgint", length = 4)
    private String cdRgint;

    @Column(name = "nm_rgint", length = 100)
    private String nmRgint;

    @Column(name = "cd_concurb", length = 10)
    private String cdConcurb;

    @Column(name = "nm_concurb", length = 150)
    private String nmConcurb;

    @Column(name = "area_km2", precision = 15, scale = 3)
    private BigDecimal areaKm2;

    @Column
    private Integer populacao;
}
