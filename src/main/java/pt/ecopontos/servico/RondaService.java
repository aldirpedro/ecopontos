package pt.ecopontos.servico;

import jakarta.annotation.PostConstruct;
import jakarta.ejb.ConcurrencyManagement;
import jakarta.ejb.ConcurrencyManagementType;
import jakarta.ejb.DependsOn;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDateTime;
import java.util.*;
import java.util.logging.Logger;
import pt.ecopontos.modelo.Entrega;
import pt.ecopontos.modelo.EstadoEntrega;
import pt.ecopontos.modelo.Ronda;
import pt.ecopontos.modelo.Turma;

/**
 * Rondas da competição (regra combinada com a interface do Miguel):
 * a primeira turma a ganhar META pontos numa ronda vence-a; a ronda fecha, abre-se a seguinte
 * e todas as turmas recomeçam do 0. A classificação geral (/api/ranking, crachás) continua a
 * somar tudo desde o início.
 *
 * Concorrência: o MDB pode processar várias entregas ao mesmo tempo. Quem vai somar pontos
 * bloqueia a linha da ronda aberta na BD (SELECT ... FOR UPDATE, LockModeType.PESSIMISTIC_WRITE)
 * até ao fim da sua transação; a seguinte espera e já vê os pontos da anterior. Assim uma ronda
 * nunca fecha duas vezes nem perde a entrega que a fez fechar. Um lock do EJB (@Lock) não
 * chegava: é largado quando o método termina, antes do commit.
 */
@Singleton
@Startup
@DependsOn("DadosIniciais")
@ConcurrencyManagement(ConcurrencyManagementType.BEAN)
public class RondaService {

    /** Pontos que uma turma tem de ganhar numa ronda para a vencer. */
    public static final int META = 1000;

    private static final Logger LOG = Logger.getLogger(RondaService.class.getName());

    @PersistenceContext(unitName = "ecopontosPU")
    private EntityManager em;

    /**
     * No arranque: se ainda não há rondas (BD criada antes desta funcionalidade, ou dados
     * iniciais acabados de carregar), abre a Ronda 1 e junta-lhe as entregas já pontuadas.
     */
    @PostConstruct
    void iniciar() {
        if (em.createNamedQuery("Ronda.contar", Long.class).getSingleResult() > 0) {
            return;
        }
        Ronda primeira = new Ronda(1, LocalDateTime.now());
        em.persist(primeira);
        int n = em.createQuery("UPDATE Entrega e SET e.ronda = 1 WHERE e.ronda IS NULL "
                + "AND e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA AND e.pontosAtribuidos IS NOT NULL")
                .executeUpdate();
        em.flush();
        LOG.info(() -> "Ronda 1 aberta (" + n + " entregas validadas contam para ela)");
        verificarFim(primeira);
    }

    /** Ronda em curso (há sempre uma). */
    public Ronda atual() {
        List<Ronda> abertas = em.createNamedQuery("Ronda.aberta", Ronda.class).setMaxResults(1).getResultList();
        if (abertas.isEmpty()) {
            throw new IllegalStateException("Não há nenhuma ronda aberta.");
        }
        return abertas.get(0);
    }

    /** Rondas já ganhas, da mais recente para a mais antiga. */
    public List<Ronda> terminadas() {
        return em.createNamedQuery("Ronda.terminadas", Ronda.class).getResultList();
    }

    /** Pontos de cada turma (id) na ronda indicada. As turmas sem pontos não aparecem. */
    public Map<Long, Long> pontos(int ronda) {
        Map<Long, Long> m = new HashMap<>();
        em.createNamedQuery("Entrega.pontosRonda", Object[].class).setParameter("ronda", ronda)
                .getResultList().forEach(r -> m.put((Long) r[0], ((Number) r[1]).longValue()));
        return m;
    }

    /** Entregas validadas e pontuadas de uma ronda. */
    public List<Entrega> entregas(int ronda) {
        return em.createNamedQuery("Entrega.porRonda", Entrega.class).setParameter("ronda", ronda).getResultList();
    }

    /**
     * Chamado quando os pontos de uma entrega são calculados (EntregaService.processarPontos,
     * na mesma transação, com a ronda já bloqueada por {@link #bloquearAtual()}): a entrega
     * conta para essa ronda e, se alguma turma chegou à meta, a ronda termina.
     *
     * @return a ronda que terminou, ou null
     */
    public Ronda pontosAtribuidos(Entrega e, Ronda r) {
        if (e.getEstado() != EstadoEntrega.VALIDADA || e.getPontosAtribuidos() == null) {
            return null;
        }
        e.setRonda(r.getNumero());
        em.flush();
        return verificarFim(r);
    }

    /**
     * Ronda aberta, bloqueada na BD até ao fim da transação (espera por quem a tiver).
     * Deve ser o primeiro acesso à BD da transação que vai somar pontos.
     */
    public Ronda bloquearAtual() {
        for (int tentativa = 0; tentativa < 5; tentativa++) {
            Ronda r = atual();
            em.refresh(r, LockModeType.PESSIMISTIC_WRITE);
            if (r.getFim() == null) {
                return r;
            }
            // Enquanto esperávamos, outra transação fechou esta ronda: ir buscar a nova.
        }
        throw new IllegalStateException("Não foi possível bloquear a ronda em curso.");
    }

    private Ronda verificarFim(Ronda r) {
        Map<Long, Long> pontos = pontos(r.getNumero());
        Optional<Map.Entry<Long, Long>> lider = pontos.entrySet().stream()
                .filter(p -> p.getValue() >= META)
                .max(Comparator.<Map.Entry<Long, Long>>comparingLong(Map.Entry::getValue)
                        .thenComparing(p -> em.find(Turma.class, p.getKey()).getNome(), Comparator.reverseOrder()));
        if (lider.isEmpty()) {
            return null;
        }
        Turma vencedora = em.find(Turma.class, lider.get().getKey());
        LocalDateTime agora = LocalDateTime.now();
        r.fechar(vencedora, lider.get().getValue().intValue(), agora);
        em.persist(new Ronda(r.getNumero() + 1, agora));
        em.flush();
        LOG.info(() -> "Ronda " + r.getNumero() + " ganha por " + vencedora.getNome() + " com "
                + lider.get().getValue() + " pontos; começa a Ronda " + (r.getNumero() + 1));
        return r;
    }
}
