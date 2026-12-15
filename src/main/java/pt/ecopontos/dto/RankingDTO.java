package pt.ecopontos.dto;

import java.math.BigDecimal;
import java.util.List;

/** Linha do ranking público (US01). */
public record RankingDTO(int posicao, Long turmaId, String turma, int ano,
                         long pontos, int pontosBonus, BigDecimal kg, List<String> crachas) {
}
