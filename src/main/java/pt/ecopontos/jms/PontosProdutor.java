package pt.ecopontos.jms;

import jakarta.annotation.Resource;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.jms.JMSContext;
import jakarta.jms.Queue;

/**
 * Envia para a fila JMS o id de cada entrega validada.
 * Como o JMSContext injetado participa na transação JTA do EJB que o chama,
 * a mensagem só é entregue se a validação for confirmada (commit).
 */
@ApplicationScoped
public class PontosProdutor {

    @Inject
    private JMSContext jms;

    @Resource(lookup = PontosMDB.FILA)
    private Queue fila;

    public void entregaValidada(Long entregaId) {
        jms.createProducer().send(fila, entregaId);
    }
}
