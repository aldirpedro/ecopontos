package pt.ecopontos.servico;

import jakarta.ejb.Stateless;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import pt.ecopontos.dto.*;
import pt.ecopontos.modelo.Cracha;

/** Consultas de leitura (ranking, crachás, estatísticas, relatório) com JPQL de agregação. */
@Stateless
public class ConsultaService {

    @PersistenceContext(unitName = "ecopontosPU")
    private EntityManager em;

    /** US01: ranking calculado pela BD (SUM ... GROUP BY ... ORDER BY). */
    public List<RankingDTO> ranking() {
        List<Object[]> linhas = em.createNamedQuery("Entrega.ranking", Object[].class).getResultList();

        Map<Long, List<String>> crachas = new HashMap<>();
        em.createQuery("SELECT t.id, c.nome FROM Turma t JOIN t.crachas c ORDER BY c.nome", Object[].class)
                .getResultList()
                .forEach(r -> crachas.computeIfAbsent((Long) r[0], k -> new ArrayList<>()).add((String) r[1]));

        List<RankingDTO> ranking = new ArrayList<>();
        int posicao = 0;
        for (Object[] r : linhas) {
            Long id = (Long) r[0];
            int bonus = ((Number) r[3]).intValue();
            long pontos = ((Number) r[4]).longValue() + bonus;
            ranking.add(new RankingDTO(++posicao, id, (String) r[1], ((Number) r[2]).intValue(),
                    pontos, bonus, decimal(r[5]), crachas.getOrDefault(id, List.of())));
        }
        return ranking;
    }

    public List<CrachaDTO> crachas() {
        return em.createNamedQuery("Cracha.todos", Cracha.class)
                .getResultStream().map(CrachaDTO::de).toList();
    }

    /** US06: estatísticas por material e por mês. */
    public EstatisticasDTO estatisticas() {
        List<EstatisticaMaterialDTO> porMaterial = em
                .createNamedQuery("Entrega.estatisticasPorMaterial", Object[].class).getResultStream()
                .map(r -> new EstatisticaMaterialDTO((String) r[0], ((Number) r[1]).longValue(),
                        decimal(r[2]), ((Number) r[3]).longValue()))
                .toList();
        List<EstatisticaMesDTO> porMes = em
                .createNamedQuery("Entrega.estatisticasPorMes", Object[].class).getResultStream()
                .map(r -> new EstatisticaMesDTO(((Number) r[0]).intValue(), ((Number) r[1]).intValue(),
                        ((Number) r[2]).longValue(), decimal(r[3]), ((Number) r[4]).longValue()))
                .toList();
        return new EstatisticasDTO(porMaterial, porMes);
    }

    /** US07: kg recolhidos por material num mês (usado pelo serviço SOAP). */
    public List<Object[]> relatorioMensal(int mes, int ano) {
        if (mes < 1 || mes > 12) {
            throw new RegraNegocioException("Mês inválido: " + mes);
        }
        return em.createNamedQuery("Entrega.relatorioMensal", Object[].class)
                .setParameter("mes", mes)
                .setParameter("ano", ano)
                .getResultList();
    }

    static BigDecimal decimal(Object o) {
        if (o == null) {
            return BigDecimal.ZERO;
        }
        BigDecimal b = o instanceof BigDecimal bd ? bd : new BigDecimal(o.toString());
        return b.setScale(2, java.math.RoundingMode.HALF_UP);
    }
}
