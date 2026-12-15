package pt.ecopontos.rest;

import jakarta.ejb.EJBException;
import jakarta.json.bind.JsonbException;
import jakarta.validation.ConstraintViolationException;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;
import java.util.logging.Level;
import java.util.logging.Logger;
import java.util.stream.Collectors;
import pt.ecopontos.dto.ErroDTO;
import pt.ecopontos.servico.RegraNegocioException;

/**
 * Converte exceções em respostas JSON com o código HTTP certo.
 * Nunca envia stack traces para o cliente (checklist de segurança).
 */
@Provider
public class ErrosMapper implements ExceptionMapper<Throwable> {

    private static final Logger LOG = Logger.getLogger(ErrosMapper.class.getName());

    @Override
    public Response toResponse(Throwable ex) {
        Throwable causa = desembrulhar(ex);

        if (causa instanceof RegraNegocioException rn) {
            return erro(rn.getStatus(), rn.getMessage());
        }
        if (causa instanceof ConstraintViolationException cv) {
            String msg = cv.getConstraintViolations().stream()
                    .map(v -> v.getPropertyPath() + ": " + v.getMessage())
                    .collect(Collectors.joining("; "));
            return erro(400, msg);
        }
        if (causa instanceof JsonbException || causa instanceof jakarta.ws.rs.ProcessingException) {
            return erro(400, "JSON inválido no pedido.");
        }
        if (causa instanceof WebApplicationException wae) {
            int status = wae.getResponse().getStatus();
            return erro(status, switch (status) {
                case 401 -> "É preciso iniciar sessão.";
                case 403 -> "Não tem permissão para esta operação.";
                case 404 -> "Recurso não encontrado.";
                case 405 -> "Método HTTP não permitido neste recurso.";
                default -> wae.getMessage();
            });
        }
        LOG.log(Level.SEVERE, "Erro inesperado na API", ex);
        return erro(500, "Erro interno. Tente novamente mais tarde.");
    }

    private static Throwable desembrulhar(Throwable ex) {
        Throwable t = ex;
        while ((t instanceof EJBException || t.getClass().getName().endsWith("TransactionRolledbackLocalException"))
                && t.getCause() != null) {
            t = t.getCause();
        }
        return t;
    }

    private static Response erro(int status, String mensagem) {
        Response.Status s = Response.Status.fromStatusCode(status);
        return Response.status(status)
                .type(MediaType.APPLICATION_JSON)
                .entity(new ErroDTO(status, s != null ? s.getReasonPhrase() : "Erro", mensagem))
                .build();
    }
}
