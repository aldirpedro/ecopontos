package pt.ecopontos.websocket;

import jakarta.annotation.Resource;
import jakarta.ejb.EJB;
import jakarta.enterprise.concurrent.ManagedExecutorService;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.enterprise.event.TransactionPhase;
import pt.ecopontos.servico.ConsultaService;

/**
 * Ouve o evento RankingAlterado só DEPOIS do commit (AFTER_SUCCESS),
 * lê o ranking novo e envia-o pelos WebSockets numa thread gerida.
 */
@ApplicationScoped
public class RankingNotificador {

    @EJB
    private ConsultaService consultas;

    @Resource
    private ManagedExecutorService executor;

    public void aoAlterar(@Observes(during = TransactionPhase.AFTER_SUCCESS) RankingAlterado evento) {
        executor.submit(() -> RankingEndpoint.enviarATodos(consultas.ranking()));
    }
}
