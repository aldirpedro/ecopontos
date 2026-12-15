package pt.ecopontos.seguranca;

import jakarta.annotation.Priority;
import jakarta.annotation.security.DenyAll;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.Priorities;
import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.container.ResourceInfo;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;
import jakarta.ws.rs.ext.Provider;
import java.lang.reflect.Method;
import java.util.Arrays;
import pt.ecopontos.dto.ErroDTO;

/**
 * Autorização na API REST com base nas anotações @PermitAll / @RolesAllowed / @DenyAll
 * (do método ou, se não houver, da classe). Sem anotação → exige login (fechado por defeito).
 * 401 = não autenticado; 403 = autenticado mas sem o papel certo.
 */
@Provider
@Priority(Priorities.AUTHORIZATION)
public class AutorizacaoFilter implements ContainerRequestFilter {

    @Context
    private ResourceInfo recurso;

    @Override
    public void filter(ContainerRequestContext pedido) {
        Method metodo = recurso.getResourceMethod();
        Class<?> classe = recurso.getResourceClass();
        if (metodo == null) {
            return;
        }
        if (metodo.isAnnotationPresent(DenyAll.class)) {
            pedido.abortWith(erro(403, "Operação não permitida."));
            return;
        }
        if (metodo.isAnnotationPresent(PermitAll.class)) {
            return;
        }
        RolesAllowed papeis = metodo.getAnnotation(RolesAllowed.class);
        if (papeis == null && !metodo.isAnnotationPresent(PermitAll.class)) {
            if (classe.isAnnotationPresent(PermitAll.class)) {
                return;
            }
            papeis = classe.getAnnotation(RolesAllowed.class);
        }

        SecurityContext sc = pedido.getSecurityContext();
        if (sc.getUserPrincipal() == null) {
            pedido.abortWith(erro(401, "É preciso iniciar sessão."));
            return;
        }
        if (papeis != null && Arrays.stream(papeis.value()).noneMatch(sc::isUserInRole)) {
            pedido.abortWith(erro(403, "Não tem permissão para esta operação (precisa de "
                    + String.join(" ou ", papeis.value()) + ")."));
        }
    }

    private static Response erro(int status, String mensagem) {
        return Response.status(status).type(MediaType.APPLICATION_JSON)
                .entity(new ErroDTO(status, status == 401 ? "Unauthorized" : "Forbidden", mensagem)).build();
    }
}
