package pt.ecopontos.jms;

import jakarta.ejb.ActivationConfigProperty;
import jakarta.ejb.EJB;
import jakarta.ejb.MessageDriven;
import jakarta.jms.JMSDestinationDefinition;
import jakarta.jms.JMSException;
import jakarta.jms.Message;
import jakarta.jms.MessageListener;
import java.util.logging.Level;
import java.util.logging.Logger;
import pt.ecopontos.servico.EntregaService;

/**
 * Message-Driven Bean (etapa 8): recebe "entrega validada" e, em segundo plano,
 * calcula os pontos (RN2), atualiza o total da turma e verifica crachás (RN5).
 * A fila é criada pela própria aplicação no deploy (@JMSDestinationDefinition).
 */
@JMSDestinationDefinition(
        name = PontosMDB.FILA,
        interfaceName = "jakarta.jms.Queue",
        destinationName = "EntregasValidadas")
@MessageDriven(activationConfig = {
    @ActivationConfigProperty(propertyName = "destinationLookup", propertyValue = PontosMDB.FILA),
    @ActivationConfigProperty(propertyName = "destinationType", propertyValue = "jakarta.jms.Queue")
})
public class PontosMDB implements MessageListener {

    public static final String FILA = "java:app/jms/EntregasValidadas";

    /** Pequena espera para se ver, na demonstração, que o cálculo é assíncrono. */
    private static final long ATRASO_DEMO_MS = 2000;

    private static final Logger LOG = Logger.getLogger(PontosMDB.class.getName());

    @EJB
    private EntregaService entregas;

    @Override
    public void onMessage(Message mensagem) {
        try {
            Long entregaId = mensagem.getBody(Long.class);
            LOG.info(() -> "MDB: a calcular pontos da entrega " + entregaId);
            Thread.sleep(ATRASO_DEMO_MS);
            entregas.processarPontos(entregaId);
        } catch (JMSException e) {
            LOG.log(Level.SEVERE, "Mensagem JMS inválida", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
