package pt.ecopontos.interfaceweb;

import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.security.enterprise.credential.UsernamePasswordCredential;
import jakarta.security.enterprise.identitystore.CredentialValidationResult;
import jakarta.security.enterprise.identitystore.IdentityStoreHandler;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;
import java.util.List;
import pt.ecopontos.seguranca.SessoesApp;
import pt.ecopontos.servico.RegraNegocioException;

/**
 * API usada pela interface React (interface/frontend), em /api/app/...
 * Segue o contrato de interface/docs/ENDPOINTS.md. A autorização é feita pelas
 * anotações (AutorizacaoFilter) e, de novo, nos serviços (ex.: delegado só vê a sua turma).
 */
@Path("/app")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class InterfaceResource {

    @Inject
    private InterfaceService servico;

    @Inject
    private IdentityStoreHandler identityStoreHandler;

    @Inject
    private SessoesApp sessoes;

    @Context
    private SecurityContext seguranca;

    // ------------------------------------------------------------------ autenticação

    @POST
    @Path("auth/login")
    @PermitAll
    public Contrato.Sessao login(Contrato.Login login) {
        if (login == null || login.email() == null || login.palavraPasse() == null) {
            throw new RegraNegocioException("Indique email e palavra-passe.");
        }
        CredentialValidationResult r = identityStoreHandler.validate(
                new UsernamePasswordCredential(login.email().trim().toLowerCase(), login.palavraPasse()));
        if (r.getStatus() != CredentialValidationResult.Status.VALID) {
            throw new RegraNegocioException(401, "Email ou palavra-passe incorretos.");
        }
        String email = r.getCallerPrincipal().getName();
        return new Contrato.Sessao(servico.utilizador(email), sessoes.criar(email, r.getCallerGroups()));
    }

    @POST
    @Path("auth/logout")
    @PermitAll
    public Response logout(@HeaderParam(HttpHeaders.AUTHORIZATION) String auth) {
        if (auth != null && auth.regionMatches(true, 0, "Bearer ", 0, 7)) {
            sessoes.terminar(auth.substring(7).trim());
        }
        return Response.noContent().build();
    }

    @GET
    @Path("auth/me")
    @RolesAllowed({"DELEGADO", "PROFESSOR"})
    public Contrato.Utilizador eu() {
        return servico.utilizador(email());
    }

    /** O registo de contas por email da escola ainda não existe no backend (decisão pendente da equipa). */
    @POST
    @Path("auth/registo")
    @PermitAll
    public Response registo() {
        throw new RegraNegocioException(403,
                "Nesta versão as contas são criadas pela escola. Peça ao professor responsável.");
    }

    @GET
    @Path("utilizadores/pedidos")
    @RolesAllowed("PROFESSOR")
    public List<Object> pedidos() {
        return List.of();
    }

    // ------------------------------------------------------------------ dados

    @GET
    @Path("turmas")
    @RolesAllowed({"DELEGADO", "PROFESSOR"})
    public List<Contrato.Turma> turmas() {
        return servico.turmas();
    }

    @GET
    @Path("turmas/{id}")
    @RolesAllowed({"DELEGADO", "PROFESSOR"})
    public Contrato.Turma turma(@PathParam("id") String id) {
        return servico.turma(id);
    }

    @GET
    @Path("materiais")
    @PermitAll
    public List<Contrato.Material> materiais() {
        return servico.materiais();
    }

    @GET
    @Path("registos")
    @RolesAllowed({"DELEGADO", "PROFESSOR"})
    public Contrato.Pagina<Contrato.Registo> registos(@QueryParam("turmaId") String turmaId,
                                                      @QueryParam("material") String material,
                                                      @QueryParam("estado") String estado,
                                                      @QueryParam("de") String de,
                                                      @QueryParam("ate") String ate,
                                                      @QueryParam("pesquisa") String pesquisa,
                                                      @QueryParam("pagina") @DefaultValue("1") int pagina,
                                                      @QueryParam("tamanho") @DefaultValue("10") int tamanho) {
        String delegado = seguranca.isUserInRole("DELEGADO") ? email() : null;
        return servico.registos(delegado, turmaId, material, estado, de, ate, pesquisa, pagina, tamanho);
    }

    @POST
    @Path("registos")
    @RolesAllowed("DELEGADO")
    public Response criar(Contrato.NovoRegisto novo) {
        return Response.status(Response.Status.CREATED).entity(servico.criar(email(), novo)).build();
    }

    @POST
    @Path("registos/{id}/aprovar")
    @RolesAllowed("PROFESSOR")
    public Contrato.Registo aprovar(@PathParam("id") String id) {
        return servico.aprovar(id, email());
    }

    @POST
    @Path("registos/{id}/rejeitar")
    @RolesAllowed("PROFESSOR")
    public Contrato.Registo rejeitar(@PathParam("id") String id, Contrato.Motivo motivo) {
        return servico.rejeitar(id, email(), motivo != null ? motivo.motivo() : null);
    }

    @GET
    @Path("ranking")
    @PermitAll
    public Contrato.Ranking ranking() {
        return servico.ranking();
    }

    @GET
    @Path("estatisticas/resumo")
    @RolesAllowed({"DELEGADO", "PROFESSOR"})
    public Contrato.Resumo resumo() {
        return servico.resumo();
    }

    @GET
    @Path("estatisticas/evolucao")
    @RolesAllowed({"DELEGADO", "PROFESSOR"})
    public List<Contrato.PontoEvolucao> evolucao(@QueryParam("dias") @DefaultValue("14") int dias) {
        return servico.evolucao(dias);
    }

    private String email() {
        return seguranca.getUserPrincipal().getName();
    }
}
