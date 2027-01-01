package br.com.primecidade360.service;

import br.com.primecidade360.dto.*;
import br.com.primecidade360.entity.*;
import br.com.primecidade360.entity.MedicaoAndamento.Acao;
import br.com.primecidade360.entity.MedicaoImovel.Situacao;
import br.com.primecidade360.repository.*;
import br.com.primecidade360.security.AcessoMunicipio;
import br.com.primecidade360.security.UsuarioAutenticado;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Da área medida na imagem até a correção do cadastro. A imagem só aponta onde olhar: o cadastro muda depois da
 * vistoria e do prazo de defesa do proprietário. O valor do IPTU não é recalculado aqui, pois depende da planta de
 * valores da cidade.
 */
@Service
@RequiredArgsConstructor
public class MedicaoService {

    public record Foto(String formato, byte[] conteudo) {}

    private static final int FOTOS_POR_IMOVEL = 10;
    private static final int LIMITE_NO_MAPA = 2000;
    private static final Set<Situacao> ENCERRADAS = EnumSet.of(Situacao.APLICADA, Situacao.DESCARTADA);
    private static final DateTimeFormatter DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final MedicaoImovelRepository medicoes;
    private final MedicaoFotoRepository fotos;
    private final MedicaoAndamentoRepository andamentos;
    private final ImovelRepository imoveis;
    private final CidadaoRepository cidadaos;
    private final UsuarioRepository usuarios;
    private final CidadaoService cidadao;
    private final EmailService email;
    private final AcessoMunicipio acesso;

    // ── Prefeitura: consulta ────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<MedicaoItemResponse> listar(String grupo, String busca, int pagina) {
        String termo = busca.trim().toLowerCase(Locale.ROOT).replaceAll("[%_\\\\]", "");
        return medicoes.listar(acesso.meuMunicipio(), grupo, termo, PageRequest.of(Math.max(pagina, 0), 20))
                .map(c -> item(c.medicao(), c.grupo()));
    }

    @Transactional(readOnly = true)
    public MedicaoResumoResponse resumo() {
        UUID cidade = acesso.meuMunicipio();
        Map<String, Long> totais = medicoes.totais(cidade).stream()
                .collect(Collectors.toMap(MedicaoImovelRepository.Total::grupo, MedicaoImovelRepository.Total::total));
        List<Double> limites = medicoes.limites(cidade).stream().flatMap(Arrays::stream)
                .filter(Objects::nonNull).map(Double.class::cast).toList();
        return new MedicaoResumoResponse(totais, limites);
    }

    @Transactional(readOnly = true)
    public List<MedicaoMapaResponse> mapa(double sul, double oeste, double norte, double leste) {
        return medicoes.noMapa(acesso.meuMunicipio(), sul, oeste, norte, leste, PageRequest.of(0, LIMITE_NO_MAPA)).stream()
                .map(c -> new MedicaoMapaResponse(c.medicao().getId(), c.medicao().getCodigo(), c.grupo(),
                        c.medicao().getLote(), c.medicao().getConstrucoes())).toList();
    }

    @Transactional(readOnly = true)
    public MedicaoResponse ver(UUID id) {
        return responder(id);
    }

    @Transactional(readOnly = true)
    public Foto foto(UUID id, UUID fotoId) {
        acesso.exigir(medicoes.findById(id).orElseThrow(MedicaoService::naoEncontrada).getMunicipioId());
        return lerFoto(id, fotoId);
    }

    // ── Prefeitura: etapas ──────────────────────────────────────

    @Transactional
    public MedicaoResponse vincular(UUID id, String inscricao) {
        MedicaoImovel m = paraAlterar(id);
        exigir(m, "Não é possível trocar o imóvel nesta etapa", Situacao.PENDENTE, Situacao.VISTORIADA);
        if (m.getNotificadaEm() != null) throw new ConflitoException("O proprietário já foi avisado sobre este imóvel");
        Imovel imovel = imoveis.findByInscricao(inscricao.trim().toUpperCase(Locale.ROOT))
                .filter(i -> m.getMunicipioId().equals(i.getMunicipio().getId()))
                .orElseThrow(() -> new NaoEncontradoException("Inscrição não encontrada. Cadastre o imóvel antes de vincular"));
        if (medicoes.existsByImovelIdAndSituacaoNotIn(imovel.getId(), ENCERRADAS)) {
            throw new ConflitoException("Este imóvel já está vinculado a uma medição em aberto");
        }
        m.setImovel(imovel);
        return registrar(m, Acao.VINCULO, "Inscrição " + imovel.getInscricao());
    }

    @Transactional
    public MedicaoResponse vistoriar(UUID id, VistoriaRequest dados, List<MultipartFile> enviadas) {
        MedicaoImovel m = paraAlterar(id);
        exigir(m, "Não é possível vistoriar nesta etapa", Situacao.PENDENTE, Situacao.VISTORIADA, Situacao.CONTESTADA);
        int jaTem = fotos.idsDaMedicao(id).size();
        if (jaTem + enviadas.size() > FOTOS_POR_IMOVEL) {
            throw new ConflitoException("Cada imóvel pode ter até " + FOTOS_POR_IMOVEL + " fotos; este já tem " + jaTem);
        }
        List<ImagemEnviada> imagens = enviadas.stream().map(ImagemEnviada::ler).toList();
        LocalDateTime agora = LocalDateTime.now();
        fotos.saveAll(imagens.stream().map(i -> MedicaoFoto.builder().medicaoId(id).formato(i.formato())
                .conteudo(i.conteudo()).criadoEm(agora).build()).toList());

        m.setConstruidaApurada(dados.getAreaConstruida());
        m.setTerrenoApurado(dados.getAreaTerreno());
        m.setPavimentos(dados.getPavimentos());
        m.setObservacao(dados.getObservacao().trim());
        m.setVistoriadaEm(agora);
        m.setSituacao(Situacao.VISTORIADA);
        return registrar(m, Acao.VISTORIA, "Área construída: " + metros(dados.getAreaConstruida())
                + (dados.getAreaTerreno() == null ? "" : ". Terreno: " + metros(dados.getAreaTerreno()))
                + ". " + m.getObservacao());
    }

    @Transactional
    public MedicaoResponse notificar(UUID id, int dias) {
        MedicaoImovel m = paraAlterar(id);
        exigir(m, "Faça a vistoria antes de avisar o proprietário", Situacao.VISTORIADA);
        if (m.getImovel() == null) throw new ConflitoException("Vincule a construção a uma inscrição antes de avisar");
        if (m.getImovel().getMunicipe() == null && m.getImovel().getEmpresa() == null) {
            throw new ConflitoException("O imóvel está sem proprietário no cadastro");
        }
        m.setNotificadaEm(LocalDateTime.now());
        m.setPrazo(LocalDate.now().plusDays(dias));
        m.setAceitaEm(null);
        m.setContestacao(null);
        m.setResposta(null);
        m.setSituacao(Situacao.NOTIFICADA);

        Optional<Cidadao> conta = contaDoProprietario(m.getImovel());
        conta.map(Cidadao::getUsuario).ifPresent(u ->
                email.enviarAvisoImovel(u.getEmail(), u.getNome(), u.getMunicipio().getNome(), m.getPrazo()));
        return registrar(m, Acao.NOTIFICACAO, "Prazo até " + m.getPrazo().format(DATA) + ". " + (conta.isPresent()
                ? "Aviso na área do cidadão e por e-mail."
                : "O proprietário não tem conta confirmada no site: entregue o aviso por outro meio."));
    }

    @Transactional
    public MedicaoResponse aplicar(UUID id, String resposta) {
        MedicaoImovel m = paraAlterar(id);
        exigir(m, "O proprietário precisa ser avisado antes de mudar o cadastro", Situacao.NOTIFICADA, Situacao.CONTESTADA);
        if (m.getImovel() == null) throw new ConflitoException("O imóvel não está mais no cadastro");
        if (m.getSituacao() == Situacao.CONTESTADA) {
            m.setResposta(obrigatorio(resposta, "Responda à contestação antes de mudar o cadastro"));
        } else if (!prazoEncerrado(m)) {
            throw new ConflitoException("O proprietário pode contestar até " + m.getPrazo().format(DATA));
        }
        Imovel imovel = m.getImovel();
        m.setConstruidaAnterior(imovel.getAreaConstruida());
        m.setTerrenoAnterior(imovel.getAreaTerrreno());
        imovel.setAreaConstruida(m.getConstruidaApurada());
        if (m.getTerrenoApurado() != null) imovel.setAreaTerrreno(m.getTerrenoApurado());
        m.setSituacao(Situacao.APLICADA);
        m.setEncerradaEm(LocalDateTime.now());
        return registrar(m, Acao.APLICACAO, "Área construída: de " + metros(m.getConstruidaAnterior()) + " para "
                + metros(m.getConstruidaApurada()) + (m.getResposta() == null ? "" : ". Resposta: " + m.getResposta()));
    }

    @Transactional
    public MedicaoResponse descartar(UUID id, String motivo) {
        MedicaoImovel m = paraAlterar(id);
        if (ENCERRADAS.contains(m.getSituacao())) throw new ConflitoException("Esta medição já foi encerrada");
        m.setResposta(obrigatorio(motivo, "Informe o motivo"));
        m.setSituacao(Situacao.DESCARTADA);
        m.setEncerradaEm(LocalDateTime.now());
        return registrar(m, Acao.DESCARTE, m.getResposta());
    }

    // ── Cidadão: só os próprios imóveis ─────────────────────────

    @Transactional(readOnly = true)
    public List<AvisoImovelResponse> meusAvisos() {
        return cidadao.meuRegistro().map(p -> medicoes
                .findByImovelMunicipeIdAndNotificadaEmIsNotNullOrderByNotificadaEmDesc(p.getId()).stream()
                .map(this::aviso).toList()).orElse(List.of());
    }

    @Transactional(readOnly = true)
    public Foto minhaFoto(UUID id, UUID fotoId) {
        meu(medicoes.findById(id));
        return lerFoto(id, fotoId);
    }

    @Transactional
    public void aceitar(UUID id) {
        MedicaoImovel m = podeResponder(id);
        m.setAceitaEm(LocalDateTime.now());
        anotar(m, Acao.ACEITE, null);
    }

    @Transactional
    public void contestar(UUID id, String texto) {
        MedicaoImovel m = podeResponder(id);
        m.setContestacao(obrigatorio(texto, "Explique o que está errado"));
        m.setSituacao(Situacao.CONTESTADA);
        anotar(m, Acao.CONTESTACAO, m.getContestacao());
    }

    // ── Apoio ───────────────────────────────────────────────────

    private MedicaoImovel podeResponder(UUID id) {
        MedicaoImovel m = meu(medicoes.paraAlterar(id));
        if (!aguardaProprietario(m)) throw new ConflitoException("O prazo terminou ou este aviso já foi respondido");
        return m;
    }

    /** Responde "não encontrado" também para o imóvel de outra pessoa, sem revelar que ele existe. */
    private MedicaoImovel meu(Optional<MedicaoImovel> medicao) {
        UUID eu = cidadao.meuRegistro().map(Municipe::getId).orElseThrow(MedicaoService::naoEncontrada);
        return medicao.filter(m -> m.getNotificadaEm() != null && m.getImovel() != null && m.getImovel().getMunicipe() != null
                && eu.equals(m.getImovel().getMunicipe().getId())).orElseThrow(MedicaoService::naoEncontrada);
    }

    private MedicaoImovel paraAlterar(UUID id) {
        MedicaoImovel m = medicoes.paraAlterar(id).orElseThrow(MedicaoService::naoEncontrada);
        acesso.exigir(m.getMunicipioId());
        return m;
    }

    private static void exigir(MedicaoImovel m, String mensagem, Situacao... aceitas) {
        if (!Arrays.asList(aceitas).contains(m.getSituacao())) throw new ConflitoException(mensagem);
    }

    private static boolean aguardaProprietario(MedicaoImovel m) {
        return m.getSituacao() == Situacao.NOTIFICADA && !prazoEncerrado(m);
    }

    private static boolean prazoEncerrado(MedicaoImovel m) {
        return m.getAceitaEm() != null || m.getPrazo().isBefore(LocalDate.now());
    }

    private static String obrigatorio(String texto, String mensagem) {
        if (texto == null || texto.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
        return texto.trim();
    }

    private Optional<Cidadao> contaDoProprietario(Imovel i) {
        if (i.getMunicipe() == null || i.getMunicipe().getCpf() == null) return Optional.empty();
        return cidadaos.findFirstByMunicipioIdAndCpfAndVerificadoEmIsNotNull(i.getMunicipio().getId(), Cpf.numeros(i.getMunicipe().getCpf()))
                .filter(c -> Boolean.TRUE.equals(c.getUsuario().getAtivo()));
    }

    private Foto lerFoto(UUID id, UUID fotoId) {
        return fotos.findByIdAndMedicaoId(fotoId, id).map(f -> new Foto(f.getFormato(), f.getConteudo()))
                .orElseThrow(() -> new NaoEncontradoException("Foto não encontrada"));
    }

    private MedicaoResponse registrar(MedicaoImovel m, Acao acao, String texto) {
        anotar(m, acao, texto);
        medicoes.flush();
        return responder(m.getId());
    }

    private void anotar(MedicaoImovel m, Acao acao, String texto) {
        UUID autor = UsuarioAutenticado.atual().map(UsuarioAutenticado::getId).orElseThrow();
        andamentos.save(MedicaoAndamento.builder().medicaoId(m.getId()).acao(acao).texto(texto)
                .autor(usuarios.getReferenceById(autor)).criadoEm(LocalDateTime.now()).build());
    }

    private MedicaoResponse responder(UUID id) {
        MedicaoImovelRepository.ComGrupo c = medicoes.comGrupo(id).orElseThrow(MedicaoService::naoEncontrada);
        MedicaoImovel m = c.medicao();
        acesso.exigir(m.getMunicipioId());
        return new MedicaoResponse(item(m, c.grupo()), m.getImovel() == null ? null : m.getImovel().getAreaTerrreno(), m.getAreaLote(),
                m.getFonte(), m.getConstruidaApurada(), m.getTerrenoApurado(), m.getPavimentos(), m.getObservacao(), m.getNotificadaEm(),
                m.getPrazo(), m.getAceitaEm(), m.getContestacao(), m.getResposta(), m.getConstruidaAnterior(),
                m.getSituacao() == Situacao.CONTESTADA || m.getSituacao() == Situacao.NOTIFICADA && prazoEncerrado(m),
                fotos.idsDaMedicao(id), andamentos.findByMedicaoIdOrderByCriadoEmAsc(id).stream()
                .map(a -> new MedicaoResponse.Andamento(a.getAcao(), a.getTexto(), a.getAutor() == null ? null : a.getAutor().getNome(), a.getCriadoEm()))
                .toList());
    }

    private static MedicaoItemResponse item(MedicaoImovel m, String grupo) {
        Imovel i = m.getImovel();
        String proprietario = i == null ? null : i.getMunicipe() != null ? i.getMunicipe().getNome()
                : i.getEmpresa() != null ? i.getEmpresa().getRazaoSocial() : null;
        String endereco = i == null ? null : Stream.of(i.getLogradouro(), i.getNumero(), i.getComplemento(), i.getBairro())
                .filter(p -> p != null && !p.isBlank()).collect(Collectors.joining(", "));
        return new MedicaoItemResponse(m.getId(), m.getCodigo(), grupo, m.getSituacao(), i == null ? null : i.getInscricao(), endereco,
                proprietario, i == null ? null : i.getAreaConstruida(), m.getAreaMedida(), m.getLatitude(), m.getLongitude());
    }

    private AvisoImovelResponse aviso(MedicaoImovel m) {
        Imovel i = m.getImovel();
        boolean aplicada = m.getSituacao() == Situacao.APLICADA;
        // Nova vistoria depois da contestação: os números novos só aparecem com o novo aviso
        boolean emRevisao = m.getSituacao() == Situacao.VISTORIADA;
        return new AvisoImovelResponse(m.getId(), i.getInscricao(), m.getSituacao(),
                aplicada ? m.getConstruidaAnterior() : i.getAreaConstruida(), emRevisao ? null : m.getConstruidaApurada(),
                aplicada ? m.getTerrenoAnterior() : i.getAreaTerrreno(), emRevisao ? null : m.getTerrenoApurado(),
                emRevisao ? null : m.getObservacao(), m.getPrazo(), aguardaProprietario(m), m.getAceitaEm(), m.getContestacao(),
                m.getResposta(), emRevisao ? List.of() : fotos.idsDaMedicao(m.getId()));
    }

    private static String metros(BigDecimal area) {
        return area == null ? "não informada" : String.format(Locale.forLanguageTag("pt-BR"), "%,.2f m²", area);
    }

    private static NaoEncontradoException naoEncontrada() {
        return new NaoEncontradoException("Medição não encontrada");
    }
}
