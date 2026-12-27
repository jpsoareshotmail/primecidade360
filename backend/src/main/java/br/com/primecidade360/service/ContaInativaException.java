package br.com.primecidade360.service;

public class ContaInativaException extends RuntimeException {

    private final String email;

    public ContaInativaException(String email) {
        super("Conta não ativada: " + email);
        this.email = email;
    }

    public String getEmail() {
        return email;
    }
}
