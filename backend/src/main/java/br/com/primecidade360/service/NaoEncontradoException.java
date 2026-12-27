package br.com.primecidade360.service;

/** Registro inexistente: responde 404 com a mensagem. */
public class NaoEncontradoException extends RuntimeException {
    public NaoEncontradoException(String mensagem) {
        super(mensagem);
    }
}
