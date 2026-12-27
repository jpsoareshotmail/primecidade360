package br.com.primecidade360.service;

import br.com.primecidade360.entity.Atendimento;
import br.com.primecidade360.entity.AtendimentoAndamento;
import br.com.primecidade360.entity.AtendimentoAnexo;
import br.com.primecidade360.repository.AtendimentoAnexoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.List;

/** Valida e guarda os arquivos enviados. O tipo vem do conteúdo, nunca do que o navegador informa. */
@Service
@RequiredArgsConstructor
public class AnexoService {

    static final int MAXIMO_POR_ENVIO = 3;
    static final int MAXIMO_POR_ATENDIMENTO = 30;
    static final int TAMANHO_MAXIMO = 5 * 1024 * 1024;

    private final AtendimentoAnexoRepository anexos;

    public void guardar(Atendimento atendimento, AtendimentoAndamento andamento, List<MultipartFile> arquivos) {
        List<MultipartFile> enviados = arquivos == null ? List.of() : arquivos.stream().filter(a -> !a.isEmpty()).toList();
        if (enviados.isEmpty()) return;
        if (enviados.size() > MAXIMO_POR_ENVIO) {
            throw invalido("Envie no máximo " + MAXIMO_POR_ENVIO + " arquivos por vez");
        }
        if (anexos.countByAtendimentoId(atendimento.getId()) + enviados.size() > MAXIMO_POR_ATENDIMENTO) {
            throw invalido("Este pedido já atingiu o limite de arquivos");
        }
        for (MultipartFile arquivo : enviados) {
            byte[] conteudo;
            try {
                conteudo = arquivo.getBytes();
            } catch (IOException e) {
                throw invalido("Não foi possível ler o arquivo enviado");
            }
            if (conteudo.length > TAMANHO_MAXIMO) throw invalido("Cada arquivo pode ter até 5 MB");
            anexos.save(AtendimentoAnexo.builder()
                    .atendimento(atendimento)
                    .andamento(andamento)
                    .nome(nomeSeguro(arquivo.getOriginalFilename()))
                    .tipo(detectarTipo(conteudo))
                    .tamanho(conteudo.length)
                    .conteudo(conteudo)
                    .build());
        }
    }

    static String detectarTipo(byte[] c) {
        if (comecaCom(c, 0x25, 0x50, 0x44, 0x46)) return "application/pdf";
        if (comecaCom(c, 0xFF, 0xD8, 0xFF)) return "image/jpeg";
        if (comecaCom(c, 0x89, 0x50, 0x4E, 0x47)) return "image/png";
        throw invalido("Só são aceitos arquivos PDF, JPG ou PNG");
    }

    private static boolean comecaCom(byte[] conteudo, int... assinatura) {
        if (conteudo.length < assinatura.length) return false;
        for (int i = 0; i < assinatura.length; i++) {
            if ((conteudo[i] & 0xFF) != assinatura[i]) return false;
        }
        return true;
    }

    private static String nomeSeguro(String original) {
        String nome = original == null ? "" : original.replaceAll(".*[/\\\\]", "").replaceAll("\\p{Cntrl}", "").trim();
        if (nome.isEmpty()) return "arquivo";
        return nome.length() > 200 ? nome.substring(nome.length() - 200) : nome;
    }

    private static ResponseStatusException invalido(String mensagem) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
    }
}
