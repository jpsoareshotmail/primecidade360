package br.com.primecidade360.service;

import br.com.primecidade360.config.CidadeInstalada;
import br.com.primecidade360.dto.*;
import br.com.primecidade360.entity.Obra;
import br.com.primecidade360.entity.PortalItem;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.text.Normalizer;
import java.time.Duration;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Assistente do site. Quem responde é o IA Cidadão; aqui a pergunta ganha os dados que esta prefeitura já
 * publica no site (telefones, serviços, agenda, obras). Nunca envia dados da conta de quem pergunta.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AssistenteService {

    private static final int MAX_PERGUNTA = 2000;    // limites do IA Cidadão
    private static final int MAX_CONTEXTO = 19000;
    private static final int MENSAGENS_ANTERIORES = 8;
    private static final int MAX_TELEFONES = 30;
    private static final DateTimeFormatter DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final Set<String> COMUNS = Set.of("para", "como", "qual", "quais", "onde", "quando", "quero", "preciso",
            "telefone", "endereco", "numero", "horario", "fica", "tem", "uma", "que", "dos", "das", "com", "por", "meu", "minha", "rua");
    /** Palavras do dia a dia e como aparecem no cadastro. */
    private static final Map<String, List<String>> SINONIMOS = Map.of(
            "posto", List.of("ubs", "saude"), "medico", List.of("ubs", "saude"), "vacina", List.of("ubs", "saude"),
            "creche", List.of("educacao", "infantil"), "matricula", List.of("educacao", "escola"),
            "iptu", List.of("fazenda", "tributo"), "bolsa", List.of("cras", "social"), "cadunico", List.of("cras", "social"),
            "lixo", List.of("limpeza", "ambiente"), "buraco", List.of("obras", "paviment"));

    private final PortalService portal;
    private final PortalItemService itens;
    private final ObraService obras;
    private final CidadeInstalada cidade;
    private final ObjectMapper json;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    @Value("${app.assistente.url}")
    private String url;

    /** Abre a resposta do IA Cidadão, que chega aos poucos (SSE). Quem chama fecha. */
    public InputStream perguntar(List<AssistenteRequest.Mensagem> mensagens) {
        if (url.isBlank()) throw indisponivel();
        try {
            HttpRequest pedido = HttpRequest.newBuilder(URI.create(url + "/api/chat")).timeout(Duration.ofSeconds(60))
                    .header("Content-Type", "application/json").header("Accept", "text/event-stream")
                    .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of("messages", montar(mensagens))))).build();
            HttpResponse<InputStream> resposta = http.send(pedido, HttpResponse.BodyHandlers.ofInputStream());
            if (resposta.statusCode() == 200) return resposta.body();
            resposta.body().close();
            log.warn("IA Cidadão respondeu {}", resposta.statusCode());
            throw indisponivel();
        } catch (IOException e) {
            log.warn("IA Cidadão fora do ar: {}", e.toString());
            throw indisponivel();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw indisponivel();
        }
    }

    /** Dados da cidade, depois o fim da conversa e a pergunta, sempre alternando quem fala. */
    List<Map<String, String>> montar(List<AssistenteRequest.Mensagem> mensagens) {
        AssistenteRequest.Mensagem ultima = mensagens.get(mensagens.size() - 1);
        for (int i = 0; i < mensagens.size(); i++) {
            // Começa e termina com quem pergunta
            if (mensagens.get(i).minha() != (i % 2 == 0)) throw invalida("Conversa inválida. Comece outra");
        }
        if (!ultima.minha()) throw invalida("Escreva a sua pergunta");
        if (ultima.texto().length() > MAX_PERGUNTA) throw invalida("Escreva a pergunta em até 2.000 caracteres");

        int inicio = Math.max(0, mensagens.size() - 1 - MENSAGENS_ANTERIORES); // tamanho par: continua começando por quem pergunta
        List<AssistenteRequest.Mensagem> recentes = mensagens.subList(inicio, mensagens.size());
        String perguntas = recentes.stream().filter(AssistenteRequest.Mensagem::minha).skip(Math.max(0, recentes.size() / 2 - 1))
                .map(AssistenteRequest.Mensagem::texto).collect(Collectors.joining(" "));

        List<Map<String, String>> lista = new ArrayList<>();
        lista.add(fala(true, contexto(perguntas)));
        lista.add(fala(false, "Entendi. Vou responder com esses dados."));
        recentes.forEach(m -> lista.add(fala(m.minha(), semDocumentos(m.texto()))));
        return lista;
    }

    String contexto(String pergunta) {
        PortalResponse c = portal.publico();
        List<String> termos = termos(pergunta);
        Map<PortalItem.Tipo, List<PortalItemResponse>> porTipo = itens.publicos().stream()
                .collect(Collectors.groupingBy(PortalItemResponse::tipo));
        String local = c.nome() + " - " + c.estado();

        StringBuilder t = new StringBuilder("""
                Você está atendendo no site da Prefeitura de %s. Moro ou preciso de serviços nessa cidade: não pergunte \
                a cidade. Responda sobre os serviços de %s usando os dados abaixo, publicados pela prefeitura. \
                Se o dado não estiver aqui, diga que não encontrou e indique a seção "Telefones" do site ou o \
                atendimento geral. Não invente telefone, endereço, prazo nem link. Hoje é %s.

                COMO FAZER PELO SITE
                - Pedir um serviço: [Fazer um pedido](/atendimento?tipo=PROTOCOLO). Prazo de resposta: 30 dias. Assuntos \
                da lista: Certidão, Alvará, Iluminação pública, Pavimentação (buracos), Limpeza e poda, Água e esgoto, \
                Tributos e taxas, Cadastro imobiliário, Trânsito, Outros.
                - Denúncia, reclamação, sugestão ou elogio, inclusive anônimos: [Ouvidoria](/atendimento?tipo=OUVIDORIA). Prazo: 30 dias.
                - Pedir documento ou dado público: [Acesso à informação](/atendimento?tipo=ESIC). Prazo: 20 dias.
                - Acompanhar com o protocolo e o código de acesso: [Acompanhar pedido](/atendimento?aba=acompanhar).
                - Ver IPTU, imóveis e todos os pedidos em um só lugar: [Área do cidadão](/cidadao), com cadastro. \
                Impostos e imóveis aparecem depois que a prefeitura confirma a identidade. O site não recebe pagamento: \
                a guia é pedida em "Fazer um pedido", assunto "Tributos e taxas".
                - Conversar com um servidor da prefeitura: [Falar com a prefeitura](/cidadao/chat), com cadastro.
                - Contratos, despesas e receitas: [Transparência](/transparencia). Obras: [Obras](/obras).
                Ao citar uma dessas páginas, use o link exatamente como está acima.
                """.formatted(local, local, LocalDate.now().format(DATA)));

        secao(t, "PREFEITURA", Stream.of(c.endereco(), c.telefone(), c.email(), c.horario()).filter(Objects::nonNull), v -> v);
        secao(t, "SERVIÇOS EM OUTROS SITES", porTipo.getOrDefault(PortalItem.Tipo.SERVICO, List.of()).stream().limit(40),
                i -> juntar(i.titulo(), i.descricao(), i.link()));
        secao(t, "PERGUNTAS FREQUENTES", porTipo.getOrDefault(PortalItem.Tipo.PERGUNTA, List.of()).stream().limit(20),
                i -> juntar(i.titulo(), i.descricao()));
        secao(t, "VAGAS DE EMPREGO", porTipo.getOrDefault(PortalItem.Tipo.VAGA, List.of()).stream().limit(10),
                i -> juntar(i.titulo(), i.grupo(), i.descricao(), i.local(), i.link()));
        secao(t, "TELEFONES", telefones(porTipo.getOrDefault(PortalItem.Tipo.TELEFONE, List.of()), termos),
                i -> juntar(i.titulo(), i.telefone(), i.local(), i.horario()));
        secao(t, "AGENDA", porTipo.getOrDefault(PortalItem.Tipo.EVENTO, List.of()).stream().limit(8),
                i -> juntar(i.data().format(DATA), i.titulo(), i.horario(), i.local(), i.descricao()));
        secao(t, "PUBLICAÇÕES OFICIAIS", porTipo.getOrDefault(PortalItem.Tipo.PUBLICACAO, List.of()).stream().limit(8),
                i -> juntar(i.data().format(DATA), i.grupo(), i.titulo(), i.link()));
        secao(t, "OBRAS EM ANDAMENTO", obras.findByMunicipioAndStatus(cidade.getId(), Obra.StatusObra.EM_EXECUCAO).stream().limit(10),
                o -> juntar(o.getTitulo(), o.getBairroNome(), o.getPercentualExecucao() + "% concluída"));
        return t.length() > MAX_CONTEXTO ? t.substring(0, MAX_CONTEXTO) : t.toString();
    }

    /** Os que combinam com a pergunta, e sempre os de emergência e o atendimento geral. */
    private static Stream<PortalItemResponse> telefones(List<PortalItemResponse> todos, List<String> termos) {
        Function<PortalItemResponse, Long> pontos = i -> {
            String titulo = semAcento(i.titulo());
            String resto = semAcento(juntar(i.grupo(), i.descricao(), i.local()));
            return termos.stream().mapToLong(p -> titulo.contains(p) ? 2 : resto.contains(p) ? 1 : 0).sum();
        };
        Stream<PortalItemResponse> achados = todos.stream().filter(i -> pontos.apply(i) > 0)
                .sorted(Comparator.comparing(pontos).reversed()).limit(MAX_TELEFONES);
        Stream<PortalItemResponse> fixos = todos.stream()
                .filter(i -> "Emergência".equalsIgnoreCase(i.grupo()) || semAcento(i.titulo()).contains("atendimento geral"));
        return Stream.concat(achados, fixos).distinct();
    }

    private static List<String> termos(String pergunta) {
        return Arrays.stream(semAcento(pergunta).split("[^a-z0-9]+")).filter(p -> p.length() > 2 && !COMUNS.contains(p))
                .map(p -> p.length() > 4 && p.endsWith("s") ? p.substring(0, p.length() - 1) : p)
                .flatMap(p -> Stream.concat(Stream.of(p), SINONIMOS.getOrDefault(p, List.of()).stream())).distinct().toList();
    }

    private static <T> void secao(StringBuilder t, String titulo, Stream<T> linhas, Function<T, String> texto) {
        String corpo = linhas.map(texto).map(l -> "- " + l.replaceAll("\\s+", " ") + "\n").collect(Collectors.joining());
        if (!corpo.isEmpty()) t.append('\n').append(titulo).append('\n').append(corpo);
    }

    private static String juntar(String... partes) {
        return Arrays.stream(partes).filter(p -> p != null && !p.isBlank()).collect(Collectors.joining(" | "));
    }

    private static String semAcento(String texto) {
        return Normalizer.normalize(texto, Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT);
    }

    /** CPF e CNPJ digitados na conversa não saem daqui. */
    static String semDocumentos(String texto) {
        return texto.replaceAll("(?<!\\d)\\d{3}[. ]?\\d{3}[. ]?\\d{3}[- ]?\\d{2}(?!\\d)", "[CPF removido]")
                .replaceAll("(?<!\\d)\\d{2}[. ]?\\d{3}[. ]?\\d{3}[/ ]?\\d{4}[- ]?\\d{2}(?!\\d)", "[CNPJ removido]");
    }

    private static Map<String, String> fala(boolean minha, String texto) {
        return Map.of("role", minha ? "user" : "assistant", "content", texto);
    }

    private static ResponseStatusException invalida(String mensagem) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
    }

    private static ResponseStatusException indisponivel() {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "O assistente não está disponível agora. Tente em alguns minutos ou use os telefones do site");
    }
}
