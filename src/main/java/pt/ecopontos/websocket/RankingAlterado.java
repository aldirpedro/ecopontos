package pt.ecopontos.websocket;

/** Evento CDI: o ranking mudou (disparado quando os pontos de uma entrega são calculados). */
public record RankingAlterado(Long turmaId) {
}
