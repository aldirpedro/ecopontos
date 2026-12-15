package pt.ecopontos.dto;

import java.math.BigDecimal;

public record EstatisticaMaterialDTO(String material, long entregas, BigDecimal kg, long pontos) {
}
