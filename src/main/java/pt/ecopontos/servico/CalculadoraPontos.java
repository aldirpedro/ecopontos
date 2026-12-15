package pt.ecopontos.servico;

import jakarta.enterprise.context.ApplicationScoped;
import java.math.BigDecimal;
import java.math.RoundingMode;
import pt.ecopontos.modelo.Entrega;

/**
 * POJO com as regras de cálculo, gerido pelo CDI (@ApplicationScoped) e
 * injetado nos EJB com @Inject. Não tem estado nem acesso à BD:
 * é fácil de testar isoladamente.
 */
@ApplicationScoped
public class CalculadoraPontos {

    /** RN4: máximo de entregas por turma e por dia. */
    public static final int MAX_ENTREGAS_POR_DIA = 3;

    /** RN3: bónus de 10%. */
    public static final BigDecimal PERCENTAGEM_BONUS = new BigDecimal("0.10");

    /** RN3: número de semanas seguidas com entregas validadas. */
    public static final int SEMANAS_PARA_BONUS = 4;

    /** RN2: pontos = peso × pontos por kg, arredondado às unidades. */
    public int calcularPontos(BigDecimal pesoKg, int pontosPorKg) {
        return pesoKg.multiply(BigDecimal.valueOf(pontosPorKg))
                .setScale(0, RoundingMode.HALF_UP)
                .intValueExact();
    }

    /** RN4: o peso tem de estar entre 0,1 kg e 50 kg. */
    public void validarPeso(BigDecimal pesoKg) {
        if (pesoKg == null) {
            throw new RegraNegocioException("O peso é obrigatório.");
        }
        if (pesoKg.compareTo(Entrega.PESO_MINIMO) < 0 || pesoKg.compareTo(Entrega.PESO_MAXIMO) > 0) {
            throw new RegraNegocioException(
                    "RN4: o peso tem de estar entre 0,1 kg e 50 kg (recebido: " + pesoKg.toPlainString() + " kg).");
        }
    }

    /** RN4: no máximo 3 entregas por turma e por dia. */
    public void validarLimiteDiario(long entregasNesseDia) {
        if (entregasNesseDia >= MAX_ENTREGAS_POR_DIA) {
            throw new RegraNegocioException(409,
                    "RN4: a turma já registou " + MAX_ENTREGAS_POR_DIA + " entregas nesse dia.");
        }
    }

    /** RN3: 10% dos pontos ganhos no período, arredondado às unidades. */
    public int calcularBonus(long pontosNoPeriodo) {
        return BigDecimal.valueOf(pontosNoPeriodo).multiply(PERCENTAGEM_BONUS)
                .setScale(0, RoundingMode.HALF_UP).intValueExact();
    }
}
