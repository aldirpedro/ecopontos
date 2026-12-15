package pt.ecopontos.dto;

import java.util.List;
import pt.ecopontos.modelo.Cracha;
import pt.ecopontos.modelo.Turma;

public record CrachaDTO(Long id, String nome, String descricao, String criterio, List<String> turmas) {

    public static CrachaDTO de(Cracha c) {
        return new CrachaDTO(c.getId(), c.getNome(), c.getDescricao(), c.getCriterio(),
                c.getTurmas().stream().map(Turma::getNome).sorted().toList());
    }
}
