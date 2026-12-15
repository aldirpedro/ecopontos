package pt.ecopontos.dto;

import java.math.BigDecimal;

public record EstatisticaMesDTO(int ano, int mes, long entregas, BigDecimal kg, long pontos) {
}
