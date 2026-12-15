package pt.ecopontos.rest;

import jakarta.annotation.security.RolesAllowed;
import jakarta.ejb.EJB;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;
import jakarta.ws.rs.core.UriInfo;
import java.util.List;
import pt.ecopontos.dto.EntregaDTO;
import pt.ecopontos.dto.MotivoDTO;
import pt.ecopontos.dto.NovaEntregaDTO;
import pt.ecopontos.modelo.EstadoEntrega;
import pt.ecopontos.servico.EntregaService;
import pt.ecopontos.servico.RegraNegocioException;

/**
 * /api/entregas — CRUD + validar/rejeitar.
 * DELEGADO: regista, vê e apaga (se pendente) as entregas da SUA turma.
 * PROFESSOR: vê todas e valida/rejeita.
 */
@Path("/entregas")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@RolesAllowed({"DELEGADO", "PROFESSOR"})
public class EntregaResource {

    @EJB
    private EntregaService entregas;

    @Context
    private SecurityContext seguranca;

    @GET
    public List<EntregaDTO> listar(@QueryParam("estado") String estado) {
        EstadoEntrega filtro = estado == null || estado.isBlank() ? null : estado(estado);
        if (eDelegado()) {
            return entregas.historicoDoDelegado(utilizador()).stream()           // US03
                    .filter(e -> filtro == null || e.estado().equals(filtro.name()))
                    .toList();
        }
        return entregas.listar(filtro);
    }

    @GET
    @Path("{id}")
    public EntregaDTO obter(@PathParam("id") Long id) {
        if (eDelegado()) {
            entregas.verificarAcessoDelegado(utilizador(), id);
        }
        return entregas.obter(id);
    }

    @POST
    @RolesAllowed("DELEGADO")
    public Response registar(NovaEntregaDTO pedido, @Context UriInfo uri) {       // US02
        EntregaDTO criada = entregas.registar(utilizador(), pedido);
        return Response.created(uri.getAbsolutePathBuilder().path(String.valueOf(criada.id())).build())
                .entity(criada).build();                                        // 201 Created
    }

    @PUT
    @Path("{id}/validar")
    @RolesAllowed("PROFESSOR")
    public Response validar(@PathParam("id") Long id) {                          // US04
        // 202 Accepted: validada já, pontos calculados segundos depois pelo MDB (JMS)
        return Response.accepted(entregas.validar(id, utilizador())).build();
    }

    @PUT
    @Path("{id}/rejeitar")
    @RolesAllowed("PROFESSOR")
    public EntregaDTO rejeitar(@PathParam("id") Long id, MotivoDTO motivo) {     // US04
        return entregas.rejeitar(id, utilizador(), motivo != null ? motivo.motivo() : null);
    }

    @DELETE
    @Path("{id}")
    @RolesAllowed("DELEGADO")
    public Response eliminar(@PathParam("id") Long id) {
        entregas.eliminar(utilizador(), id);
        return Response.noContent().build();                                    // 204
    }

    private boolean eDelegado() {
        return seguranca.isUserInRole("DELEGADO");
    }

    private String utilizador() {
        return seguranca.getUserPrincipal().getName();
    }

    private static EstadoEntrega estado(String valor) {
        try {
            return EstadoEntrega.valueOf(valor.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RegraNegocioException("Estado inválido: " + valor + " (PENDENTE, VALIDADA ou REJEITADA)");
        }
    }
}
