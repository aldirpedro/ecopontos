package pt.ecopontos.dto;

import pt.ecopontos.modelo.Material;

public record MaterialDTO(Long id, String nome, int pontosPorKg) {

    public static MaterialDTO de(Material m) {
        return new MaterialDTO(m.getId(), m.getNome(), m.getPontosPorKg());
    }
}
