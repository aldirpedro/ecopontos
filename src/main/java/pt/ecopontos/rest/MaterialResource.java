package pt.ecopontos.rest;

import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ejb.EJB;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;
import java.util.List;
import pt.ecopontos.dto.MaterialDTO;
import pt.ecopontos.servico.MaterialService;

/** CRUD de materiais. Ler é público; alterar é só para o PROFESSOR (US05). */
@Path("/materiais")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class MaterialResource {

    @EJB
    private MaterialService materiais;

    @GET
    @PermitAll
    public List<MaterialDTO> listar() {
        return materiais.listar();
    }

    @GET
    @Path("{id}")
    @PermitAll
    public MaterialDTO obter(@PathParam("id") Long id) {
        return materiais.obter(id);
    }

    @POST
    @RolesAllowed("PROFESSOR")
    public Response criar(MaterialDTO dto, @Context UriInfo uri) {
        MaterialDTO criado = materiais.criar(dto);
        return Response.created(uri.getAbsolutePathBuilder().path(String.valueOf(criado.id())).build())
                .entity(criado).build();                                   // 201 Created
    }

    @PUT
    @Path("{id}")
    @RolesAllowed("PROFESSOR")
    public MaterialDTO atualizar(@PathParam("id") Long id, MaterialDTO dto) {
        return materiais.atualizar(id, dto);                               // 200 OK
    }

    @DELETE
    @Path("{id}")
    @RolesAllowed("PROFESSOR")
    public Response eliminar(@PathParam("id") Long id) {
        materiais.eliminar(id);
        return Response.noContent().build();                               // 204 No Content
    }
}
