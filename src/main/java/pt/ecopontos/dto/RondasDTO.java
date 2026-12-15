package pt.ecopontos.dto;

import java.time.LocalDateTime;
import java.util.List;

/** GET /api/rondas: ronda em curso (pontos de cada turma desde o seu início) e vencedores anteriores. */
public record RondasDTO(int rondaAtual, int meta, LocalDateTime inicio, List<Posicao> classificacao,
                        List<Vencedor> vencedores) {

    public record Posicao(int posicao, Long turmaId, String turma, long pontos) {
    }

    public record Vencedor(int ronda, Long turmaId, String turma, int pontos, LocalDateTime inicio,
                           LocalDateTime fim) {
    }
}
