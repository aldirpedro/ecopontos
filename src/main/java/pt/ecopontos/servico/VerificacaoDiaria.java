package pt.ecopontos.servico;

import jakarta.ejb.EJB;
import jakarta.ejb.Schedule;
import jakarta.ejb.Singleton;
import java.time.LocalDate;
import java.util.logging.Logger;

/** Timer EJB: todos os dias às 01:00 aplica o bónus (RN3) e atribui crachás (RN5). */
@Singleton
public class VerificacaoDiaria {

    private static final Logger LOG = Logger.getLogger(VerificacaoDiaria.class.getName());

    @EJB
    private CrachaService crachaService;

    @Schedule(hour = "1", minute = "0", second = "0", persistent = false, info = "RN3 + RN5")
    public void executar() {
        LOG.info("Verificação diária (RN3/RN5): " + correrAgora());
    }

    /** Também pode ser chamado pelo professor (POST /api/admin/verificacao-diaria) para demonstração. */
    public String correrAgora() {
        return crachaService.verificacaoDiaria(LocalDate.now());
    }
}
