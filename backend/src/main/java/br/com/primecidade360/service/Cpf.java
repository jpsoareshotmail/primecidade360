package br.com.primecidade360.service;

final class Cpf {

    private Cpf() {}

    static String numeros(String cpf) {
        return cpf == null ? "" : cpf.replaceAll("\\D", "");
    }

    static String formatar(String numeros) {
        return numeros.replaceFirst("(\\d{3})(\\d{3})(\\d{3})(\\d{2})", "$1.$2.$3-$4");
    }

    static boolean valido(String numeros) {
        if (!numeros.matches("\\d{11}") || numeros.chars().distinct().count() == 1) return false;
        return digito(numeros, 9) == numeros.charAt(9) - '0' && digito(numeros, 10) == numeros.charAt(10) - '0';
    }

    private static int digito(String n, int posicao) {
        int soma = 0;
        for (int i = 0; i < posicao; i++) soma += (n.charAt(i) - '0') * (posicao + 1 - i);
        int resto = soma * 10 % 11;
        return resto == 10 ? 0 : resto;
    }
}
