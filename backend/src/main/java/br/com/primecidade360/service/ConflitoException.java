package br.com.primecidade360.service;

/** Regra de negócio que impede a operação: responde 409 com a mensagem. */
public class ConflitoException extends RuntimeException {
    public ConflitoException(String mensagem) {
        super(mensagem);
    }
}
