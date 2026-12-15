package pt.ecopontos.modelo;

/** Como se mede o critério de um crachá (RN5). */
public enum TipoCriterio {
    /** Total de kg validados (todos os materiais) >= limite. */
    TOTAL_KG,
    /** Kg validados de um material específico >= limite. */
    KG_MATERIAL,
    /** Pontos totais da turma >= limite. */
    PONTOS
}
