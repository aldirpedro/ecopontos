package pt.ecopontos.rest;

import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.security.enterprise.credential.UsernamePasswordCredential;
import jakarta.security.enterprise.identitystore.CredentialValidationResult;
import jakarta.security.enterprise.identitystore.IdentityStoreHandler;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.SecurityContext;
import pt.ecopontos.dto.LoginDTO;
import pt.ecopontos.dto.UtilizadorDTO;
import pt.ecopontos.modelo.Delegado;
import pt.ecopontos.modelo.Utilizador;
import pt.ecopontos.servico.RegraNegocioException;

/** Login (verifica credenciais) e "quem sou eu". */
@Path("/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AuthResource {

    @Inject
    private IdentityStoreHandler identityStoreHandler;

    @PersistenceContext(unitName = "ecopontosPU")
    private EntityManager em;

    @Context
    private SecurityContext seguranca;

    /** Verifica email/palavra-passe e devolve o utilizador e o papel. */
    @POST
    @Path("login")
    @PermitAll
    public UtilizadorDTO login(LoginDTO login) {
        if (login == null || login.email() == null || login.password() == null) {
            throw new RegraNegocioException("Indique email e palavra-passe.");
        }
        CredentialValidationResult r = identityStoreHandler.validate(
                new UsernamePasswordCredential(login.email(), login.password()));
        if (r.getStatus() != CredentialValidationResult.Status.VALID) {
            throw new RegraNegocioException(401, "Email ou palavra-passe inválidos.");
        }
        return dto(r.getCallerPrincipal().getName());
    }

    @GET
    @Path("me")
    @RolesAllowed({"DELEGADO", "PROFESSOR"})
    public UtilizadorDTO eu() {
        return dto(seguranca.getUserPrincipal().getName());
    }

    private UtilizadorDTO dto(String email) {
        Utilizador u = em.createNamedQuery("Utilizador.porEmail", Utilizador.class)
                .setParameter("email", email).getSingleResult();
        Delegado d = u.getDelegado();
        return new UtilizadorDTO(u.getEmail(), u.getPapel().name(),
                d != null ? d.getNome() : "Professor",
                d != null ? d.getTurma().getId() : null,
                d != null ? d.getTurma().getNome() : null);
    }
}
