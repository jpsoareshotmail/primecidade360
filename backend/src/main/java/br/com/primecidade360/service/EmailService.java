package br.com.primecidade360.service;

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
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String remetente;

    @Value("${app.base-url}")
    private String baseUrl;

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

    @Async
    public void enviarAvisoChat(String email, String nome, String municipio) {
        try {
            enviarHtml(email, "Você tem uma resposta da Prefeitura de " + municipio, emailHtml(
                "Nova mensagem", "Prefeitura de " + HtmlUtils.htmlEscape(municipio, "UTF-8"),
                """
                <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 28px;font-family:Arial,sans-serif">
                  Olá, <strong>%s</strong>! A prefeitura respondeu à sua conversa. Entre na área do cidadão para ler.
                </p>
                """.formatted(HtmlUtils.htmlEscape(nome, "UTF-8")),
                "Ler a mensagem", baseUrl + "/cidadao/chat", "Mensagem automática, não responda este e-mail."));
        } catch (Exception e) {
            log.error("Erro ao avisar sobre o chat: {}", e.getMessage());
        }
    }

    @Async
    public void enviarAvisoImovel(String email, String nome, String municipio, LocalDate prazo) {
        try {
            enviarHtml(email, "Aviso sobre o seu imóvel — Prefeitura de " + municipio, emailHtml(
                "Aviso sobre o seu imóvel", "Prefeitura de " + HtmlUtils.htmlEscape(municipio, "UTF-8"),
                """
                <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 28px;font-family:Arial,sans-serif">
                  Olá, <strong>%s</strong>! A prefeitura encontrou uma diferença na área de um imóvel em seu nome.
                  Entre na área do cidadão para ver as medidas. Você pode contestar até %s.
                </p>
                """.formatted(HtmlUtils.htmlEscape(nome, "UTF-8"), prazo.format(DateTimeFormatter.ofPattern("dd/MM/yyyy"))),
                "Ver o aviso", baseUrl + "/cidadao/imoveis", "Mensagem automática, não responda este e-mail."));
        } catch (Exception e) {
            log.error("Erro ao avisar sobre o imóvel: {}", e.getMessage());
        }
    }

    /** O código dá acesso à conta, então não vai para o log. */
    @Async
    public void enviarCodigoSenha(String email, String nome, String municipio, String codigo, int minutos, boolean contaNova) {
        try {
            String titulo = contaNova ? "Confirme seu cadastro" : "Crie uma nova senha";
            enviarHtml(email, titulo + " - Prefeitura de " + municipio, emailHtml(
                titulo, "Prefeitura de " + HtmlUtils.htmlEscape(municipio, "UTF-8"),
                """
                <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 6px;font-family:Arial,sans-serif">
                  Olá, <strong>%s</strong>!
                </p>
                <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px;font-family:Arial,sans-serif">
                  Digite este código no site da prefeitura para criar a sua senha:
                </p>
                <p style="color:#1e3a5f;background-color:#eff6ff;border:1px solid #bfdbfe;font-size:34px;font-weight:bold;letter-spacing:8px;
                          text-align:center;margin:0;padding:18px;font-family:Arial,sans-serif">%s</p>
                """.formatted(HtmlUtils.htmlEscape(nome, "UTF-8"), codigo),
                null, null,
                "O código vale por <strong>" + minutos + " minutos</strong> e só funciona uma vez. Não passe este código a ninguém: "
                    + "a prefeitura nunca pede por telefone ou mensagem. Se você não fez este pedido, ignore este e-mail."));
            log.info("Código de senha enviado");
        } catch (Exception e) {
            log.error("Erro ao enviar código de senha: {}", e.getMessage());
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
            baseUrl + "/atendimento",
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

                        %s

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
            """.formatted(titulo, subtitulo, corpo, btnHref == null ? "" : botao(btnLabel, btnHref), rodape);
    }

    private static String botao(String btnLabel, String btnHref) {
        return """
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
            """.formatted(btnHref, btnLabel, btnHref, btnHref);
    }
}
