package pt.ecopontos.seguranca;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.security.enterprise.credential.UsernamePasswordCredential;
import jakarta.security.enterprise.identitystore.CredentialValidationResult;
import jakarta.security.enterprise.identitystore.IdentityStore;
import jakarta.security.enterprise.identitystore.Pbkdf2PasswordHash;
import java.util.List;
import java.util.Set;
import pt.ecopontos.modelo.Utilizador;

/**
 * Identity store do Jakarta Security: valida email + palavra-passe contra a tabela
 * UTILIZADOR (hash PBKDF2) e devolve o papel (DELEGADO ou PROFESSOR) como grupo.
 */
@ApplicationScoped
public class EcoIdentityStore implements IdentityStore {

    @PersistenceContext(unitName = "ecopontosPU")
    private EntityManager em;

    @Inject
    private Pbkdf2PasswordHash hash;

    public CredentialValidationResult validate(UsernamePasswordCredential credencial) {
        List<Utilizador> encontrados = em.createNamedQuery("Utilizador.porEmail", Utilizador.class)
                .setParameter("email", credencial.getCaller().trim().toLowerCase())
                .getResultList();
        if (encontrados.isEmpty()) {
            // Verifica na mesma um hash para o tempo de resposta não revelar se o email existe
            hash.verify(credencial.getPassword().getValue(), HASH_FALSO);
            return CredentialValidationResult.INVALID_RESULT;
        }
        Utilizador u = encontrados.get(0);
        if (!hash.verify(credencial.getPassword().getValue(), u.getPasswordHash())) {
            return CredentialValidationResult.INVALID_RESULT;
        }
        return new CredentialValidationResult(u.getEmail(), Set.of(u.getPapel().name()));
    }

    private static final String HASH_FALSO =
            "PBKDF2WithHmacSHA256:2048:QzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQ=:QzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQzQ=";
}
