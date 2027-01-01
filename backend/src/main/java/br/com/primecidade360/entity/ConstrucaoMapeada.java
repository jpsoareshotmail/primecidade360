package br.com.primecidade360.entity;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.util.UUID;

/** Construção vista por satélite, ainda não comparada com o cadastro. Só é gravada pela carga. */
@Entity
@Immutable
@Table(name = "construcoes_mapeadas")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConstrucaoMapeada {

    @Id
    private UUID id;

    @Column(name = "municipio_id", nullable = false)
    private UUID municipioId;

    @Column(nullable = false)
    private double latitude;

    @Column(nullable = false)
    private double longitude;

    @Column(nullable = false)
    private BigDecimal area;

    @Column(nullable = false)
    private BigDecimal confianca;

    /** Ano em que apareceu nas imagens; nulo quando não há indício de que seja nova. */
    @Column(name = "apareceu_em")
    private Short apareceuEm;

    /** GeoJSON. */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private JsonNode contorno;
}
