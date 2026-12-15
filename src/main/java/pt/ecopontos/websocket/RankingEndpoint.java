package pt.ecopontos.websocket;

import jakarta.inject.Inject;
import jakarta.json.bind.Jsonb;
import jakarta.json.bind.JsonbBuilder;
import jakarta.websocket.OnClose;
import jakarta.websocket.OnError;
import jakarta.websocket.OnOpen;
import jakarta.websocket.Session;
import jakarta.websocket.server.ServerEndpoint;
import java.io.IOException;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.logging.Logger;
import pt.ecopontos.servico.ConsultaService;

/** ws://localhost:8080/ecopontos/ws/ranking — envia o ranking atualizado a todos os browsers. */
@ServerEndpoint("/ws/ranking")
public class RankingEndpoint {

    private static final Logger LOG = Logger.getLogger(RankingEndpoint.class.getName());
    private static final Set<Session> SESSOES = ConcurrentHashMap.newKeySet();
    private static final Jsonb JSON = JsonbBuilder.create();

    @Inject
    private ConsultaService consultas;

    @OnOpen
    public void abrir(Session sessao) {
        SESSOES.add(sessao);
        enviar(sessao, JSON.toJson(consultas.ranking()));
    }

    @OnClose
    public void fechar(Session sessao) {
        SESSOES.remove(sessao);
    }

    @OnError
    public void erro(Session sessao, Throwable t) {
        SESSOES.remove(sessao);
    }

    static void enviarATodos(Object ranking) {
        String json = JSON.toJson(ranking);
        SESSOES.forEach(s -> enviar(s, json));
        LOG.fine(() -> "Ranking enviado a " + SESSOES.size() + " browsers");
    }

    private static void enviar(Session s, String json) {
        if (!s.isOpen()) {
            SESSOES.remove(s);
            return;
        }
        synchronized (s) {
            try {
                s.getBasicRemote().sendText(json);
            } catch (IOException e) {
                SESSOES.remove(s);
            }
        }
    }
}
