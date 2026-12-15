package pt.ecopontos.servico;

import jakarta.ejb.ApplicationException;

/**
 * Exceção própria das regras de negócio (RN1–RN5).
 * rollback = true: a transação do EJB é desfeita e a exceção chega
 * ao cliente tal como foi lançada (não é embrulhada em EJBException).
 */
@ApplicationException(rollback = true)
public class RegraNegocioException extends RuntimeException {

    /** Código HTTP sugerido para a API REST (400, 403, 404, 409...). */
    private final int status;

    public RegraNegocioException(String mensagem) {
        this(400, mensagem);
    }

    public RegraNegocioException(int status, String mensagem) {
        super(mensagem);
        this.status = status;
    }

    public int getStatus() {
        return status;
    }
}
