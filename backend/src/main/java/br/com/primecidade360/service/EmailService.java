package br.com.primecidade360.service;

import br.com.primecidade360.dto.ContatoRequest;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import java.io.UnsupportedEncodingException;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String remetente;

    @Value("${app.base-url}")
    private String baseUrl;

    private static final String DESTINATARIO = "contato@primety.com.br";

    public void enviarContatoInterno(ContatoRequest req) throws Exception {
        MimeMessage msg = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");

        helper.setFrom(remetente, "Cidade360 - Formulario de Contato");
        helper.setTo(DESTINATARIO);
        helper.setReplyTo(req.getEmail(), req.getNome());
        helper.setSubject("[Cidade360] " + req.getAssunto());
        helper.setText(corpoInterno(req), true);

        mailSender.send(msg);
        log.info("E-mail de contato enviado: assunto='{}' de={}", req.getAssunto(), req.getEmail());
    }

    @Async
    public void enviarConfirmacaoRemetente(ContatoRequest req) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, false, "UTF-8");

            helper.setFrom(remetente, "Cidade360");
            helper.setTo(req.getEmail());
            helper.setSubject("Recebemos sua mensagem — Cidade360");
            helper.setText(corpoConfirmacao(req), true);

            mailSender.send(msg);
            log.info("Confirmação de contato enviada para: {}", req.getEmail());
        } catch (Exception e) {
            log.error("Erro ao enviar confirmação para {}: {}", req.getEmail(), e.getMessage(), e);
        }
    }

    @Async
    public void enviarAtivacaoConta(String email, String nome, String municipio, String estado, String linkAtivacao) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, false, "UTF-8");

            helper.setFrom(remetente, "Cidade360");
            helper.setTo(email);
            helper.setSubject("Ative sua conta — Cidade360");
            helper.setText(corpoAtivacao(nome, municipio, estado, linkAtivacao), true);

            mailSender.send(msg);
            log.info("E-mail de ativação enviado para: {}", email);
            log.info(">>> LINK DE ATIVAÇÃO (dev): {}", linkAtivacao);
        } catch (Exception e) {
            log.error("Erro ao enviar e-mail de ativação para {}: {}", email, e.getMessage(), e);
            log.info(">>> LINK DE ATIVAÇÃO (dev — email falhou): {}", linkAtivacao);
        }
    }

    @Async
    public void enviarConviteEquipe(String email, String nome, String municipio, String estado, String linkAtivacao) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, false, "UTF-8");
            helper.setFrom(remetente, "Cidade360");
            helper.setTo(email);
            helper.setSubject("Você foi convidado para o Cidade360 — " + municipio + "/" + estado);
            helper.setText(corpoConviteEquipe(nome, municipio, estado, linkAtivacao), true);
            mailSender.send(msg);
            log.info("Convite de equipe enviado para: {}", email);
            log.info(">>> LINK DE ATIVAÇÃO DE MEMBRO (dev): {}", linkAtivacao);
        } catch (Exception e) {
            log.error("Erro ao enviar convite para {}: {}", email, e.getMessage(), e);
            log.info(">>> LINK DE ATIVAÇÃO DE MEMBRO (dev — email falhou): {}", linkAtivacao);
        }
    }

    /** Envio direto, usado pela fila: a falha chega a quem chamou, que decide se tenta de novo. */
    void enviarHtml(String destinatario, String assunto, String html) throws MessagingException, UnsupportedEncodingException {
        MimeMessage msg = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(msg, false, "UTF-8");
        helper.setFrom(remetente, "Cidade360");
        helper.setTo(new InternetAddress(destinatario, true));
        helper.setSubject(assunto);
        helper.setText(html, true);
        mailSender.send(msg);
    }

    // ── Templates HTML ─────────────────────────────────────────

    private String corpoInterno(ContatoRequest req) {
        String telefone  = req.getTelefone()  != null ? req.getTelefone()  : "—";
        String municipio = req.getMunicipio() != null ? req.getMunicipio() : "—";
        return "<html lang='pt-BR'><head><meta charset='UTF-8'></head>"
            + "<body style='font-family:Arial,sans-serif;background:#f1f5f9;padding:24px;margin:0'>"
            + "<div style='max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden'>"
            + "<div style='background:#1e3a5f;padding:28px 32px'>"
            + "<h2 style='color:#fff;margin:0;font-size:20px'>Nova mensagem de contato</h2>"
            + "<p style='color:#93c5fd;margin:6px 0 0;font-size:14px'>Cidade360 - Formulario do site</p>"
            + "</div>"
            + "<div style='padding:28px 32px'>"
            + "<table style='width:100%;border-collapse:collapse;font-size:14px'>"
            + "<tr><td style='padding:8px 0;color:#64748b;width:140px'><strong>Nome</strong></td>"
            +     "<td style='padding:8px 0;color:#1e293b'>" + req.getNome() + "</td></tr>"
            + "<tr><td style='padding:8px 0;color:#64748b'><strong>E-mail</strong></td>"
            +     "<td style='padding:8px 0'><a href='mailto:" + req.getEmail() + "' style='color:#1d4ed8'>" + req.getEmail() + "</a></td></tr>"
            + "<tr><td style='padding:8px 0;color:#64748b'><strong>Telefone</strong></td>"
            +     "<td style='padding:8px 0;color:#1e293b'>" + telefone + "</td></tr>"
            + "<tr><td style='padding:8px 0;color:#64748b'><strong>Municipio</strong></td>"
            +     "<td style='padding:8px 0;color:#1e293b'>" + municipio + "</td></tr>"
            + "<tr><td style='padding:8px 0;color:#64748b'><strong>Assunto</strong></td>"
            +     "<td style='padding:8px 0'><span style='background:#dbeafe;color:#1d4ed8;padding:3px 10px;border-radius:20px;font-size:13px'>" + req.getAssunto() + "</span></td></tr>"
            + "</table>"
            + "<div style='margin-top:20px;padding:16px;background:#f8fafc;border-left:4px solid #1d4ed8;border-radius:4px'>"
            + "<p style='margin:0;color:#374151;font-size:14px;line-height:1.6;white-space:pre-wrap'>" + req.getMensagem() + "</p>"
            + "</div></div>"
            + "<div style='padding:16px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;text-align:center'>"
            + "2026 Primety Inovacoes Tecnologicas - Cidade360"
            + "</div></div></body></html>";
    }

    private String corpoConfirmacao(ContatoRequest req) {
        return "<html lang='pt-BR'><head><meta charset='UTF-8'></head>"
            + "<body style='font-family:Arial,sans-serif;background:#f1f5f9;padding:24px;margin:0'>"
            + "<div style='max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden'>"
            + "<div style='background:#1e3a5f;padding:28px 32px;text-align:center'>"
            + "<h2 style='color:#fff;margin:0;font-size:22px'>Mensagem recebida!</h2>"
            + "<p style='color:#93c5fd;margin:8px 0 0;font-size:14px'>Obrigado pelo contato com o Cidade360</p>"
            + "</div>"
            + "<div style='padding:32px;text-align:center'>"
            + "<p style='color:#374151;font-size:15px;line-height:1.6;margin:0 0 16px'>"
            + "Ola, <strong>" + req.getNome() + "</strong>!<br>"
            + "Recebemos sua mensagem sobre <strong>\"" + req.getAssunto() + "\"</strong> e retornaremos em ate <strong>1 dia util</strong>."
            + "</p>"
            + "<div style='background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:16px;margin:20px 0;font-size:13px;color:#1e40af'>"
            + "Para atendimento imediato, chame no WhatsApp:<br>"
            + "<a href='https://wa.me/5511973136296' style='color:#1d4ed8;font-weight:bold;font-size:15px'>+55 11 97313-6296</a>"
            + "</div>"
            + "<a href='https://cidade360.primety.com.br' style='display:inline-block;background:#1d4ed8;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:14px'>"
            + "Acessar o Cidade360</a>"
            + "</div>"
            + "<div style='padding:16px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;text-align:center'>"
            + "2026 Primety Inovacoes Tecnologicas - "
            + "<a href='mailto:contato@primety.com.br' style='color:#94a3b8'>contato@primety.com.br</a>"
            + "</div></div></body></html>";
    }

    private String corpoAtivacao(String nome, String municipio, String estado, String linkAtivacao) {
        return emailHtml(
            "Bem-vindo ao Cidade360!",
            "Prefeitura de " + municipio + " / " + estado,
            """
            <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 6px;font-family:Arial,sans-serif">
              Olá, <strong>%s</strong>!
            </p>
            <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 28px;font-family:Arial,sans-serif">
              Recebemos o cadastro da prefeitura de <strong>%s / %s</strong> no Cidade360.
              Clique no botão abaixo para ativar sua conta e começar a usar a plataforma.
            </p>
            """.formatted(nome, municipio, estado),
            "Ativar minha conta",
            linkAtivacao,
            "Este link expira em <strong>24 horas</strong>. Se não foi você quem fez este cadastro, ignore este e-mail."
        );
    }

    private String corpoConviteEquipe(String nome, String municipio, String estado, String linkAtivacao) {
        return emailHtml(
            "Você foi convidado!",
            "Prefeitura de " + municipio + " / " + estado + " · Cidade360",
            """
            <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 6px;font-family:Arial,sans-serif">
              Olá, <strong>%s</strong>!
            </p>
            <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 28px;font-family:Arial,sans-serif">
              Você foi adicionado como membro da equipe da prefeitura de <strong>%s / %s</strong> no Cidade360.
              Clique no botão abaixo para criar sua senha e ativar seu acesso à plataforma.
            </p>
            """.formatted(nome, municipio, estado),
            "Criar minha senha",
            linkAtivacao,
            "Este link expira em <strong>72 horas</strong>. Se você não esperava este convite, ignore este e-mail."
        );
    }

    String corpoAvisoAtendimento(String titulo, String municipio, String protocolo, String mensagem) {
        return emailHtml(
            HtmlUtils.htmlEscape(titulo, "UTF-8"),
            "Prefeitura de " + HtmlUtils.htmlEscape(municipio, "UTF-8"),
            """
            <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 6px;font-family:Arial,sans-serif">
              Protocolo <strong>%s</strong>
            </p>
            <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 28px;font-family:Arial,sans-serif">
              %s Para ver os detalhes, abra "Acompanhar" e informe o protocolo e o código de acesso
              mostrado quando o pedido foi feito.
            </p>
            """.formatted(HtmlUtils.htmlEscape(protocolo, "UTF-8"), HtmlUtils.htmlEscape(mensagem, "UTF-8")),
            "Acompanhar pedido",
            baseUrl + "/app/atendimento",
            "Mensagem automática, não responda. Nunca pedimos o código de acesso por e-mail ou telefone. "
                + "Se você não fez este pedido, ignore este e-mail."
        );
    }

    /**
     * Shared table-based email skeleton compatible with Outlook, Gmail and Hotmail.
     * Uses no flexbox, no box-shadow, no CSS gradients on interactive elements.
     */
    private String emailHtml(String titulo, String subtitulo, String corpo,
                             String btnLabel, String btnHref, String rodape) {
        return """
            <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN"
              "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
            <html xmlns="http://www.w3.org/1999/xhtml" lang="pt-BR">
            <head>
              <meta http-equiv="Content-Type" content="text/html; charset=UTF-8"/>
              <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            </head>
            <body style="margin:0;padding:0;background-color:#f1f5f9;">
            <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0"
                   bgcolor="#f1f5f9" style="background-color:#f1f5f9;">
              <tr>
                <td align="center" style="padding:32px 16px;">
                  <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0"
                         style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;">

                    <!-- HEADER -->
                    <tr>
                      <td bgcolor="#1e3a5f" align="center"
                          style="padding:36px 32px 28px;background-color:#1e3a5f;">
                        <!-- Logo text -->
                        <p style="margin:0 0 18px;font-family:Arial,sans-serif;font-size:22px;font-weight:900;letter-spacing:-0.5px;">
                          <span style="color:#ffffff;">Cidade</span><span style="color:#93c5fd;">360</span>
                        </p>
                        <h1 style="color:#ffffff;margin:0 0 8px;font-size:24px;font-weight:bold;
                                   font-family:Arial,sans-serif;line-height:1.3;">%s</h1>
                        <p style="color:#93c5fd;margin:0;font-size:13px;font-family:Arial,sans-serif;">%s</p>
                      </td>
                    </tr>

                    <!-- BODY -->
                    <tr>
                      <td style="padding:36px 32px 28px;">
                        %s

                        <!-- CTA Button -->
                        <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td align="center" style="padding-bottom:28px;">
                              <a href="%s" target="_blank"
                                 style="display:inline-block;background-color:#1d4ed8;color:#ffffff;
                                        padding:16px 44px;border-radius:10px;text-decoration:none;
                                        font-weight:bold;font-size:15px;font-family:Arial,sans-serif;
                                        line-height:1;mso-padding-alt:16px 44px;">
                                %s
                              </a>
                            </td>
                          </tr>
                        </table>

                        <!-- Fallback link -->
                        <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0"
                               style="border:1px solid #bfdbfe;border-radius:8px;background-color:#eff6ff;">
                          <tr>
                            <td style="padding:14px 16px;">
                              <p style="margin:0 0 6px;font-size:12px;color:#1e40af;
                                        font-family:Arial,sans-serif;font-weight:bold;">
                                Ou copie e cole o link abaixo no navegador:
                              </p>
                              <a href="%s"
                                 style="color:#1d4ed8;font-size:12px;word-break:break-all;
                                        font-family:Arial,sans-serif;text-decoration:none;">%s</a>
                            </td>
                          </tr>
                        </table>

                        <p style="color:#94a3b8;font-size:12px;margin:20px 0 0;font-family:Arial,sans-serif;">
                          %s
                        </p>
                      </td>
                    </tr>

                    <!-- FOOTER -->
                    <tr>
                      <td bgcolor="#f8fafc" align="center"
                          style="padding:16px 32px;border-top:1px solid #e2e8f0;background-color:#f8fafc;">
                        <p style="margin:0;font-size:12px;color:#94a3b8;font-family:Arial,sans-serif;">
                          &copy; 2026 Primety Inova&ccedil;&otilde;es Tecnol&oacute;gicas &mdash;
                          <a href="mailto:contato@primety.com.br"
                             style="color:#94a3b8;text-decoration:none;">contato@primety.com.br</a>
                        </p>
                      </td>
                    </tr>

                  </table>
                </td>
              </tr>
            </table>
            </body>
            </html>
            """.formatted(titulo, subtitulo, corpo, btnHref, btnLabel, btnHref, btnHref, rodape);
    }
}
