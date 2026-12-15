package pt.ecopontos.dto;

/** Corpo JSON devolvido em caso de erro (sem stack traces para o cliente). */
public record ErroDTO(int status, String erro, String mensagem) {
}
