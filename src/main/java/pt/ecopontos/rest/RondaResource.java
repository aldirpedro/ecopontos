package pt.ecopontos.rest;

import jakarta.annotation.security.PermitAll;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import pt.ecopontos.dto.RondasDTO;
import pt.ecopontos.modelo.Ronda;
import pt.ecopontos.modelo.Turma;
import pt.ecopontos.servico.RondaService;

/** Rondas da competição (público, só leitura). */
@Path("/rondas")
@Produces(MediaType.APPLICATION_JSON)
@PermitAll
public class RondaResource {

    @Inject
    private RondaService rondas;

    @PersistenceContext(unitName = "ecopontosPU")
    private EntityManager em;

    @GET
    public RondasDTO rondas() {
        Ronda atual = rondas.atual();
        Map<Long, Long> pontos = rondas.pontos(atual.getNumero());
        List<Turma> turmas = new ArrayList<>(em.createQuery("SELECT t FROM Turma t", Turma.class).getResultList());
        turmas.sort(Comparator.<Turma>comparingLong(t -> pontos.getOrDefault(t.getId(), 0L)).reversed()
                .thenComparing(Turma::getNome));
        List<RondasDTO.Posicao> classificacao = new ArrayList<>();
        for (Turma t : turmas) {
            classificacao.add(new RondasDTO.Posicao(classificacao.size() + 1, t.getId(), t.getNome(),
                    pontos.getOrDefault(t.getId(), 0L)));
        }
        List<RondasDTO.Vencedor> vencedores = rondas.terminadas().stream()
                .map(r -> new RondasDTO.Vencedor(r.getNumero(), r.getVencedora().getId(), r.getVencedora().getNome(),
                        r.getPontosVencedora(), r.getInicio(), r.getFim()))
                .toList();
        return new RondasDTO(atual.getNumero(), RondaService.META, atual.getInicio(), classificacao, vencedores);
    }
}
