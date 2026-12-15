package pt.ecopontos.servico;

import jakarta.annotation.PostConstruct;
import jakarta.ejb.EJB;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.security.enterprise.identitystore.Pbkdf2PasswordHash;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.logging.Logger;
import pt.ecopontos.modelo.*;

/**
 * Carrega dados de demonstração no primeiro arranque (só se a BD estiver vazia).
 * Como a BD é persistente, nos arranques seguintes não faz nada.
 */
@Singleton
@Startup
public class DadosIniciais {

    private static final Logger LOG = Logger.getLogger(DadosIniciais.class.getName());

    /** Palavra-passe de teste de todas as contas de demonstração. */
    public static final String PASSWORD_TESTE = "eco123";

    @PersistenceContext(unitName = "ecopontosPU")
    private EntityManager em;

    @Inject
    private Pbkdf2PasswordHash hash;

    @Inject
    private CalculadoraPontos calculadora;

    @EJB
    private CrachaService crachaService;

    @PostConstruct
    void carregar() {
        Long materiais = em.createQuery("SELECT COUNT(m) FROM Material m", Long.class).getSingleResult();
        if (materiais > 0) {
            return;
        }
        LOG.info("BD vazia: a carregar dados de demonstração do EcoPontos");

        Material plastico = persist(new Material("Plástico", 10));
        Material papel = persist(new Material("Papel", 5));
        Material vidro = persist(new Material("Vidro", 8));
        Material pilhas = persist(new Material("Pilhas", 50));

        Turma tds = persist(new Turma("12.ºTDS", 12));
        Turma gpsi = persist(new Turma("11.ºTGPSI", 11));
        Turma tis = persist(new Turma("10.ºTIS", 10));
        Turma ct = persist(new Turma("12.ºCT", 12));

        Delegado ana = persist(new Delegado("Ana Silva", "ana@escola.pt", tds));
        Delegado bruno = persist(new Delegado("Bruno Costa", "bruno@escola.pt", gpsi));
        Delegado carla = persist(new Delegado("Carla Sousa", "carla@escola.pt", tis));
        Delegado diogo = persist(new Delegado("Diogo Ramos", "diogo@escola.pt", ct));

        // Um hash por conta: cada generate() usa um salt aleatório diferente
        persist(new Utilizador("professor@escola.pt", hash.generate(PASSWORD_TESTE.toCharArray()),
                Papel.PROFESSOR, null));
        for (Delegado d : List.of(ana, bruno, carla, diogo)) {
            persist(new Utilizador(d.getEmail(), hash.generate(PASSWORD_TESTE.toCharArray()), Papel.DELEGADO, d));
        }

        persist(new Cracha("Primeiros 100 kg", "A turma já recolheu 100 kg de recicláveis.",
                TipoCriterio.TOTAL_KG, null, 100));
        persist(new Cracha("Rei do Vidro", "50 kg de vidro recolhidos.",
                TipoCriterio.KG_MATERIAL, "Vidro", 50));
        persist(new Cracha("Guardião das Pilhas", "5 kg de pilhas entregues.",
                TipoCriterio.KG_MATERIAL, "Pilhas", 5));
        persist(new Cracha("Eco-Herói", "1000 pontos acumulados.",
                TipoCriterio.PONTOS, null, 1000));

        LocalDate hoje = LocalDate.now();
        // Entregas já validadas nas últimas semanas (máx. 3 por turma e por dia, RN4)
        validada(ana, vidro, "22.5", hoje.minusDays(40));
        validada(ana, plastico, "12.0", hoje.minusDays(33));
        validada(ana, vidro, "30.0", hoje.minusDays(26));
        validada(ana, papel, "18.4", hoje.minusDays(19));
        validada(ana, pilhas, "2.5", hoje.minusDays(12));
        validada(ana, plastico, "15.0", hoje.minusDays(5));
        validada(bruno, papel, "40.0", hoje.minusDays(35));
        validada(bruno, plastico, "25.0", hoje.minusDays(21));
        validada(bruno, pilhas, "6.0", hoje.minusDays(9));
        validada(carla, vidro, "14.0", hoje.minusDays(30));
        validada(carla, papel, "9.5", hoje.minusDays(8));
        validada(diogo, plastico, "7.2", hoje.minusDays(16));
        // Pendentes, à espera do professor (US04)
        pendente(ana, papel, "4.3", hoje.minusDays(1));
        pendente(bruno, vidro, "11.0", hoje.minusDays(1));
        pendente(diogo, pilhas, "1.2", hoje);

        em.flush();
        for (Turma t : List.of(tds, gpsi, tis, ct)) {
            crachaService.recalcularTotal(t);
            crachaService.verificarCrachas(t);
        }
    }

    private void validada(Delegado d, Material m, String kg, LocalDate data) {
        Entrega e = entrega(d, m, kg, data);
        e.setEstado(EstadoEntrega.VALIDADA);
        e.setDecididaEm(data.atTime(17, 0));
        e.setPontosAtribuidos(calculadora.calcularPontos(e.getPesoKg(), m.getPontosPorKg()));
        em.persist(e);
    }

    private void pendente(Delegado d, Material m, String kg, LocalDate data) {
        em.persist(entrega(d, m, kg, data));
    }

    private Entrega entrega(Delegado d, Material m, String kg, LocalDate data) {
        Entrega e = new Entrega();
        e.setDelegado(d);
        e.setTurma(d.getTurma());
        e.setMaterial(m);
        e.setPesoKg(new BigDecimal(kg));
        e.setData(data);
        return e;
    }

    private <T> T persist(T entidade) {
        em.persist(entidade);
        return entidade;
    }
}
