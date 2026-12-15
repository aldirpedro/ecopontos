package pt.ecopontos.seguranca;

import jakarta.enterprise.context.ApplicationScoped;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Sessões da interface React (pasta interface/): depois do login, o browser recebe um
 * token aleatório (256 bits) e envia-o em "Authorization: Bearer ...". O token não contém
 * dados nem a palavra-passe; fica só em memória do servidor e expira ao fim de 8 horas
 * (ou no logout, ou quando o servidor reinicia).
 */
@ApplicationScoped
public class SessoesApp {

    private static final Duration VALIDADE = Duration.ofHours(8);
    private static final SecureRandom ALEATORIO = new SecureRandom();

    public record Sessao(String email, Set<String> papeis, Instant expira) {
    }

    private final Map<String, Sessao> sessoes = new ConcurrentHashMap<>();

    public String criar(String email, Set<String> papeis) {
        byte[] bytes = new byte[32];
        ALEATORIO.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        sessoes.put(token, new Sessao(email, Set.copyOf(papeis), Instant.now().plus(VALIDADE)));
        sessoes.values().removeIf(s -> s.expira().isBefore(Instant.now())); // limpeza
        return token;
    }

    public Optional<Sessao> obter(String token) {
        Sessao s = token == null ? null : sessoes.get(token);
        if (s == null) {
            return Optional.empty();
        }
        if (s.expira().isBefore(Instant.now())) {
            sessoes.remove(token);
            return Optional.empty();
        }
        return Optional.of(s);
    }

    public void terminar(String token) {
        if (token != null) {
            sessoes.remove(token);
        }
    }
}
