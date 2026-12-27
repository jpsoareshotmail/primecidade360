package br.com.primecidade360.service;

import br.com.primecidade360.dto.MunicipeImportResultDto;
import br.com.primecidade360.dto.MunicipeRequest;
import br.com.primecidade360.dto.MunicipeResponse;
import br.com.primecidade360.entity.Municipe;
import br.com.primecidade360.entity.Municipio;
import br.com.primecidade360.repository.MunicipeRepository;
import br.com.primecidade360.repository.MunicipioRepository;
import br.com.primecidade360.security.AcessoMunicipio;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class MunicipeService {

    private final MunicipeRepository municipicipeRepository;
    private final MunicipioRepository municipioRepository;
    private final AcessoMunicipio acesso;

    // ── CSV header order ─────────────────────────────────────────
    public static final String CSV_TEMPLATE_HEADER =
            "nome;cpf;dataNascimento;sexo;estadoCivil;naturalidade;nacionalidade;" +
            "telefone;celular;email;" +
            "cep;logradouro;numero;complemento;bairro;cidade;uf;" +
            "rg;rgOrgaoEmissor;rgDataEmissao;tituloEleitor;zonaEleitoral;secaoEleitoral;pisPasep;" +
            "nis;cns;deficiencia;escolaridade;rendaFamiliar;situacaoOcupacional;observacoes";

    // ── CRUD ──────────────────────────────────────────────────────

    public Page<MunicipeResponse> listar(UUID municipioId, String search, int page, int size) {
        acesso.exigir(municipioId);
        return municipicipeRepository
                .search(municipioId, search == null ? "" : search, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    public MunicipeResponse buscar(UUID id) {
        Municipe m = municipicipeRepository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Munícipe não encontrado"));
        acesso.exigir(m.getMunicipio());
        return toResponse(m);
    }

    @Transactional
    public MunicipeResponse criar(MunicipeRequest req) {
        acesso.exigir(req.getMunicipioId());
        Municipio municipio = municipioRepository.findById(req.getMunicipioId())
                .orElseThrow(() -> new NaoEncontradoException("Município não encontrado"));

        if (req.getCpf() != null && !req.getCpf().isBlank()) {
            String cpf = normalizarCpf(req.getCpf());
            municipicipeRepository.findByMunicipioIdAndCpf(req.getMunicipioId(), cpf)
                    .ifPresent(e -> { throw new ConflitoException("CPF já cadastrado neste município"); });
        }

        return toResponse(municipicipeRepository.save(toEntity(req, municipio)));
    }

    @Transactional
    public MunicipeResponse atualizar(UUID id, MunicipeRequest req) {
        Municipe m = municipicipeRepository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Munícipe não encontrado"));
        acesso.exigir(m.getMunicipio());

        if (req.getCpf() != null && !req.getCpf().isBlank()) {
            String cpf = normalizarCpf(req.getCpf());
            municipicipeRepository.findByMunicipioIdAndCpf(m.getMunicipio().getId(), cpf)
                    .filter(e -> !e.getId().equals(id))
                    .ifPresent(e -> { throw new ConflitoException("CPF já cadastrado neste município"); });
        }

        applyFields(req, m);
        return toResponse(municipicipeRepository.save(m));
    }

    @Transactional
    public void remover(UUID id) {
        municipicipeRepository.findById(id).ifPresent(e -> {
            acesso.exigir(e.getMunicipio());
            municipicipeRepository.delete(e);
        });
    }

    public Map<String, Long> stats(UUID municipioId) {
        acesso.exigir(municipioId);
        Map<String, Long> map = new LinkedHashMap<>();
        map.put("total",  municipicipeRepository.countByMunicipioId(municipioId));
        map.put("ativos", municipicipeRepository.countByMunicipioIdAndAtivoTrue(municipioId));
        return map;
    }

    // ── CSV import ────────────────────────────────────────────────

    @Transactional
    public MunicipeImportResultDto importarCsv(UUID municipioId, MultipartFile file) {
        acesso.exigir(municipioId);
        Municipio municipio = municipioRepository.findById(municipioId)
                .orElseThrow(() -> new NaoEncontradoException("Município não encontrado"));

        List<String> erros = new ArrayList<>();
        int importados = 0, atualizados = 0, ignorados = 0, totalLinhas = 0;

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

            String headerLine = reader.readLine();
            if (headerLine == null) {
                return MunicipeImportResultDto.builder()
                        .erros(List.of("Arquivo vazio")).build();
            }

            char delimiter = headerLine.contains(";") ? ';' : ',';
            String[] headers = splitCsvLine(headerLine, delimiter);
            Map<String, Integer> idx = new HashMap<>();
            for (int i = 0; i < headers.length; i++) {
                idx.put(headers[i].trim().toLowerCase(), i);
            }

            String line;
            int lineNum = 1;
            while ((line = reader.readLine()) != null) {
                lineNum++;
                totalLinhas++;
                if (line.isBlank()) continue;
                try {
                    String[] cols = splitCsvLine(line, delimiter);
                    String nome = get(cols, idx, "nome");
                    if (nome == null || nome.isBlank()) {
                        erros.add("Linha " + lineNum + ": campo 'nome' obrigatório");
                        ignorados++;
                        continue;
                    }

                    String cpfRaw = get(cols, idx, "cpf");
                    String cpf = cpfRaw != null && !cpfRaw.isBlank() ? normalizarCpf(cpfRaw) : null;

                    Optional<Municipe> existing = cpf != null
                            ? municipicipeRepository.findByMunicipioIdAndCpf(municipioId, cpf)
                            : Optional.empty();

                    Municipe m;
                    boolean isNew = existing.isEmpty();

                    if (isNew) {
                        m = Municipe.builder().municipio(municipio).build();
                    } else {
                        m = existing.get();
                    }

                    m.setNome(nome);
                    m.setCpf(cpf);
                    m.setDataNascimento(parseDate(get(cols, idx, "datanascimento")));
                    m.setSexo(get(cols, idx, "sexo"));
                    m.setEstadoCivil(get(cols, idx, "estadocivil"));
                    m.setNaturalidade(get(cols, idx, "naturalidade"));
                    String nac = get(cols, idx, "nacionalidade");
                    m.setNacionalidade(nac != null && !nac.isBlank() ? nac : "Brasileiro(a)");
                    m.setTelefone(get(cols, idx, "telefone"));
                    m.setCelular(get(cols, idx, "celular"));
                    m.setEmail(get(cols, idx, "email"));
                    m.setCep(get(cols, idx, "cep"));
                    m.setLogradouro(get(cols, idx, "logradouro"));
                    m.setNumero(get(cols, idx, "numero"));
                    m.setComplemento(get(cols, idx, "complemento"));
                    m.setBairro(get(cols, idx, "bairro"));
                    m.setCidade(get(cols, idx, "cidade"));
                    m.setUf(get(cols, idx, "uf"));
                    m.setRg(get(cols, idx, "rg"));
                    m.setRgOrgaoEmissor(get(cols, idx, "rgorgaoemissor"));
                    m.setRgDataEmissao(parseDate(get(cols, idx, "rgdataemissao")));
                    m.setTituloEleitor(get(cols, idx, "tituloeleitor"));
                    m.setZonaEleitoral(get(cols, idx, "zonaeleitoral"));
                    m.setSecaoEleitoral(get(cols, idx, "secaoeleitoral"));
                    m.setPisPasep(get(cols, idx, "pispasep"));
                    m.setNis(get(cols, idx, "nis"));
                    m.setCns(get(cols, idx, "cns"));
                    m.setDeficiencia(get(cols, idx, "deficiencia"));
                    m.setEscolaridade(get(cols, idx, "escolaridade"));
                    String renda = get(cols, idx, "rendafamiliar");
                    m.setRendaFamiliar(renda != null && !renda.isBlank()
                            ? new BigDecimal(renda.replace(",", ".")) : null);
                    m.setSituacaoOcupacional(get(cols, idx, "situacaoocupacional"));
                    m.setObservacoes(get(cols, idx, "observacoes"));
                    m.setAtivo(true);

                    municipicipeRepository.save(m);
                    if (isNew) importados++; else atualizados++;

                } catch (Exception e) {
                    erros.add("Linha " + lineNum + ": " + e.getMessage());
                    ignorados++;
                }
            }
        } catch (Exception e) {
            erros.add("Erro ao ler arquivo: " + e.getMessage());
        }

        return MunicipeImportResultDto.builder()
                .totalLinhas(totalLinhas)
                .importados(importados)
                .atualizados(atualizados)
                .ignorados(ignorados)
                .erros(erros)
                .build();
    }

    @Transactional(readOnly = true)
    public String exportarCsv(UUID municipioId) {
        acesso.exigir(municipioId);
        List<Municipe> all = municipicipeRepository.findAllByMunicipioIdOrderByNomeAsc(municipioId);
        StringBuilder sb = new StringBuilder();
        sb.append(CSV_TEMPLATE_HEADER).append('\n');
        for (Municipe m : all) {
            sb.append(csv(m.getNome())).append(';')
              .append(csv(m.getCpf())).append(';')
              .append(m.getDataNascimento() != null ? m.getDataNascimento() : "").append(';')
              .append(csv(m.getSexo())).append(';')
              .append(csv(m.getEstadoCivil())).append(';')
              .append(csv(m.getNaturalidade())).append(';')
              .append(csv(m.getNacionalidade())).append(';')
              .append(csv(m.getTelefone())).append(';')
              .append(csv(m.getCelular())).append(';')
              .append(csv(m.getEmail())).append(';')
              .append(csv(m.getCep())).append(';')
              .append(csv(m.getLogradouro())).append(';')
              .append(csv(m.getNumero())).append(';')
              .append(csv(m.getComplemento())).append(';')
              .append(csv(m.getBairro())).append(';')
              .append(csv(m.getCidade())).append(';')
              .append(csv(m.getUf())).append(';')
              .append(csv(m.getRg())).append(';')
              .append(csv(m.getRgOrgaoEmissor())).append(';')
              .append(m.getRgDataEmissao() != null ? m.getRgDataEmissao() : "").append(';')
              .append(csv(m.getTituloEleitor())).append(';')
              .append(csv(m.getZonaEleitoral())).append(';')
              .append(csv(m.getSecaoEleitoral())).append(';')
              .append(csv(m.getPisPasep())).append(';')
              .append(csv(m.getNis())).append(';')
              .append(csv(m.getCns())).append(';')
              .append(csv(m.getDeficiencia())).append(';')
              .append(csv(m.getEscolaridade())).append(';')
              .append(m.getRendaFamiliar() != null ? m.getRendaFamiliar().toPlainString() : "").append(';')
              .append(csv(m.getSituacaoOcupacional())).append(';')
              .append(csv(m.getObservacoes()))
              .append('\n');
        }
        return sb.toString();
    }

    public String gerarTemplateCsv() {
        return CSV_TEMPLATE_HEADER + "\n" +
               "Maria da Silva;123.456.789-09;1990-05-20;Feminino;Casado(a);São Paulo;Brasileiro(a);" +
               "(11) 98765-4321;;maria@email.com;" +
               "01310-100;Avenida Paulista;1000;Apto 42;Bela Vista;São Paulo;SP;" +
               "12.345.678-9;SSP/SP;2015-03-10;;;;;;;" +
               ";;Nenhuma;Médio Completo;1500.00;Empregado(a);";
    }

    // ── Helpers ───────────────────────────────────────────────────

    private Municipe toEntity(MunicipeRequest req, Municipio municipio) {
        Municipe m = Municipe.builder().municipio(municipio).build();
        applyFields(req, m);
        return m;
    }

    private void applyFields(MunicipeRequest req, Municipe m) {
        m.setNome(req.getNome());
        m.setCpf(req.getCpf() != null && !req.getCpf().isBlank()
                ? normalizarCpf(req.getCpf()) : null);
        m.setDataNascimento(req.getDataNascimento());
        m.setSexo(req.getSexo());
        m.setEstadoCivil(req.getEstadoCivil());
        m.setNaturalidade(req.getNaturalidade());
        m.setNacionalidade(req.getNacionalidade() != null ? req.getNacionalidade() : "Brasileiro(a)");
        m.setTelefone(req.getTelefone());
        m.setCelular(req.getCelular());
        m.setEmail(req.getEmail());
        m.setCep(req.getCep());
        m.setLogradouro(req.getLogradouro());
        m.setNumero(req.getNumero());
        m.setComplemento(req.getComplemento());
        m.setBairro(req.getBairro());
        m.setCidade(req.getCidade());
        m.setUf(req.getUf());
        m.setRg(req.getRg());
        m.setRgOrgaoEmissor(req.getRgOrgaoEmissor());
        m.setRgDataEmissao(req.getRgDataEmissao());
        m.setTituloEleitor(req.getTituloEleitor());
        m.setZonaEleitoral(req.getZonaEleitoral());
        m.setSecaoEleitoral(req.getSecaoEleitoral());
        m.setPisPasep(req.getPisPasep());
        m.setNis(req.getNis());
        m.setCns(req.getCns());
        m.setDeficiencia(req.getDeficiencia());
        m.setEscolaridade(req.getEscolaridade());
        m.setRendaFamiliar(req.getRendaFamiliar());
        m.setSituacaoOcupacional(req.getSituacaoOcupacional());
        m.setObservacoes(req.getObservacoes());
        m.setAtivo(req.getAtivo() != null ? req.getAtivo() : true);
    }

    private MunicipeResponse toResponse(Municipe m) {
        return MunicipeResponse.builder()
                .id(m.getId())
                .municipioId(m.getMunicipio().getId())
                .nome(m.getNome())
                .cpf(m.getCpf())
                .dataNascimento(m.getDataNascimento())
                .sexo(m.getSexo())
                .estadoCivil(m.getEstadoCivil())
                .naturalidade(m.getNaturalidade())
                .nacionalidade(m.getNacionalidade())
                .telefone(m.getTelefone())
                .celular(m.getCelular())
                .email(m.getEmail())
                .cep(m.getCep())
                .logradouro(m.getLogradouro())
                .numero(m.getNumero())
                .complemento(m.getComplemento())
                .bairro(m.getBairro())
                .cidade(m.getCidade())
                .uf(m.getUf())
                .rg(m.getRg())
                .rgOrgaoEmissor(m.getRgOrgaoEmissor())
                .rgDataEmissao(m.getRgDataEmissao())
                .tituloEleitor(m.getTituloEleitor())
                .zonaEleitoral(m.getZonaEleitoral())
                .secaoEleitoral(m.getSecaoEleitoral())
                .pisPasep(m.getPisPasep())
                .nis(m.getNis())
                .cns(m.getCns())
                .deficiencia(m.getDeficiencia())
                .escolaridade(m.getEscolaridade())
                .rendaFamiliar(m.getRendaFamiliar())
                .situacaoOcupacional(m.getSituacaoOcupacional())
                .observacoes(m.getObservacoes())
                .ativo(m.isAtivo())
                .criadoEm(m.getCriadoEm())
                .atualizadoEm(m.getAtualizadoEm())
                .build();
    }

    private String normalizarCpf(String cpf) {
        return cpf.replaceAll("[^0-9]", "")
                  .replaceAll("(\\d{3})(\\d{3})(\\d{3})(\\d{2})", "$1.$2.$3-$4");
    }

    private String get(String[] cols, Map<String, Integer> idx, String key) {
        Integer i = idx.get(key);
        if (i == null || i >= cols.length) return null;
        String v = cols[i].trim();
        return v.isEmpty() ? null : v;
    }

    private LocalDate parseDate(String v) {
        if (v == null || v.isBlank()) return null;
        try {
            if (v.contains("/")) return LocalDate.parse(v, DateTimeFormatter.ofPattern("dd/MM/yyyy"));
            return LocalDate.parse(v);
        } catch (Exception e) {
            return null;
        }
    }

    private String csv(String v) {
        if (v == null || v.isBlank()) return "";
        if (v.contains(";") || v.contains("\"") || v.contains("\n")) {
            return "\"" + v.replace("\"", "\"\"") + "\"";
        }
        return v;
    }

    private String[] splitCsvLine(String line, char delimiter) {
        List<String> result = new ArrayList<>();
        StringBuilder sb = new StringBuilder();
        boolean inQuotes = false;
        for (char c : line.toCharArray()) {
            if (c == '"') {
                inQuotes = !inQuotes;
            } else if (c == delimiter && !inQuotes) {
                result.add(sb.toString());
                sb.setLength(0);
            } else {
                sb.append(c);
            }
        }
        result.add(sb.toString());
        return result.toArray(new String[0]);
    }
}
