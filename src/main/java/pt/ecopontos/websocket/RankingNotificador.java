package pt.ecopontos.websocket;

import jakarta.enterprise.concurrent.ManagedExecutorService;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.enterprise.event.TransactionPhase;
import jakarta.inject.Inject;
import java.util.logging.Level;
import java.util.logging.Logger;
import javax.naming.InitialContext;
import javax.naming.NamingException;
import pt.ecopontos.servico.ConsultaService;

/**
 * Ouve o evento RankingAlterado só DEPOIS do commit (AFTER_SUCCESS),
 * lê o ranking novo e envia-o pelos WebSockets numa thread gerida.
 */
@ApplicationScoped
public class RankingNotificador {

    private static final Logger LOG = Logger.getLogger(RankingNotificador.class.getName());

    @Inject
    private ConsultaService consultas;

    public void aoAlterar(@Observes(during = TransactionPhase.AFTER_SUCCESS) RankingAlterado evento) {
        var ranking = consultas; // proxy CDI do EJB
        executor().submit(() -> {
            try {
                RankingEndpoint.enviarATodos(ranking.ranking());
            } catch (RuntimeException e) {
                LOG.log(Level.WARNING, "Não foi possível enviar o ranking por WebSocket", e);
            }
        });
    }

    /** Executor gerido por defeito do servidor (Jakarta Concurrency). */
    private static ManagedExecutorService executor() {
        try {
            return InitialContext.doLookup("java:comp/DefaultManagedExecutorService");
        } catch (NamingException e) {
            throw new IllegalStateException("Executor gerido indisponível", e);
        }
    }
}
