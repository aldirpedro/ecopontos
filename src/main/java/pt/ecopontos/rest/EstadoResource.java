package pt.ecopontos.rest;

import jakarta.annotation.security.PermitAll;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import java.time.LocalDateTime;
import java.util.Map;

/** Etapa 1: endpoint de verificação, responde no browser em /api/estado. */
@Path("/estado")
@PermitAll
public class EstadoResource {

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Map<String, Object> estado() {
        return Map.of(
                "aplicacao", "EcoPontos",
                "estado", "OK",
                "hora", LocalDateTime.now().toString());
    }
}
