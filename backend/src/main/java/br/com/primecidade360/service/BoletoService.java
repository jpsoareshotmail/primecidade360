package br.com.primecidade360.service;

import br.com.primecidade360.dto.BoletoEmailRequest;
import br.com.primecidade360.dto.BoletoResponse;
import br.com.primecidade360.entity.Empresa;
import br.com.primecidade360.entity.ImpostoEmpresa;
import br.com.primecidade360.entity.ImpostoMunicipe;
import br.com.primecidade360.entity.Municipe;
import br.com.primecidade360.repository.ImpostoEmpresaRepository;
import br.com.primecidade360.repository.ImpostoMunicipeRepository;
import jakarta.mail.internet.MimeMessage;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class BoletoService {

    private final ImpostoMunicipeRepository impostoMunicipeRepository;
    private final ImpostoEmpresaRepository impostoEmpresaRepository;
    private final JavaMailSender mailSender;
    private final AcessoMunicipio acesso;

    @Value("${spring.mail.username}")
    private String remetente;

    private static final Random RANDOM = new Random();

    @Transactional(readOnly = true)
    public BoletoResponse gerarBoleto(UUID impostoId, String origem) {
        if ("PF".equalsIgnoreCase(origem)) {
            ImpostoMunicipe im = impostoMunicipeRepository.findById(impostoId)
                    .orElseThrow(() -> new IllegalArgumentException("Imposto municipe nao encontrado: " + impostoId));
            acesso.exigir(im.getMunicipio());
            Municipe municipe = im.getMunicipe();
            String beneficiario = "Prefeitura Municipal de " + im.getMunicipio().getNome();

            return buildBoleto(
                    impostoId, "PF",
                    municipe.getNome(), municipe.getCpf(), municipe.getEmail(),
                    im.getTipo(), im.getDescricao(),
                    im.getVencimento(), im.getValor(),
                    beneficiario
            );
        } else {
            ImpostoEmpresa ie = impostoEmpresaRepository.findById(impostoId)
                    .orElseThrow(() -> new IllegalArgumentException("Imposto empresa nao encontrado: " + impostoId));
            acesso.exigir(ie.getMunicipio());
            Empresa empresa = ie.getEmpresa();
            String emailPagador = (empresa.getMunicipe() != null && empresa.getMunicipe().getEmail() != null)
                    ? empresa.getMunicipe().getEmail()
                    : "";
            String beneficiario = "Prefeitura Municipal de " + ie.getMunicipio().getNome();

            return buildBoleto(
                    impostoId, "PJ",
                    empresa.getRazaoSocial(), empresa.getCnpj(), emailPagador,
                    ie.getTipo(), ie.getDescricao(),
                    ie.getVencimento(), ie.getValor(),
                    beneficiario
            );
        }
    }

    public Map<String, Object> enviarEmail(BoletoEmailRequest req) {
        BoletoResponse boleto = gerarBoleto(req.getImpostoId(), req.getOrigem());
        String destEmail = req.getEmail() != null && !req.getEmail().isBlank()
                ? req.getEmail()
                : boleto.getEmailPagador();

        enviarEmailAsync(boleto, destEmail, req.getImpostoId(), req.getOrigem());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("sent", true);
        result.put("email", destEmail);
        return result;
    }

    @Async
    public void enviarEmailAsync(BoletoResponse boleto, String destEmail, UUID impostoId, String origem) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setFrom(remetente, "Cidade360 - Boletos");
            helper.setTo(destEmail);
            helper.setSubject("Boleto de " + boleto.getTipo() + " - " + boleto.getPagador());
            helper.setText(buildEmailHtml(boleto), true);
            mailSender.send(msg);
            log.info("Boleto enviado para {} (imposto={} origem={})", destEmail, impostoId, origem);
        } catch (Exception e) {
            log.error("Erro ao enviar boleto para {}: {}", destEmail, e.getMessage(), e);
        }
    }

    // ── private helpers ───────────────────────────────────────

    private BoletoResponse buildBoleto(UUID impostoId, String origem,
                                       String nomePagador, String documento, String email,
                                       String tipo, String descricao,
                                       LocalDate vencimento, BigDecimal valor,
                                       String beneficiario) {
        String nossoNumero = impostoId.toString().replace("-", "").substring(0, 12);

        int checkDigit = (Math.abs(nossoNumero.hashCode()) % 9) + 1;
        String random5 = String.format("%05d", RANDOM.nextInt(100000));
        String random6 = String.format("%06d", RANDOM.nextInt(1000000));
        String random7 = String.format("%07d", RANDOM.nextInt(10000000));
        String valorFormatted = String.format("%014d", valor.multiply(BigDecimal.valueOf(100)).longValue());

        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyyMMdd");
        String dataStr = vencimento.format(fmt);

        String linhaDigitavel = String.format("34191.%s %s.%s %s.%s %d %s%s",
                nossoNumero.substring(0, 5),
                nossoNumero.substring(5),
                random5,
                random6,
                random7,
                checkDigit,
                dataStr,
                valorFormatted);

        String codigoBarras = "3419" + linhaDigitavel.replace(" ", "").replace(".", "");

        return BoletoResponse.builder()
                .nossoNumero(nossoNumero)
                .linhaDigitavel(linhaDigitavel)
                .codigoBarras(codigoBarras)
                .beneficiario(beneficiario)
                .cnpjBeneficiario("00.000.000/0001-00")
                .pagador(nomePagador)
                .cpfCnpjPagador(documento)
                .emailPagador(email)
                .tipo(tipo)
                .descricao(descricao)
                .dataDocumento(LocalDate.now())
                .dataVencimento(vencimento)
                .valor(valor)
                .localPagamento("Pagavel em qualquer banco ate o vencimento")
                .origem(origem)
                .impostoId(impostoId)
                .build();
    }

    private String buildEmailHtml(BoletoResponse b) {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        String vencimentoStr = b.getDataVencimento() != null ? b.getDataVencimento().format(fmt) : "-";
        String emissaoStr = b.getDataDocumento() != null ? b.getDataDocumento().format(fmt) : "-";
        String valorStr = b.getValor() != null
                ? "R$ " + String.format("%,.2f", b.getValor()).replace(",", "X").replace(".", ",").replace("X", ".")
                : "-";

        return "<!DOCTYPE html PUBLIC \"-//W3C//DTD XHTML 1.0 Transitional//EN\""
            + " \"http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd\">"
            + "<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"pt-BR\">"
            + "<head>"
            + "<meta http-equiv=\"Content-Type\" content=\"text/html; charset=UTF-8\"/>"
            + "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"/>"
            + "</head>"
            + "<body style=\"margin:0;padding:0;background-color:#f1f5f9;\">"
            + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#f1f5f9\">"
            + "<tr><td align=\"center\" style=\"padding:32px 16px;\">"
            + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\""
            + " style=\"max-width:600px;background-color:#ffffff;border-radius:12px;overflow:hidden;\">"

            // HEADER
            + "<tr><td bgcolor=\"#1e3a5f\" align=\"center\" style=\"padding:28px 32px;background-color:#1e3a5f;\">"
            + "<p style=\"margin:0 0 8px;font-family:Arial,sans-serif;font-size:22px;font-weight:900;\">"
            + "<span style=\"color:#ffffff;\">Cidade</span><span style=\"color:#93c5fd;\">360</span></p>"
            + "<h2 style=\"color:#ffffff;margin:0;font-size:18px;font-family:Arial,sans-serif;\">Boleto Bancario</h2>"
            + "<p style=\"color:#93c5fd;margin:6px 0 0;font-size:13px;font-family:Arial,sans-serif;\">"
            + escapeHtml(b.getBeneficiario()) + "</p>"
            + "</td></tr>"

            // PAGADOR / BENEFICIARIO
            + "<tr><td style=\"padding:24px 32px 0;\">"
            + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\">"
            + row("Pagador", escapeHtml(b.getPagador()))
            + row("CPF/CNPJ do Pagador", escapeHtml(b.getCpfCnpjPagador()))
            + row("Beneficiario", escapeHtml(b.getBeneficiario()))
            + row("CNPJ do Beneficiario", "00.000.000/0001-00")
            + "</table></td></tr>"

            // DIVIDER
            + "<tr><td style=\"padding:16px 32px;\"><hr style=\"border:none;border-top:2px dashed #e2e8f0;\"/></td></tr>"

            // DADOS DO TITULO
            + "<tr><td style=\"padding:0 32px;\">"
            + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\">"
            + row("Tipo", escapeHtml(b.getTipo()))
            + row("Descricao", escapeHtml(b.getDescricao()))
            + row("Nosso Numero", escapeHtml(b.getNossoNumero()))
            + row("Data de Emissao", emissaoStr)
            + row("Data de Vencimento", "<strong style=\"color:#dc2626;\">" + vencimentoStr + "</strong>")
            + row("Valor", "<strong style=\"color:#166534;font-size:16px;\">" + valorStr + "</strong>")
            + row("Local de Pagamento", escapeHtml(b.getLocalPagamento()))
            + "</table></td></tr>"

            // LINHA DIGITAVEL
            + "<tr><td style=\"padding:20px 32px;\">"
            + "<div style=\"background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:14px 16px;\">"
            + "<p style=\"margin:0 0 4px;font-size:11px;color:#166534;font-family:Arial,sans-serif;font-weight:bold;\">LINHA DIGITAVEL</p>"
            + "<p style=\"margin:0;font-family:'Courier New',monospace;font-size:14px;color:#1e293b;letter-spacing:1px;word-break:break-all;\">"
            + escapeHtml(b.getLinhaDigitavel()) + "</p>"
            + "</div></td></tr>"

            // FOOTER
            + "<tr><td bgcolor=\"#f8fafc\" align=\"center\""
            + " style=\"padding:14px 32px;border-top:1px solid #e2e8f0;background-color:#f8fafc;\">"
            + "<p style=\"margin:0;font-size:11px;color:#94a3b8;font-family:Arial,sans-serif;\">"
            + "&copy; 2026 Primety Inova&ccedil;&otilde;es Tecnol&oacute;gicas &mdash; Cidade360"
            + "</p></td></tr>"

            + "</table>"
            + "</td></tr></table>"
            + "</body></html>";
    }

    private String row(String label, String value) {
        return "<tr>"
            + "<td style=\"padding:6px 0;color:#64748b;font-size:13px;font-family:Arial,sans-serif;width:180px;vertical-align:top;\">"
            + "<strong>" + label + "</strong></td>"
            + "<td style=\"padding:6px 0;color:#1e293b;font-size:13px;font-family:Arial,sans-serif;\">"
            + value + "</td>"
            + "</tr>";
    }

    private String escapeHtml(String s) {
        if (s == null) return "-";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
