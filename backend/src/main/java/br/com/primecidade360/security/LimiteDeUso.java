package br.com.primecidade360.security;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Limita quantas vezes o mesmo endereço usa uma rota aberta em 10 minutos. */
@Component
public class LimiteDeUso {

    private static final long JANELA_MS = 10 * 60 * 1000L;

    private final Map<String, Deque<Long>> usos = new ConcurrentHashMap<>();

    public void exigir(String rota, HttpServletRequest req, int maximo) {
        long agora = System.currentTimeMillis();
        if (usos.size() > 10_000) usos.values().removeIf(q -> { synchronized (q) { return q.isEmpty() || agora - q.peekLast() > JANELA_MS; } });
        Deque<Long> fila = usos.computeIfAbsent(rota + ":" + IpVisitante.de(req), k -> new ArrayDeque<>());
        synchronized (fila) {
            while (!fila.isEmpty() && agora - fila.peekFirst() > JANELA_MS) fila.pollFirst();
            if (fila.size() >= maximo) {
                throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas. Aguarde alguns minutos");
            }
            fila.addLast(agora);
        }
    }
}
