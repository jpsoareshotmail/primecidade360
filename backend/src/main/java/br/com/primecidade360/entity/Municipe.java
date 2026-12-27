package br.com.primecidade360.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "municipes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Municipe {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "municipio_id", nullable = false)
    private Municipio municipio;

    // ── Dados pessoais ──────────────────────────────────────────
    @Column(nullable = false, length = 200)
    private String nome;

    @Column(length = 14)
    private String cpf;

    @Column(name = "data_nascimento")
    private LocalDate dataNascimento;

    @Column(length = 20)
    private String sexo;

    @Column(name = "estado_civil", length = 30)
    private String estadoCivil;

    @Column(length = 100)
    private String naturalidade;

    @Column(length = 50)
    @Builder.Default
    private String nacionalidade = "Brasileiro(a)";

    // ── Contato ────────────────────────────────────────────────
    @Column(length = 20)
    private String telefone;

    @Column(length = 20)
    private String celular;

    @Column(length = 200)
    private String email;

    // ── Endereço ───────────────────────────────────────────────
    @Column(length = 10)
    private String cep;

    @Column(length = 300)
    private String logradouro;

    @Column(length = 20)
    private String numero;

    @Column(length = 100)
    private String complemento;

    @Column(length = 100)
    private String bairro;

    @Column(length = 100)
    private String cidade;

    @Column(length = 2)
    private String uf;

    // ── Documentos ────────────────────────────────────────────
    @Column(length = 30)
    private String rg;

    @Column(name = "rg_orgao_emissor", length = 30)
    private String rgOrgaoEmissor;

    @Column(name = "rg_data_emissao")
    private LocalDate rgDataEmissao;

    @Column(name = "titulo_eleitor", length = 20)
    private String tituloEleitor;

    @Column(name = "zona_eleitoral", length = 10)
    private String zonaEleitoral;

    @Column(name = "secao_eleitoral", length = 10)
    private String secaoEleitoral;

    @Column(name = "pis_pasep", length = 20)
    private String pisPasep;

    // ── Dados sociais ─────────────────────────────────────────
    @Column(length = 20)
    private String nis;

    @Column(length = 20)
    private String cns;

    @Column(length = 30)
    private String deficiencia;

    @Column(length = 60)
    private String escolaridade;

    @Column(name = "renda_familiar", precision = 12, scale = 2)
    private BigDecimal rendaFamiliar;

    @Column(name = "situacao_ocupacional", length = 40)
    private String situacaoOcupacional;

    @Column(columnDefinition = "text")
    private String observacoes;

    @Column(nullable = false)
    @Builder.Default
    private boolean ativo = true;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;
}
