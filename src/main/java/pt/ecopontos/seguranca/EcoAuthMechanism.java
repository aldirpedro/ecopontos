package pt.ecopontos.seguranca;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.security.enterprise.AuthenticationStatus;
import jakarta.security.enterprise.authentication.mechanism.http.HttpAuthenticationMechanism;
import jakarta.security.enterprise.authentication.mechanism.http.HttpMessageContext;
import jakarta.security.enterprise.credential.UsernamePasswordCredential;
import jakarta.security.enterprise.identitystore.CredentialValidationResult;
import jakarta.security.enterprise.identitystore.IdentityStoreHandler;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

/**
 * Mecanismo de autenticação (Jakarta Security) para a API:
 * - Com cabeçalho "Authorization: Basic ..." → valida no EcoIdentityStore (páginas em webapp/).
 * - Com "Authorization: Bearer ..." → token de sessão da interface React (ver SessoesApp).
 * - Sem cabeçalho → pedido anónimo (só chega aos recursos públicos; os outros dão 401).
 * Ao contrário do BASIC normal, não envia "WWW-Authenticate", para o browser
 * não mostrar a janela de login nativa: o login é feito pela página login.html.
 */
@ApplicationScoped
public class EcoAuthMechanism implements HttpAuthenticationMechanism {

    @Inject
    private IdentityStoreHandler identityStoreHandler;

    @Inject
    private SessoesApp sessoesApp;

    @Override
    public AuthenticationStatus validateRequest(HttpServletRequest pedido, HttpServletResponse resposta,
                                                HttpMessageContext contexto) {
        String auth = pedido.getHeader("Authorization");
        if (auth != null && auth.regionMatches(true, 0, "Bearer ", 0, 7)) {
            // Token inválido ou expirado → anónimo: os recursos públicos continuam a funcionar
            // e os protegidos respondem 401 (a interface volta ao login).
            return sessoesApp.obter(auth.substring(7).trim())
                    .map(s -> contexto.notifyContainerAboutLogin(s.email(), s.papeis()))
                    .orElseGet(contexto::doNothing);
        }
        if (auth == null || !auth.regionMatches(true, 0, "Basic ", 0, 6)) {
            return contexto.doNothing(); // anónimo
        }
        String[] partes = descodificar(auth.substring(6).trim());
        if (partes == null) {
            return recusar(resposta, contexto);
        }
        CredentialValidationResult resultado = identityStoreHandler.validate(
                new UsernamePasswordCredential(partes[0], partes[1]));
        if (resultado.getStatus() != CredentialValidationResult.Status.VALID) {
            return recusar(resposta, contexto);
        }
        return contexto.notifyContainerAboutLogin(resultado);
    }

    private static String[] descodificar(String base64) {
        try {
            String texto = new String(Base64.getDecoder().decode(base64), StandardCharsets.UTF_8);
            int i = texto.indexOf(':');
            return i <= 0 ? null : new String[]{texto.substring(0, i), texto.substring(i + 1)};
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private static AuthenticationStatus recusar(HttpServletResponse resposta, HttpMessageContext contexto) {
        try {
            resposta.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            resposta.setContentType("application/json;charset=UTF-8");
            resposta.getWriter().write(
                    "{\"status\":401,\"erro\":\"Unauthorized\",\"mensagem\":\"Email ou palavra-passe inválidos.\"}");
        } catch (IOException ignorada) {
            // a resposta já está com 401
        }
        return AuthenticationStatus.SEND_FAILURE;
    }
}
