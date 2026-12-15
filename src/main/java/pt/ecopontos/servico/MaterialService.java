package pt.ecopontos.servico;

import jakarta.ejb.Stateless;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.List;
import pt.ecopontos.dto.MaterialDTO;
import pt.ecopontos.modelo.Material;

/** CRUD de materiais e pontos por kg (US05). */
@Stateless
public class MaterialService {

    @PersistenceContext(unitName = "ecopontosPU")
    private EntityManager em;

    public List<MaterialDTO> listar() {
        return em.createNamedQuery("Material.todos", Material.class)
                .getResultStream().map(MaterialDTO::de).toList();
    }

    public MaterialDTO obter(Long id) {
        return MaterialDTO.de(material(id));
    }

    public MaterialDTO criar(MaterialDTO dto) {
        validar(dto);
        boolean existe = !em.createQuery("SELECT m FROM Material m WHERE LOWER(m.nome) = LOWER(:n)", Material.class)
                .setParameter("n", dto.nome().trim()).getResultList().isEmpty();
        if (existe) {
            throw new RegraNegocioException(409, "Já existe um material com o nome " + dto.nome());
        }
        Material m = new Material(dto.nome().trim(), dto.pontosPorKg());
        em.persist(m);
        em.flush(); // gera o id
        return MaterialDTO.de(m);
    }

    /** O professor altera os pontos por kg. Só afeta entregas validadas a partir de agora. */
    public MaterialDTO atualizar(Long id, MaterialDTO dto) {
        validar(dto);
        Material m = material(id);
        m.setNome(dto.nome().trim());
        m.setPontosPorKg(dto.pontosPorKg());
        return MaterialDTO.de(m);
    }

    public void eliminar(Long id) {
        Material m = material(id);
        Long usadas = em.createQuery("SELECT COUNT(e) FROM Entrega e WHERE e.material.id = :id", Long.class)
                .setParameter("id", id).getSingleResult();
        if (usadas > 0) {
            throw new RegraNegocioException(409, "O material tem " + usadas + " entregas e não pode ser apagado.");
        }
        em.remove(m);
    }

    private void validar(MaterialDTO dto) {
        if (dto == null || dto.nome() == null || dto.nome().isBlank()) {
            throw new RegraNegocioException("O nome do material é obrigatório.");
        }
        if (dto.pontosPorKg() < 0 || dto.pontosPorKg() > 1000) {
            throw new RegraNegocioException("Os pontos por kg têm de estar entre 0 e 1000.");
        }
    }

    private Material material(Long id) {
        Material m = em.find(Material.class, id);
        if (m == null) {
            throw new RegraNegocioException(404, "Material inexistente: " + id);
        }
        return m;
    }
}
