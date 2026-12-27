package br.com.primecidade360.service;

import br.com.primecidade360.dto.ArrecadacaoItemResponse;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Date;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ArrecadacaoService {

    private final JdbcTemplate jdbcTemplate;
    private final AcessoMunicipio acesso;

    private static final String SQL_DATA = """
            SELECT 'PF' AS origem, im.id, m.nome, m.cpf AS documento, m.email,
                   im.tipo, im.descricao, im.competencia, im.vencimento,
                   im.valor, im.status, im.data_pagamento, im.valor_pago
            FROM impostos_municipe im
            JOIN municipes m ON m.id = im.municipe_id
            WHERE im.municipio_id = ?::uuid
              AND (? = '' OR im.status = ?)
              AND (? = '' OR im.tipo = ?)
            UNION ALL
            SELECT 'PJ', ie.id, e.razao_social, e.cnpj, COALESCE(mr.email,''),
                   ie.tipo, ie.descricao, ie.competencia, ie.vencimento,
                   ie.valor, ie.status, ie.data_pagamento, ie.valor_pago
            FROM impostos_empresa ie
            JOIN empresas e ON e.id = ie.empresa_id
            LEFT JOIN municipes mr ON mr.id = e.municipe_id
            WHERE ie.municipio_id = ?::uuid
              AND (? = '' OR ie.status = ?)
              AND (? = '' OR ie.tipo = ?)
            ORDER BY vencimento DESC
            LIMIT ? OFFSET ?
            """;

    private static final String SQL_COUNT = """
            SELECT COUNT(*) FROM (
              SELECT im.id
              FROM impostos_municipe im
              WHERE im.municipio_id = ?::uuid
                AND (? = '' OR im.status = ?)
                AND (? = '' OR im.tipo = ?)
              UNION ALL
              SELECT ie.id
              FROM impostos_empresa ie
              WHERE ie.municipio_id = ?::uuid
                AND (? = '' OR ie.status = ?)
                AND (? = '' OR ie.tipo = ?)
            ) t
            """;

    @Transactional(readOnly = true)
    public Page<ArrecadacaoItemResponse> listar(UUID municipioId, String status, String tipo, int page, int size) {
        acesso.exigir(municipioId);
        String st = status == null ? "" : status;
        String tp = tipo == null ? "" : tipo;
        String municipioStr = municipioId.toString();

        Long totalCount = jdbcTemplate.queryForObject(
                SQL_COUNT,
                Long.class,
                municipioStr, st, st, tp, tp,
                municipioStr, st, st, tp, tp
        );
        long total = totalCount == null ? 0L : totalCount;

        List<ArrecadacaoItemResponse> items = jdbcTemplate.query(
                SQL_DATA,
                ps -> {
                    ps.setString(1, municipioStr);
                    ps.setString(2, st);
                    ps.setString(3, st);
                    ps.setString(4, tp);
                    ps.setString(5, tp);
                    ps.setString(6, municipioStr);
                    ps.setString(7, st);
                    ps.setString(8, st);
                    ps.setString(9, tp);
                    ps.setString(10, tp);
                    ps.setInt(11, size);
                    ps.setInt(12, page * size);
                },
                (rs, rowNum) -> {
                    LocalDate vencimento = toLocalDate(rs.getDate("vencimento"));
                    String dbStatus = rs.getString("status");
                    String effectiveStatus = dbStatus;
                    if ("PENDENTE".equals(dbStatus) && vencimento != null && vencimento.isBefore(LocalDate.now())) {
                        effectiveStatus = "VENCIDO";
                    }
                    return ArrecadacaoItemResponse.builder()
                            .id(UUID.fromString(rs.getString("id")))
                            .origem(rs.getString("origem"))
                            .nomeProprietario(rs.getString("nome"))
                            .documento(rs.getString("documento"))
                            .email(rs.getString("email"))
                            .tipo(rs.getString("tipo"))
                            .descricao(rs.getString("descricao"))
                            .competencia(toLocalDate(rs.getDate("competencia")))
                            .vencimento(vencimento)
                            .valor(rs.getBigDecimal("valor"))
                            .status(effectiveStatus)
                            .dataPagamento(toLocalDate(rs.getDate("data_pagamento")))
                            .valorPago(rs.getBigDecimal("valor_pago"))
                            .build();
                }
        );

        return new PageImpl<>(items, PageRequest.of(page, size), total);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> stats(UUID municipioId, int ano) {
        acesso.exigir(municipioId);
        String mid = municipioId.toString();
        LocalDate hoje = LocalDate.now();

        long pendentePF = countByStatusAndTable("impostos_municipe", mid, "PENDENTE", false, hoje);
        long pendentePJ = countByStatusAndTable("impostos_empresa", mid, "PENDENTE", false, hoje);
        long totalPendente = pendentePF + pendentePJ;

        long vencidoPF = countByStatusAndTable("impostos_municipe", mid, "PENDENTE", true, hoje);
        long vencidoPJ = countByStatusAndTable("impostos_empresa", mid, "PENDENTE", true, hoje);
        long totalVencido = vencidoPF + vencidoPJ;

        long pagoPF = countByStatusAndTable("impostos_municipe", mid, "PAGO", false, hoje);
        long pagoPJ = countByStatusAndTable("impostos_empresa", mid, "PAGO", false, hoje);
        long totalPago = pagoPF + pagoPJ;

        BigDecimal somaPagoPF = sumFieldByStatus("impostos_municipe", mid, "valor_pago", "PAGO");
        BigDecimal somaPagoPJ = sumFieldByStatus("impostos_empresa", mid, "valor_pago", "PAGO");
        BigDecimal somaPago = somaPagoPF.add(somaPagoPJ);

        BigDecimal somaPendentePF = sumFieldByStatus("impostos_municipe", mid, "valor", "PENDENTE");
        BigDecimal somaPendentePJ = sumFieldByStatus("impostos_empresa", mid, "valor", "PENDENTE");
        BigDecimal somaPendente = somaPendentePF.add(somaPendentePJ);

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("totalPendente", totalPendente);
        map.put("totalVencido", totalVencido);
        map.put("totalPago", totalPago);
        map.put("somaPago", somaPago);
        map.put("somaPendente", somaPendente);
        return map;
    }

    // ── helpers ────────────────────────────────────────────────

    private long countByStatusAndTable(String table, String municipioId, String status, boolean vencido, LocalDate hoje) {
        String vencidoClause = vencido ? " AND vencimento < '" + hoje + "'" : "";
        String sql = "SELECT COUNT(*) FROM " + table + " WHERE municipio_id = ?::uuid AND status = ?" + vencidoClause;
        Long result = jdbcTemplate.queryForObject(sql, Long.class, municipioId, status);
        return result == null ? 0L : result;
    }

    private BigDecimal sumFieldByStatus(String table, String municipioId, String field, String status) {
        String sql = "SELECT COALESCE(SUM(" + field + "), 0) FROM " + table + " WHERE municipio_id = ?::uuid AND status = ?";
        BigDecimal result = jdbcTemplate.queryForObject(sql, BigDecimal.class, municipioId, status);
        return result == null ? BigDecimal.ZERO : result;
    }

    private LocalDate toLocalDate(Date sqlDate) {
        return sqlDate == null ? null : sqlDate.toLocalDate();
    }
}
