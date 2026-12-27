package br.com.primecidade360.service;

import br.com.primecidade360.entity.Atendimento;
import br.com.primecidade360.entity.AtendimentoAndamento.Acao;
import br.com.primecidade360.entity.EmailFila;
import br.com.primecidade360.repository.EmailFilaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * Coloca na fila os avisos por e-mail do atendimento. O endereço não é verificado, por isso a mensagem
 * não leva o código de acesso, nem o título do pedido, nem o texto da resposta.
 */
@Service
@RequiredArgsConstructor
public class AvisoCidadaoService {

    /** Impede usar o formulário para encher a caixa de entrada de outra pessoa. */
    private static final int CONFIRMACOES_POR_HORA = 3;
    private static final DateTimeFormatter DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final EmailFilaRepository fila;
    private final EmailService emailService;

    private record Texto(String titulo, String mensagem) {}

    /** Roda na transação do andamento: se ele for desfeito, o aviso também é. */
    public void avisar(Atendimento a, Acao acao) {
        // Sem código de acesso são as denúncias antigas, que não pediram aviso
        if (a.getEmail() == null || a.getAnonimo() || a.getChaveHash() == null) return;
        Texto texto = texto(a, acao);
        if (texto == null) return;

        String destinatario = a.getEmail().toLowerCase(Locale.ROOT);
        if (acao == Acao.ABERTURA && fila.countByDestinatarioAndAcaoAndCriadoEmAfter(
                destinatario, acao, LocalDateTime.now().minusHours(1)) >= CONFIRMACOES_POR_HORA) {
            return;
        }
        fila.save(EmailFila.builder()
                .atendimento(a).acao(acao).destinatario(destinatario)
                .assunto(texto.titulo() + " — " + a.getProtocolo())
                .corpo(emailService.corpoAvisoAtendimento(texto.titulo(), a.getMunicipio().getNome(),
                        a.getProtocolo(), texto.mensagem()))
                .build());
    }

    /** Nulo quando a ação é interna ou do próprio cidadão. */
    private static Texto texto(Atendimento a, Acao acao) {
        String prazo = a.getPrazo().format(DATA);
        return switch (acao) {
            case ABERTURA -> new Texto("Pedido registrado",
                    "Recebemos o seu pedido. A resposta está prevista até " + prazo + ".");
            case RESPONDER -> new Texto("Nova resposta ao seu pedido", "A prefeitura respondeu ao seu pedido.");
            case PEDIR_INFORMACAO -> new Texto("A prefeitura precisa de uma informação",
                    "Para continuar o atendimento, a prefeitura precisa de uma informação sua.");
            case PRORROGAR -> new Texto("Prazo prorrogado", "O prazo de resposta do seu pedido passou para " + prazo + ".");
            case CONCLUIR -> new Texto("Pedido concluído", "A prefeitura concluiu o seu pedido e registrou a resposta final.");
            case ARQUIVAR -> new Texto("Pedido arquivado", "A prefeitura arquivou o seu pedido e registrou o motivo.");
            case REABRIR -> new Texto("Pedido reaberto", "O seu pedido foi reaberto e voltou a ser atendido.");
            case ENCAMINHAR, NOTA_INTERNA, PRIORIZAR, MENSAGEM_CIDADAO -> null;
        };
    }
}
