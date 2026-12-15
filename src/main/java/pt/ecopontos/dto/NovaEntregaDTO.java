package pt.ecopontos.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Pedido de registo de entrega (US02). A turma NÃO vem do cliente: é a do delegado autenticado. */
public record NovaEntregaDTO(Long materialId, BigDecimal pesoKg, LocalDate data, String observacoes) {
}
