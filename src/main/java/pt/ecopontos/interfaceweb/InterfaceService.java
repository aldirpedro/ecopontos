package pt.ecopontos.interfaceweb;

import jakarta.ejb.Stateless;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import java.util.function.Predicate;
import pt.ecopontos.dto.NovaEntregaDTO;
import pt.ecopontos.modelo.*;
import pt.ecopontos.servico.EntregaService;
import pt.ecopontos.servico.RegraNegocioException;
import pt.ecopontos.servico.RondaService;

/**
 * Adaptador entre os serviços do backend (EntregaService, RondaService) e o contrato
 * da interface React. Não duplica regras de negócio: registar/validar/rejeitar passam
 * pelo EntregaService (RN1–RN5, JMS, WebSocket).
 */
@Stateless
public class InterfaceService {

    /** Meta de cada turma numa ronda: 1000 pontos (ver RondaService). */
    public static final int META = RondaService.META;

    /** Materiais que a interface conhece (cores e ícones em interface/frontend/src/config/materiais.ts). */
    private static final List<String> CODIGOS = List.of("PAPEL", "PLASTICO", "VIDRO", "PILHAS");

    @PersistenceContext(unitName = "ecopontosPU")
    private EntityManager em;

    @Inject
    private EntregaService entregas;

    @Inject
    private RondaService rondas;

    // ------------------------------------------------------------------ utilizador

    public Contrato.Utilizador utilizador(String email) {
        Utilizador u = em.createNamedQuery("Utilizador.porEmail", Utilizador.class)
                .setParameter("email", email).getSingleResult();
        Delegado d = u.getDelegado();
        return new Contrato.Utilizador(String.valueOf(u.getId()), u.getNomeVisivel(), u.getEmail(),
                u.getPapel().name(),
                d != null ? String.valueOf(d.getTurma().getId()) : null,
                d != null ? d.getTurma().getNome() : null);
    }

    // ------------------------------------------------------------------ turmas e materiais

    /** Turmas com os pontos da ronda em curso (a meta é por ronda). */
    public List<Contrato.Turma> turmas() {
        Map<Long, Long> pontos = rondas.pontos(rondas.atual().getNumero());
        Map<Long, String> delegados = new HashMap<>();
        em.createQuery("SELECT d FROM Delegado d", Delegado.class).getResultList()
                .forEach(d -> delegados.put(d.getTurma().getId(), d.getNome()));
        return em.createQuery("SELECT t FROM Turma t ORDER BY t.nome", Turma.class).getResultStream()
                .map(t -> new Contrato.Turma(String.valueOf(t.getId()), t.getNome(), t.getAno() + ".º ano",
                        delegados.get(t.getId()), META, pontos.getOrDefault(t.getId(), 0L)))
                .toList();
    }

    public Contrato.Turma turma(String id) {
        return turmas().stream().filter(t -> t.id().equals(id)).findFirst()
                .orElseThrow(() -> new RegraNegocioException(404, "Turma não encontrada."));
    }

    public List<Contrato.Material> materiais() {
        return em.createNamedQuery("Material.todos", pt.ecopontos.modelo.Material.class).getResultStream()
                .filter(m -> CODIGOS.contains(codigo(m.getNome())))
                .sorted(Comparator.comparingInt(m -> CODIGOS.indexOf(codigo(m.getNome()))))
                .map(m -> new Contrato.Material(codigo(m.getNome()), m.getNome(), "kg", true))
                .toList();
    }

    // ------------------------------------------------------------------ registos

    public Contrato.Pagina<Contrato.Registo> registos(String emailDelegado, String turmaId, String material,
                                                      String estado, String de, String ate, String pesquisa,
                                                      int pagina, int tamanho) {
        Predicate<Entrega> filtro = e -> true;
        if (emailDelegado != null) { // delegado: o servidor impõe a turma dele, ignora o filtro do cliente
            Long minha = em.createNamedQuery("Utilizador.porEmail", Utilizador.class)
                    .setParameter("email", emailDelegado).getSingleResult().getDelegado().getTurma().getId();
            filtro = filtro.and(e -> e.getTurma().getId().equals(minha));
        } else if (vazio(turmaId) == null) {
            // sem filtro de turma
        } else {
            filtro = filtro.and(e -> String.valueOf(e.getTurma().getId()).equals(turmaId));
        }
        if (vazio(material) != null) {
            filtro = filtro.and(e -> codigo(e.getMaterial().getNome()).equals(material));
        }
        if (vazio(estado) != null) {
            filtro = filtro.and(e -> estado(e.getEstado()).equals(estado));
        }
        if (vazio(de) != null) {
            filtro = filtro.and(e -> e.getData().toString().compareTo(de) >= 0);
        }
        if (vazio(ate) != null) {
            filtro = filtro.and(e -> e.getData().toString().compareTo(ate) <= 0);
        }
        List<Contrato.Registo> lista = em.createNamedQuery("Entrega.todas", Entrega.class).getResultStream()
                .filter(filtro)
                .sorted(Comparator.comparing(Entrega::getRegistadaEm,
                        Comparator.nullsLast(Comparator.reverseOrder())).thenComparing(Entrega::getId,
                        Comparator.reverseOrder()))
                .map(InterfaceService::registo)
                .toList();
        if (vazio(pesquisa) != null) {
            String q = pesquisa.toLowerCase(Locale.ROOT);
            lista = lista.stream().filter(r -> Arrays.asList(r.id(), r.turmaNome(), r.delegadoNome(),
                            r.professorNome(), r.material(), r.observacoes()).stream()
                    .anyMatch(c -> c != null && c.toLowerCase(Locale.ROOT).contains(q))).toList();
        }
        int tam = Math.min(100, Math.max(1, tamanho));
        int pag = Math.max(1, pagina);
        int inicio = Math.min(lista.size(), (pag - 1) * tam);
        return new Contrato.Pagina<>(lista.subList(inicio, Math.min(lista.size(), inicio + tam)),
                lista.size(), pag, tam);
    }

    public Contrato.Registo criar(String emailDelegado, Contrato.NovoRegisto novo) {
        if (novo == null || vazio(novo.material()) == null) {
            throw new RegraNegocioException("Selecione um material.");
        }
        if (novo.unidade() != null && !"kg".equals(novo.unidade())) {
            throw new RegraNegocioException("Todos os materiais são registados em kg (pesagem).");
        }
        Long materialId = em.createNamedQuery("Material.todos", pt.ecopontos.modelo.Material.class)
                .getResultStream().filter(m -> codigo(m.getNome()).equals(novo.material()))
                .map(pt.ecopontos.modelo.Material::getId).findFirst()
                .orElseThrow(() -> new RegraNegocioException(404, "Material desconhecido."));
        Long id = entregas.registar(emailDelegado,
                new NovaEntregaDTO(materialId, novo.quantidade(), novo.data(), novo.observacoes())).id();
        return registo(em.find(Entrega.class, id));
    }

    public Contrato.Registo aprovar(String id, String emailProfessor) {
        Long n = numero(id);
        entregas.validar(n, emailProfessor);
        return registo(em.find(Entrega.class, n));
    }

    public Contrato.Registo rejeitar(String id, String emailProfessor, String motivo) {
        if (vazio(motivo) == null) {
            throw new RegraNegocioException("Indique o motivo da rejeição.");
        }
        Long n = numero(id);
        entregas.rejeitar(n, emailProfessor, motivo);
        return registo(em.find(Entrega.class, n));
    }

    // ------------------------------------------------------------------ ranking e estatísticas

    /**
     * Classificação da ronda em curso (os pontos voltam a 0 em cada ronda), com a posição antes
     * da última entrega pontuada (animação ▲▼) e os vencedores das rondas anteriores.
     * A classificação geral, desde o início, continua em /api/ranking.
     */
    public Contrato.Ranking ranking() {
        int ronda = rondas.atual().getNumero();
        Map<Long, Long> pontos = rondas.pontos(ronda);
        List<Turma> turmas = em.createQuery("SELECT t FROM Turma t", Turma.class).getResultList();

        Map<Long, LocalDateTime> ultima = new HashMap<>();
        Entrega maisRecente = null;
        for (Entrega e : rondas.entregas(ronda)) {
            LocalDateTime quando = decisao(e);
            ultima.merge(e.getTurma().getId(), quando, (a, b) -> a.isAfter(b) ? a : b);
            if (maisRecente == null || quando.isAfter(decisao(maisRecente))) {
                maisRecente = e;
            }
        }
        Map<Long, Long> antes = new HashMap<>();
        turmas.forEach(t -> antes.put(t.getId(), pontos.getOrDefault(t.getId(), 0L)));
        if (maisRecente != null) {
            antes.merge(maisRecente.getTurma().getId(), -(long) maisRecente.getPontosAtribuidos(), Long::sum);
        }
        List<Turma> agora = ordenar(turmas, t -> pontos.getOrDefault(t.getId(), 0L));
        List<Turma> anterior = ordenar(turmas, t -> antes.get(t.getId()));

        List<Contrato.EntradaRanking> entradas = new ArrayList<>();
        for (int i = 0; i < agora.size(); i++) {
            Turma t = agora.get(i);
            entradas.add(new Contrato.EntradaRanking(i + 1, String.valueOf(t.getId()), t.getNome(),
                    pontos.getOrDefault(t.getId(), 0L), META, anterior.indexOf(t) + 1, antes.get(t.getId()),
                    ultima.containsKey(t.getId()) ? iso(ultima.get(t.getId())) : null));
        }
        List<Contrato.Vencedor> vencedores = rondas.terminadas().stream()
                .map(r -> new Contrato.Vencedor(r.getNumero(), String.valueOf(r.getVencedora().getId()),
                        r.getVencedora().getNome(), r.getPontosVencedora(), iso(r.getFim())))
                .toList();
        LocalDateTime atualizado = maisRecente != null ? decisao(maisRecente)
                : rondas.atual().getInicio();
        return new Contrato.Ranking(entradas, iso(atualizado), ronda, vencedores);
    }

    private static List<Turma> ordenar(List<Turma> turmas, java.util.function.ToLongFunction<Turma> pontos) {
        List<Turma> l = new ArrayList<>(turmas);
        l.sort(Comparator.comparingLong(pontos).reversed().thenComparing(Turma::getNome));
        return l;
    }

    public Contrato.Resumo resumo() {
        List<Entrega> todas = em.createNamedQuery("Entrega.todas", Entrega.class).getResultList();
        long totalPontos = rondas.pontos(rondas.atual().getNumero()).values().stream().mapToLong(Long::longValue).sum();
        List<Contrato.TotalMaterial> porMaterial = materiais().stream()
                .map(m -> new Contrato.TotalMaterial(m.id(), "kg",
                        somaKg(todas, m.id(), EstadoEntrega.VALIDADA), somaKg(todas, m.id(), EstadoEntrega.PENDENTE)))
                .toList();
        return new Contrato.Resumo(totalPontos, todas.size(),
                conta(todas, EstadoEntrega.PENDENTE), conta(todas, EstadoEntrega.VALIDADA),
                conta(todas, EstadoEntrega.REJEITADA),
                em.createQuery("SELECT COUNT(t) FROM Turma t", Long.class).getSingleResult().intValue(),
                porMaterial);
    }

    /** Pontos acumulados de cada turma, na ronda em curso, no fim de cada um dos últimos {@code dias} dias. */
    public List<Contrato.PontoEvolucao> evolucao(int dias) {
        int n = Math.min(90, Math.max(1, dias));
        List<Entrega> daRonda = rondas.entregas(rondas.atual().getNumero());
        List<Turma> turmas = em.createQuery("SELECT t FROM Turma t", Turma.class).getResultList();
        List<Contrato.PontoEvolucao> pontos = new ArrayList<>();
        LocalDate hoje = LocalDate.now();
        for (int i = n - 1; i >= 0; i--) {
            LocalDate dia = hoje.minusDays(i);
            Map<String, Long> valores = new LinkedHashMap<>();
            for (Turma t : turmas) {
                valores.put(String.valueOf(t.getId()), daRonda.stream()
                        .filter(e -> e.getTurma().getId().equals(t.getId()) && !decisao(e).toLocalDate().isAfter(dia))
                        .mapToLong(Entrega::getPontosAtribuidos).sum());
            }
            pontos.add(new Contrato.PontoEvolucao(dia.toString(), valores));
        }
        return pontos;
    }

    // ------------------------------------------------------------------ conversões

    static Contrato.Registo registo(Entrega e) {
        return new Contrato.Registo(String.valueOf(e.getId()), String.valueOf(e.getTurma().getId()),
                e.getTurma().getNome(), codigo(e.getMaterial().getNome()), e.getPesoKg(), "kg",
                e.getData().toString(), e.getRegistadaEm() != null ? iso(e.getRegistadaEm()) : e.getData() + "T00:00:00Z",
                e.getObservacoes(), estado(e.getEstado()), e.getDelegado().getNome(),
                e.getDecididaPor() != null || e.getEstado() == EstadoEntrega.PENDENTE ? e.getDecididaPor() : "Professor(a)",
                e.getDecididaEm() != null ? iso(e.getDecididaEm()) : null, e.getMotivoRejeicao(),
                e.getEstado() == EstadoEntrega.VALIDADA ? e.getPontosAtribuidos() : null,
                e.getEstado() == EstadoEntrega.VALIDADA ? e.getRonda() : null);
    }

    static String estado(EstadoEntrega e) {
        return switch (e) {
            case PENDENTE -> "PENDENTE";
            case VALIDADA -> "APROVADO";
            case REJEITADA -> "REJEITADO";
        };
    }

    /** "Plástico" → "PLASTICO" (código usado pela interface). */
    static String codigo(String nome) {
        String semAcentos = Normalizer.normalize(nome, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return semAcentos.trim().split("\\s+")[0].toUpperCase(Locale.ROOT);
    }

    private static LocalDateTime decisao(Entrega e) {
        return e.getDecididaEm() != null ? e.getDecididaEm() : e.getData().atTime(12, 0);
    }

    private static String iso(LocalDateTime t) {
        return t.atZone(ZoneId.systemDefault()).toOffsetDateTime().toString();
    }

    private static BigDecimal somaKg(List<Entrega> todas, String codigo, EstadoEntrega estado) {
        return todas.stream().filter(e -> e.getEstado() == estado && codigo(e.getMaterial().getNome()).equals(codigo))
                .map(Entrega::getPesoKg).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private static long conta(List<Entrega> todas, EstadoEntrega estado) {
        return todas.stream().filter(e -> e.getEstado() == estado).count();
    }

    private static Long numero(String id) {
        try {
            return Long.valueOf(id);
        } catch (NumberFormatException e) {
            throw new RegraNegocioException(404, "Registo não encontrado.");
        }
    }

    private static String vazio(String s) {
        return s == null || s.isBlank() ? null : s;
    }
}
