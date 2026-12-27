package br.com.primecidade360.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.AddressException;
import org.eclipse.angus.mail.smtp.SMTPAddressFailedException;
import org.eclipse.angus.mail.smtp.SMTPSendFailedException;
import org.springframework.mail.MailParseException;
import org.springframework.mail.MailPreparationException;
import org.springframework.mail.MailSendException;

import java.time.Duration;
import java.util.*;

/**
 * Definitiva: o servidor recusou com código 5xx ou o endereço é inválido, e repetir não adianta.
 * O resto (4xx, conexão caída, falha de login) é temporário e volta para a fila com espera crescente.
 */
final class FalhaEnvio {

    /** Com 6 tentativas, cobre cerca de 8 horas de instabilidade. */
    private static final Duration[] ESPERAS = {
            Duration.ofMinutes(1), Duration.ofMinutes(5), Duration.ofMinutes(30), Duration.ofHours(2), Duration.ofHours(6)
    };

    private FalhaEnvio() {}

    static boolean definitiva(Throwable erro) {
        Deque<Throwable> pendentes = new ArrayDeque<>(List.of(erro));
        Set<Throwable> vistos = Collections.newSetFromMap(new IdentityHashMap<>());
        while (!pendentes.isEmpty()) {
            Throwable t = pendentes.poll();
            if (!vistos.add(t)) continue;
            if (t instanceof AddressException || t instanceof MailParseException || t instanceof MailPreparationException) return true;
            if (t instanceof SMTPAddressFailedException a && recusa(a.getReturnCode())) return true;
            if (t instanceof SMTPSendFailedException s && recusa(s.getReturnCode())) return true;
            if (t instanceof MailSendException m) pendentes.addAll(m.getFailedMessages().values());
            if (t instanceof MessagingException m && m.getNextException() != null) pendentes.add(m.getNextException());
            if (t.getCause() != null) pendentes.add(t.getCause());
        }
        return false;
    }

    static Duration espera(int tentativas) {
        return ESPERAS[Math.min(Math.max(tentativas, 1), ESPERAS.length) - 1];
    }

    private static boolean recusa(int codigo) {
        return codigo >= 500 && codigo < 600;
    }
}
