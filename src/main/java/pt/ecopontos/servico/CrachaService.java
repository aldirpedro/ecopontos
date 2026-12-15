package pt.ecopontos.servico;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDate;
import java.util.List;
import java.util.logging.Logger;
import pt.ecopontos.modelo.*;

/**
 * RN3 – bónus de 10% para 4 semanas seguidas com entregas validadas.
 * RN5 – crachás atribuídos automaticamente.
 */
@Stateless
public class CrachaService {

    private static final Logger LOG = Logger.getLogger(CrachaService.class.getName());

    @PersistenceContext(unitName = "ecopontosPU")
    private EntityManager em;

    @Inject
    private CalculadoraPontos calculadora;

    /** pontosTotais = soma dos pontos validados (SUM em JPQL) + bónus. */
    public void recalcularTotal(Turma turma) {
        Number soma = em.createNamedQuery("Entrega.pontosTurma", Number.class)
                .setParameter("turmaId", turma.getId()).getSingleResult();
        turma.setPontosTotais(soma.intValue() + turma.getPontosBonus());
    }

    /** RN5: dá à turma os crachás cujo critério já cumpre. Devolve os novos. */
    public List<String> verificarCrachas(Turma turma) {
        Turma t = em.find(Turma.class, turma.getId());
        List<Cracha> todos = em.createNamedQuery("Cracha.todos", Cracha.class).getResultList();
        List<String> novos = new java.util.ArrayList<>();
        for (Cracha c : todos) {
            if (!t.getCrachas().contains(c) && cumpre(t, c)) {
                t.getCrachas().add(c);
                c.getTurmas().add(t);
                novos.add(c.getNome());
                LOG.info(() -> "RN5: crachá '" + c.getNome() + "' atribuído a " + t.getNome());
            }
        }
        return novos;
    }

    private boolean cumpre(Turma t, Cracha c) {
        double valor = switch (c.getTipoCriterio()) {
            case TOTAL_KG -> em.createNamedQuery("Entrega.kgTurma", Number.class)
                    .setParameter("turmaId", t.getId()).getSingleResult().doubleValue();
            case KG_MATERIAL -> em.createNamedQuery("Entrega.kgTurmaMaterial", Number.class)
                    .setParameter("turmaId", t.getId())
                    .setParameter("material", c.getMaterialCriterio()).getSingleResult().doubleValue();
            case PONTOS -> t.getPontosTotais();
        };
        return valor >= c.getLimite();
    }

    /**
     * RN3: se a turma teve entregas validadas em cada uma das últimas 4 semanas
     * (e ainda não recebeu bónus por esse período), ganha 10% dos pontos dessas semanas.
     * Devolve o bónus dado (0 se nenhum).
     */
    public int aplicarBonus(Turma turma, LocalDate hoje) {
        Turma t = em.find(Turma.class, turma.getId());
        int semanas = CalculadoraPontos.SEMANAS_PARA_BONUS;
        LocalDate inicioPeriodo = hoje.minusDays(7L * semanas - 1);
        if (t.getDataUltimoBonus() != null && !t.getDataUltimoBonus().isBefore(inicioPeriodo)) {
            return 0; // já recebeu bónus por (parte de) este período
        }
        long pontosPeriodo = 0;
        for (int s = 0; s < semanas; s++) {
            LocalDate fim = hoje.minusDays(7L * s);
            LocalDate inicio = fim.minusDays(6);
            List<Entrega> daSemana = em.createNamedQuery("Entrega.validadasTurmaEntre", Entrega.class)
                    .setParameter("turmaId", t.getId())
                    .setParameter("inicio", inicio)
                    .setParameter("fim", fim)
                    .getResultList();
            if (daSemana.isEmpty()) {
                return 0; // falhou uma semana: não há bónus
            }
            pontosPeriodo += daSemana.stream()
                    .mapToInt(e -> e.getPontosAtribuidos() == null ? 0 : e.getPontosAtribuidos()).sum();
        }
        int bonus = calculadora.calcularBonus(pontosPeriodo);
        if (bonus > 0) {
            t.setPontosBonus(t.getPontosBonus() + bonus);
            t.setDataUltimoBonus(hoje);
            recalcularTotal(t);
            LOG.info(() -> "RN3: bónus de " + bonus + " pontos para " + t.getNome());
        }
        return bonus;
    }

    /** Usado pelo timer diário: RN3 + RN5 para todas as turmas. */
    public String verificacaoDiaria(LocalDate hoje) {
        int bonusDados = 0;
        int crachasDados = 0;
        for (Turma t : em.createNamedQuery("Turma.todas", Turma.class).getResultList()) {
            bonusDados += aplicarBonus(t, hoje) > 0 ? 1 : 0;
            crachasDados += verificarCrachas(t).size();
        }
        return "Bónus atribuídos: " + bonusDados + "; crachás atribuídos: " + crachasDados;
    }

}
