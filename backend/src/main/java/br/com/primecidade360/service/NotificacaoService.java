package br.com.primecidade360.service;

import br.com.primecidade360.dto.NotificacaoResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class NotificacaoService {

    private final JdbcTemplate jdbc;

    private static final Map<String, String> MODULO_LABEL = Map.of(
        "seguranca",  "Segurança",
        "financas",   "Finanças",
        "educacao",   "Educação",
        "saude",      "Saúde",
        "cemiterio",  "Cemitério",
        "infraestrutura", "Infraestrutura",
        "meio-ambiente",  "Meio Ambiente"
    );

    private static final Map<String, String> STATUS_NIVEL = new LinkedHashMap<>() {{
        put("Crítico",       "CRITICO");
        put("Alto",          "CRITICO");
        put("Aberto",        "AVISO");
        put("Em tratamento", "AVISO");
        put("Monitorando",   "AVISO");
        put("Alerta",        "AVISO");
        put("Alerta (90%)",  "AVISO");
        put("Acima do limite","CRITICO");
        put("Surto",         "CRITICO");
        put("Emergência",    "CRITICO");
        put("Subfaturamento","AVISO");
    }};

    public List<NotificacaoResponse> listar(UUID municipioId) {
        List<NotificacaoResponse> result = new ArrayList<>();

        // ── 1. Alertas de módulos ──────────────────────────────────
        String sqlAlertas = """
            SELECT id::text, modulo, funcionalidade, titulo, status, criado_em
            FROM registros_modulo
            WHERE municipio_id = ?::uuid
              AND (
                funcionalidade LIKE 'alertas-%'
                OR funcionalidade IN ('defesa-civil','vigilancia-epidemiologica','regulacao-leitos','conformidade-lrf')
              )
              AND status NOT IN ('Resolvido','Encerrado','Normal','Dentro do limite','Aprovado','Publicado','Dentro da meta')
            ORDER BY criado_em DESC
            LIMIT 50
            """;

        jdbc.query(sqlAlertas, rs -> {
            String status = rs.getString("status");
            String nivel = STATUS_NIVEL.getOrDefault(status, "AVISO");
            String modulo = rs.getString("modulo");
            result.add(NotificacaoResponse.builder()
                .id(rs.getString("id"))
                .tipo("ALERTA")
                .nivel(nivel)
                .titulo(rs.getString("titulo"))
                .descricao(labelFuncionalidade(rs.getString("funcionalidade")) + " — " + status)
                .modulo(modulo)
                .moduloLabel(MODULO_LABEL.getOrDefault(modulo, modulo))
                .criadoEm(rs.getTimestamp("criado_em").toLocalDateTime())
                .build());
        }, municipioId.toString());

        // ── 2. Atendimentos vencidos, vencendo ou urgentes ────────
        String sqlAtendimentos = """
            SELECT id::text, protocolo, titulo, prioridade, criado_em, prazo - CURRENT_DATE AS dias
            FROM atendimentos
            WHERE municipio_id = ?::uuid
              AND status NOT IN ('CONCLUIDO','ARQUIVADO')
              AND (prazo <= CURRENT_DATE + 5 OR prioridade = 'URGENTE')
            ORDER BY prazo, criado_em
            LIMIT 20
            """;

        jdbc.query(sqlAtendimentos, rs -> {
            int dias = rs.getInt("dias");
            boolean urgente = "URGENTE".equals(rs.getString("prioridade"));
            String prazo = dias < 0 ? "Prazo vencido há " + -dias + " dia(s)"
                    : dias == 0 ? "O prazo vence hoje" : "Prazo vence em " + dias + " dia(s)";
            result.add(NotificacaoResponse.builder()
                .id(rs.getString("id"))
                .tipo("ATENDIMENTO")
                .nivel(dias < 0 || urgente ? "CRITICO" : "AVISO")
                .titulo(rs.getString("titulo"))
                .descricao("Protocolo " + rs.getString("protocolo") + " — " + prazo + (urgente ? " · Urgente" : ""))
                .modulo("atendimentos")
                .moduloLabel("Atendimento")
                .criadoEm(rs.getTimestamp("criado_em").toLocalDateTime())
                .build());
        }, municipioId.toString());

        // ── 3. Contratos vencendo em até 60 dias ──────────────────
        String sqlContratos = """
            SELECT id::text, numero, objeto, data_fim, status
            FROM contratos
            WHERE municipio_id = ?::uuid
              AND status = 'VIGENTE'
              AND data_fim BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '60 days'
            ORDER BY data_fim ASC
            LIMIT 10
            """;

        jdbc.query(sqlContratos, rs -> {
            java.sql.Date dataFim = rs.getDate("data_fim");
            long dias = java.time.temporal.ChronoUnit.DAYS.between(
                LocalDateTime.now().toLocalDate(),
                dataFim.toLocalDate()
            );
            String nivel = dias <= 15 ? "CRITICO" : "AVISO";
            result.add(NotificacaoResponse.builder()
                .id(rs.getString("id"))
                .tipo("CONTRATO")
                .nivel(nivel)
                .titulo("Contrato " + rs.getString("numero") + " vence em " + dias + " dia(s)")
                .descricao(rs.getString("objeto"))
                .modulo("financas")
                .moduloLabel("Finanças")
                .criadoEm(LocalDateTime.now())
                .build());
        }, municipioId.toString());

        // Ordenar: CRITICO primeiro, depois por data desc
        result.sort(Comparator
            .comparingInt((NotificacaoResponse n) -> "CRITICO".equals(n.getNivel()) ? 0 : "AVISO".equals(n.getNivel()) ? 1 : 2)
            .thenComparing(Comparator.comparing(NotificacaoResponse::getCriadoEm).reversed()));

        return result;
    }

    private String labelFuncionalidade(String slug) {
        return switch (slug) {
            case "alertas-fiscal"            -> "Alertas Fiscais";
            case "alertas-hotspots"          -> "Hotspots de Segurança";
            case "alertas-metas"             -> "Metas Educacionais";
            case "alertas-vencimento"        -> "Vencimentos de Concessões";
            case "defesa-civil"              -> "Defesa Civil";
            case "vigilancia-epidemiologica" -> "Vigilância Epidemiológica";
            case "regulacao-leitos"          -> "Regulação de Leitos";
            case "conformidade-lrf"          -> "Conformidade LRF";
            default -> slug;
        };
    }
}
