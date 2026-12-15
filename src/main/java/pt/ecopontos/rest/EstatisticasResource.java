package pt.ecopontos.rest;

import jakarta.annotation.security.RolesAllowed;
import jakarta.ejb.EJB;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import java.util.Map;
import pt.ecopontos.dto.EstatisticasDTO;
import pt.ecopontos.servico.ConsultaService;
import pt.ecopontos.servico.VerificacaoDiaria;

/** Área do professor: estatísticas (US06) e execução manual do timer RN3/RN5. */
@Path("/")
@RolesAllowed("PROFESSOR")
@Produces(MediaType.APPLICATION_JSON)
public class EstatisticasResource {

    @EJB
    private ConsultaService consultas;

    @EJB
    private VerificacaoDiaria verificacao;

    @GET
    @Path("estatisticas")
    public EstatisticasDTO estatisticas() {
        return consultas.estatisticas();
    }

    @POST
    @Path("admin/verificacao-diaria")
    public Map<String, String> verificacaoDiaria() {
        return Map.of("resultado", verificacao.correrAgora());
    }
}
