package pt.ecopontos.rest;

import jakarta.annotation.security.PermitAll;
import jakarta.ejb.EJB;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import java.util.List;
import pt.ecopontos.dto.CrachaDTO;
import pt.ecopontos.dto.RankingDTO;
import pt.ecopontos.servico.ConsultaService;

/** US01: público e só de leitura (apenas GET). */
@Path("/")
@PermitAll
@Produces(MediaType.APPLICATION_JSON)
public class RankingResource {

    @EJB
    private ConsultaService consultas;

    @GET
    @Path("ranking")
    public List<RankingDTO> ranking() {
        return consultas.ranking();
    }

    @GET
    @Path("crachas")
    public List<CrachaDTO> crachas() {
        return consultas.crachas();
    }
}
