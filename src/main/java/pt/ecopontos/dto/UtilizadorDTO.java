package pt.ecopontos.dto;

/** Quem está autenticado (GET /api/auth/me). */
public record UtilizadorDTO(String email, String papel, String nome, Long turmaId, String turma) {
}
