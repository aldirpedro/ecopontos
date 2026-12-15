package pt.ecopontos.servico;

import jakarta.ejb.Stateless;
import jakarta.enterprise.event.Event;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.logging.Logger;
import pt.ecopontos.dto.EntregaDTO;
import pt.ecopontos.dto.NovaEntregaDTO;
import pt.ecopontos.jms.PontosProdutor;
import pt.ecopontos.modelo.*;
import pt.ecopontos.websocket.RankingAlterado;

/**
 * Regras de negócio das entregas (EJB sem estado, transacional).
 * RN1 – só conta para o ranking depois de validada
 * RN2 – pontos = peso × pontos/kg (arredondado)
 * RN4 – peso entre 0,1 e 50 kg; máx. 3 entregas/turma/dia
 */
@Stateless
public class EntregaService {

    private static final Logger LOG = Logger.getLogger(EntregaService.class.getName());

    @PersistenceContext(unitName = "ecopontosPU")
    private EntityManager em;

    @Inject
    private CalculadoraPontos calculadora;

    @Inject
    private CrachaService crachaService;

    @Inject
    private PontosProdutor pontosProdutor;

    @Inject
    private RondaService rondas;

    @Inject
    private Event<RankingAlterado> rankingAlterado;

    // ------------------------------------------------------------------ US02

    /** Regista uma entrega PENDENTE para a turma do delegado autenticado. */
    public EntregaDTO registar(String emailDelegado, NovaEntregaDTO pedido) {
        Delegado delegado = delegadoDe(emailDelegado);
        if (pedido == null || pedido.materialId() == null) {
            throw new RegraNegocioException("O material é obrigatório.");
        }
        Material material = em.find(Material.class, pedido.materialId());
        if (material == null) {
            throw new RegraNegocioException(404, "Material inexistente: " + pedido.materialId());
        }
        LocalDate data = pedido.data() != null ? pedido.data() : LocalDate.now();
        if (data.isAfter(LocalDate.now())) {
            throw new RegraNegocioException("A data da entrega não pode ser no futuro.");
        }

        calculadora.validarPeso(pedido.pesoKg());                                   // RN4 (peso)
        long nesseDia = em.createNamedQuery("Entrega.contarPorTurmaEDia", Long.class)
                .setParameter("turmaId", delegado.getTurma().getId())
                .setParameter("data", data)
                .getSingleResult();
        calculadora.validarLimiteDiario(nesseDia);                                  // RN4 (3/dia)

        Entrega e = new Entrega();
        e.setData(data);
        e.setPesoKg(pedido.pesoKg());
        e.setMaterial(material);
        e.setDelegado(delegado);
        e.setTurma(delegado.getTurma());   // a turma vem do servidor, nunca do cliente
        e.setEstado(EstadoEntrega.PENDENTE); // RN1: ainda não conta para o ranking
        if (pedido.observacoes() != null && !pedido.observacoes().isBlank()) {
            String obs = pedido.observacoes().trim();
            e.setObservacoes(obs.length() > 255 ? obs.substring(0, 255) : obs);
        }
        em.persist(e);
        em.flush(); // gera o id (IDENTITY) para a resposta 201 + Location
        rankingAlterado.fire(new RankingAlterado(e.getTurma().getId())); // avisa os browsers
        return EntregaDTO.de(e);
    }

    // ------------------------------------------------------------------ US03

    public List<EntregaDTO> historicoDoDelegado(String emailDelegado) {
        Delegado d = delegadoDe(emailDelegado);
        return em.createNamedQuery("Entrega.porTurma", Entrega.class)
                .setParameter("turmaId", d.getTurma().getId())
                .getResultStream().map(EntregaDTO::de).toList();
    }

    public List<EntregaDTO> listar(EstadoEntrega estado) {
        var q = estado == null
                ? em.createNamedQuery("Entrega.todas", Entrega.class)
                : em.createNamedQuery("Entrega.porEstado", Entrega.class).setParameter("estado", estado);
        return q.getResultStream().map(EntregaDTO::de).toList();
    }

    public EntregaDTO obter(Long id) {
        return EntregaDTO.de(entrega(id));
    }

    /** Um delegado só pode ver entregas da sua turma. */
    public void verificarAcessoDelegado(String emailDelegado, Long entregaId) {
        if (!entrega(entregaId).getTurma().getId().equals(delegadoDe(emailDelegado).getTurma().getId())) {
            throw new RegraNegocioException(403, "Esta entrega não é da sua turma.");
        }
    }

    // ------------------------------------------------------------------ US04

    /**
     * RN1: o professor valida. A resposta é imediata; os pontos (RN2) são
     * calculados em segundo plano pelo MDB que recebe a mensagem JMS.
     */
    public EntregaDTO validar(Long id, String emailProfessor) {
        Entrega e = pendente(id);
        e.setEstado(EstadoEntrega.VALIDADA);
        e.setDecididaEm(LocalDateTime.now());
        e.setDecididaPor(nomeDe(emailProfessor));
        pontosProdutor.entregaValidada(e.getId()); // enviada só após o commit
        return EntregaDTO.de(e);
    }

    public EntregaDTO rejeitar(Long id, String emailProfessor, String motivo) {
        Entrega e = pendente(id);
        e.setEstado(EstadoEntrega.REJEITADA);
        e.setDecididaEm(LocalDateTime.now());
        e.setDecididaPor(nomeDe(emailProfessor));
        e.setPontosAtribuidos(0);
        if (motivo != null && !motivo.isBlank()) {
            String m = motivo.trim();
            e.setMotivoRejeicao(m.length() > 255 ? m.substring(0, 255) : m);
        }
        rankingAlterado.fire(new RankingAlterado(e.getTurma().getId()));
        return EntregaDTO.de(e);
    }

    /** O delegado pode apagar uma entrega da sua turma enquanto estiver PENDENTE. */
    public void eliminar(String emailDelegado, Long id) {
        verificarAcessoDelegado(emailDelegado, id);
        Entrega e = pendente(id);
        Long turmaId = e.getTurma().getId();
        em.remove(e);
        rankingAlterado.fire(new RankingAlterado(turmaId));
    }

    /**
     * RN2: calcula os pontos de uma entrega validada, atualiza o total
     * da turma e verifica crachás (RN5). Chamado pelo MDB (PontosMDB).
     */
    public void processarPontos(Long entregaId) {
        // Primeiro bloqueia a ronda em curso e só depois lê/escreve entregas e turmas: todos os
        // MDB pedem os bloqueios pela mesma ordem, por isso nunca ficam à espera uns dos outros.
        Ronda ronda = rondas.bloquearAtual();
        Entrega e = entrega(entregaId);
        if (e.getEstado() != EstadoEntrega.VALIDADA || e.getPontosAtribuidos() != null) {
            return; // nada a fazer (ou já processada: a operação é idempotente)
        }
        int pontos = calculadora.calcularPontos(e.getPesoKg(), e.getMaterial().getPontosPorKg());
        e.setPontosAtribuidos(pontos);
        em.flush();
        crachaService.recalcularTotal(e.getTurma());
        crachaService.verificarCrachas(e.getTurma());
        rondas.pontosAtribuidos(e, ronda);    // conta para a ronda em curso; pode fechá-la
        rankingAlterado.fire(new RankingAlterado(e.getTurma().getId())); // WebSocket após o commit
        LOG.info(() -> "Entrega " + entregaId + " validada: +" + pontos + " pontos para " + e.getTurma().getNome());
    }

    // ------------------------------------------------------------------ auxiliares

    private Entrega entrega(Long id) {
        Entrega e = em.find(Entrega.class, id);
        if (e == null) {
            throw new RegraNegocioException(404, "Entrega inexistente: " + id);
        }
        return e;
    }

    private Entrega pendente(Long id) {
        Entrega e = entrega(id);
        if (e.getEstado() != EstadoEntrega.PENDENTE) {
            throw new RegraNegocioException(409, "A entrega " + id + " já está " + e.getEstado() + ".");
        }
        return e;
    }

    /** Nome a mostrar de quem decidiu (o professor não tem entidade Delegado). */
    private String nomeDe(String email) {
        if (email == null) {
            return null;
        }
        List<Utilizador> u = em.createNamedQuery("Utilizador.porEmail", Utilizador.class)
                .setParameter("email", email).getResultList();
        if (u.isEmpty()) {
            return email;
        }
        return u.get(0).getDelegado() != null ? u.get(0).getDelegado().getNome() : u.get(0).getNomeVisivel();
    }

    private Delegado delegadoDe(String email) {
        List<Utilizador> u = em.createNamedQuery("Utilizador.porEmail", Utilizador.class)
                .setParameter("email", email).getResultList();
        if (u.isEmpty() || u.get(0).getDelegado() == null) {
            throw new RegraNegocioException(403, "Só um delegado de turma pode fazer esta operação.");
        }
        return u.get(0).getDelegado();
    }
}
