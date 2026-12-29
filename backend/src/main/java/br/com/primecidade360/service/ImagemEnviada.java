package br.com.primecidade360.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;

/** Imagem conferida pelo conteúdo, e não pelo nome do arquivo. */
record ImagemEnviada(String formato, byte[] conteudo) {

    private static final int TAMANHO_MAXIMO = 5 * 1024 * 1024;

    static ImagemEnviada ler(MultipartFile arquivo) {
        byte[] conteudo;
        try {
            conteudo = arquivo.getBytes();
        } catch (IOException e) {
            throw invalida("Não foi possível ler o arquivo enviado");
        }
        if (conteudo.length > TAMANHO_MAXIMO) throw invalida("A imagem pode ter até 5 MB");
        try {
            String formato = AnexoService.detectarTipo(conteudo);
            if (formato.startsWith("image/")) return new ImagemEnviada(formato, conteudo);
        } catch (ResponseStatusException e) {
            // cai na mensagem abaixo, própria para imagens
        }
        throw invalida("Envie uma imagem JPG ou PNG");
    }

    private static ResponseStatusException invalida(String mensagem) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
    }
}
