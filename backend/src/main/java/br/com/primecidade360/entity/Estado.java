package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "estados")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Estado {

    @Id
    @Column(name = "cd_uf", length = 2)
    private String cdUf;

    @Column(name = "nm_uf", nullable = false, length = 50)
    private String nmUf;

    @Column(name = "sigla_uf", nullable = false, length = 2, unique = true)
    private String siglaUf;

    @Column(name = "cd_regiao", length = 1)
    private String cdRegiao;

    @Column(name = "nm_regiao", length = 50)
    private String nmRegiao;

    @Column(name = "sigla_rg", length = 2)
    private String siglaRg;

    @Column(name = "area_km2", precision = 15, scale = 3)
    private BigDecimal areaKm2;
}
