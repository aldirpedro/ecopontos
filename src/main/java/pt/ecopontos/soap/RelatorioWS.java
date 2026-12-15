package pt.ecopontos.soap;

import jakarta.ejb.EJB;
import jakarta.jws.WebMethod;
import jakarta.jws.WebParam;
import jakarta.jws.WebResult;
import jakarta.jws.WebService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import pt.ecopontos.servico.ConsultaService;

/**
 * Serviço SOAP (JAX-WS) para a câmara municipal (US07).
 * WSDL: http://localhost:8080/ecopontos/RelatorioWS?wsdl
 * Só conta entregas VALIDADAS (RN1). Devolve dados agregados, sem dados pessoais.
 */
@WebService(serviceName = "RelatorioWS", portName = "RelatorioWSPort",
        targetNamespace = "http://ecopontos.pt/relatorio")
public class RelatorioWS {

    @EJB
    private ConsultaService consultas;

    @WebMethod(operationName = "relatorioMensal")
    @WebResult(name = "relatorio")
    public RelatorioMensal relatorioMensal(@WebParam(name = "mes") int mes,
                                           @WebParam(name = "ano") int ano) {
        RelatorioMensal relatorio = new RelatorioMensal(mes, ano);
        for (Object[] r : consultas.relatorioMensal(mes, ano)) {
            BigDecimal kg = new BigDecimal(r[2].toString()).setScale(2, RoundingMode.HALF_UP);
            relatorio.adicionar(new LinhaRelatorio((String) r[0], ((Number) r[1]).longValue(), kg));
        }
        return relatorio;
    }
}
