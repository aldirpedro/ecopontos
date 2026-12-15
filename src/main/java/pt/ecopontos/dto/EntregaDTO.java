package pt.ecopontos.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import pt.ecopontos.modelo.Entrega;

/** Entrega enviada para fora (nunca se expõem as entidades JPA diretamente). */
public record EntregaDTO(Long id, LocalDate data, BigDecimal pesoKg, String estado, Integer pontos,
                         Long materialId, String material, Long turmaId, String turma, String delegado) {

    public static EntregaDTO de(Entrega e) {
        return new EntregaDTO(e.getId(), e.getData(), e.getPesoKg(), e.getEstado().name(),
                e.getPontosAtribuidos(), e.getMaterial().getId(), e.getMaterial().getNome(),
                e.getTurma().getId(), e.getTurma().getNome(), e.getDelegado().getNome());
    }
}
