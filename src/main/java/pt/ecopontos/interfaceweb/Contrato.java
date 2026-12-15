package pt.ecopontos.interfaceweb;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Formato JSON que a interface React do colega espera (interface/docs/ENDPOINTS.md e
 * interface/frontend/src/types/index.ts). Os ids vão como texto e os estados com os nomes
 * da interface: VALIDADA → APROVADO, REJEITADA → REJEITADO.
 */
public final class Contrato {

    private Contrato() {
    }

    public record Login(String email, String palavraPasse) {
    }

    public record Utilizador(String id, String nome, String email, String perfil, String turmaId, String turmaNome) {
    }

    public record Sessao(Utilizador utilizador, String token) {
    }

    public record Turma(String id, String nome, String ano, String delegadoNome, int meta, long pontos) {
    }

    public record Material(String id, String nome, String unidade, boolean decimal) {
    }

    public record Registo(String id, String turmaId, String turmaNome, String material, BigDecimal quantidade,
                          String unidade, String data, String criadoEm, String observacoes, String estado,
                          String delegadoNome, String professorNome, String validadoEm, String motivoRejeicao,
                          Integer pontos, Integer ronda) {
    }

    public record NovoRegisto(String material, BigDecimal quantidade, String unidade, LocalDate data,
                              String observacoes) {
    }

    public record Motivo(String motivo) {
    }

    public record Pagina<T>(List<T> itens, long total, int pagina, int tamanho) {
    }

    public record EntradaRanking(int posicao, String turmaId, String turmaNome, long pontos, int meta,
                                 int posicaoAnterior, long pontosAnteriores, String ultimaContribuicao) {
    }

    public record Vencedor(int ronda, String turmaId, String turmaNome, long pontos, String data) {
    }

    public record Ranking(List<EntradaRanking> entradas, String atualizadoEm, int ronda, List<Vencedor> vencedores) {
    }

    public record TotalMaterial(String material, String unidade, BigDecimal quantidadeAprovada,
                                BigDecimal quantidadePendente) {
    }

    public record Resumo(long totalPontos, long totalRegistos, long registosPendentes, long registosAprovados,
                         long registosRejeitados, int turmasParticipantes, List<TotalMaterial> porMaterial) {
    }

    public record PontoEvolucao(String data, Map<String, Long> valores) {
    }
}
