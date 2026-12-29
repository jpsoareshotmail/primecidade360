package br.com.primecidade360.security;

import jakarta.servlet.http.HttpServletRequest;

import java.net.InetAddress;
import java.net.UnknownHostException;

public final class IpVisitante {

    private IpVisitante() {}

    /**
     * Atrás do servidor web, usa o último endereço do X-Forwarded-For, que é o que ele acrescenta: os anteriores
     * podem ser inventados pelo visitante. O cabeçalho só vale quando a conexão vem da rede interna.
     */
    public static String de(HttpServletRequest req) {
        String direto = req.getRemoteAddr();
        String repassado = req.getHeader("X-Forwarded-For");
        if (repassado == null || repassado.isBlank() || !interno(direto)) return direto;
        String ultimo = repassado.substring(repassado.lastIndexOf(',') + 1).trim();
        return ultimo.length() > 45 ? direto : ultimo;
    }

    private static boolean interno(String ip) {
        try {
            InetAddress a = InetAddress.getByName(ip);
            return a.isLoopbackAddress() || a.isSiteLocalAddress();
        } catch (UnknownHostException e) {
            return false;
        }
    }
}
