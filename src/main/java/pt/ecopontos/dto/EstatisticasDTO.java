package pt.ecopontos.dto;

import java.util.List;

/** Resposta de GET /api/estatisticas (US06). */
public record EstatisticasDTO(List<EstatisticaMaterialDTO> porMaterial, List<EstatisticaMesDTO> porMes) {
}
