package br.com.primecidade360.service;

import br.com.primecidade360.entity.EmailFila;
import br.com.primecidade360.entity.EmailFila.Status;
import br.com.primecidade360.repository.EmailFilaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;

/** Envia a fila de e-mails, com as mesmas regras de novas tentativas do SmsZap. */
@Component
@RequiredArgsConstructor
@Slf4j
public class EmailFilaAgendador {

    static final int MAX_TENTATIVAS = 6;
    private static final int LOTE = 50;
    private static final Duration LIMITE_DO_ENVIO = Duration.ofMinutes(10);

    private final EmailFilaRepository fila;
    private final EmailService emailService;

    @Scheduled(fixedDelayString = "${app.email.intervalo-ms:10000}", initialDelayString = "${app.email.intervalo-ms:10000}")
    public void processar() {
        int devolvidos = fila.devolverInterrompidos(LocalDateTime.now());
        if (devolvidos > 0) log.warn("{} e-mail(s) com envio interrompido voltaram para a fila", devolvidos);
        for (EmailFila email : fila.prontos(LocalDateTime.now(), PageRequest.of(0, LOTE))) {
            if (fila.reservar(email.getId(), LocalDateTime.now().plus(LIMITE_DO_ENVIO)) == 1) {
                enviar(email, email.getTentativas() + 1);
            }
        }
    }

    private void enviar(EmailFila email, int tentativa) {
        try {
            emailService.enviarHtml(email.getDestinatario(), email.getAssunto(), email.getCorpo());
        } catch (Exception e) {
            boolean desistir = FalhaEnvio.definitiva(e) || tentativa >= MAX_TENTATIVAS;
            fila.registrarResultado(email.getId(), desistir ? Status.FALHOU : Status.PENDENTE, resumir(e),
                    LocalDateTime.now().plus(FalhaEnvio.espera(tentativa)), null);
            // Só o id: o endereço do cidadão não vai para o log
            log.warn("Falha ao enviar o e-mail {} (tentativa {}/{}{}): {}", email.getId(), tentativa, MAX_TENTATIVAS,
                    desistir ? ", sem nova tentativa" : "", e.getClass().getSimpleName());
            return;
        }
        LocalDateTime agora = LocalDateTime.now();
        fila.registrarResultado(email.getId(), Status.ENVIADO, null, agora, agora);
    }

    private static String resumir(Exception e) {
        String erro = String.valueOf(e.getMessage());
        return erro.length() > 500 ? erro.substring(0, 500) : erro;
    }
}
