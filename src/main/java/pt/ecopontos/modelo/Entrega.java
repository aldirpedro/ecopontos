package pt.ecopontos.modelo;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "ENTREGA")
@NamedQueries({
    @NamedQuery(name = "Entrega.porTurma",
            query = "SELECT e FROM Entrega e WHERE e.turma.id = :turmaId ORDER BY e.data DESC, e.id DESC"),
    @NamedQuery(name = "Entrega.porEstado",
            query = "SELECT e FROM Entrega e WHERE e.estado = :estado ORDER BY e.data, e.id"),
    @NamedQuery(name = "Entrega.todas",
            query = "SELECT e FROM Entrega e ORDER BY e.data DESC, e.id DESC"),
    // RN4: quantas entregas a turma já registou nesse dia (todas, incluindo rejeitadas)
    // Rondas: pontos ganhos por cada turma numa ronda (só entregas validadas e já pontuadas)
    @NamedQuery(name = "Entrega.pontosRonda",
            query = "SELECT e.turma.id, SUM(e.pontosAtribuidos) FROM Entrega e "
                  + "WHERE e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA AND e.ronda = :ronda "
                  + "GROUP BY e.turma.id"),
    @NamedQuery(name = "Entrega.porRonda",
            query = "SELECT e FROM Entrega e WHERE e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA "
                  + "AND e.ronda = :ronda"),
    @NamedQuery(name = "Entrega.contarPorTurmaEDia",
            query = "SELECT COUNT(e) FROM Entrega e WHERE e.turma.id = :turmaId AND e.data = :data"),

    // ---- Consultas de agregação (SUM, COUNT, GROUP BY) ----

    // Ranking (RN1): só entram entregas VALIDADAS; soma-se o bónus RN3 da turma.
    @NamedQuery(name = "Entrega.ranking",
            query = "SELECT t.id, t.nome, t.ano, t.pontosBonus, COALESCE(SUM(e.pontosAtribuidos), 0), COALESCE(SUM(e.pesoKg), 0) "
                  + "FROM Turma t LEFT JOIN t.entregas e ON e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA "
                  + "GROUP BY t.id, t.nome, t.ano, t.pontosBonus "
                  + "ORDER BY COALESCE(SUM(e.pontosAtribuidos), 0) + t.pontosBonus DESC, t.nome"),
    // Estatísticas por material (US06)
    @NamedQuery(name = "Entrega.estatisticasPorMaterial",
            query = "SELECT m.nome, COUNT(e), COALESCE(SUM(e.pesoKg), 0), COALESCE(SUM(e.pontosAtribuidos), 0) "
                  + "FROM Material m LEFT JOIN m.entregas e ON e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA "
                  + "GROUP BY m.nome ORDER BY m.nome"),
    // Estatísticas por mês (US06)
    @NamedQuery(name = "Entrega.estatisticasPorMes",
            query = "SELECT e.ano, e.mes, COUNT(e), SUM(e.pesoKg), COALESCE(SUM(e.pontosAtribuidos), 0) "
                  + "FROM Entrega e WHERE e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA "
                  + "GROUP BY e.ano, e.mes ORDER BY e.ano, e.mes"),
    // Relatório mensal para a câmara (US07 / SOAP): kg por material num mês
    @NamedQuery(name = "Entrega.relatorioMensal",
            query = "SELECT m.nome, COUNT(e), COALESCE(SUM(e.pesoKg), 0) "
                  + "FROM Material m LEFT JOIN m.entregas e ON e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA "
                  + "AND e.ano = :ano AND e.mes = :mes "
                  + "GROUP BY m.nome ORDER BY m.nome"),
    // Crachás (RN5): kg validados de uma turma, total e por material
    @NamedQuery(name = "Entrega.kgTurma",
            query = "SELECT COALESCE(SUM(e.pesoKg), 0) FROM Entrega e "
                  + "WHERE e.turma.id = :turmaId AND e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA"),
    @NamedQuery(name = "Entrega.kgTurmaMaterial",
            query = "SELECT COALESCE(SUM(e.pesoKg), 0) FROM Entrega e "
                  + "WHERE e.turma.id = :turmaId AND e.material.nome = :material "
                  + "AND e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA"),
    @NamedQuery(name = "Entrega.pontosTurma",
            query = "SELECT COALESCE(SUM(e.pontosAtribuidos), 0) FROM Entrega e "
                  + "WHERE e.turma.id = :turmaId AND e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA"),
    // Bónus (RN3): entregas validadas de uma turma num intervalo de datas
    @NamedQuery(name = "Entrega.validadasTurmaEntre",
            query = "SELECT e FROM Entrega e WHERE e.turma.id = :turmaId "
                  + "AND e.estado = pt.ecopontos.modelo.EstadoEntrega.VALIDADA "
                  + "AND e.data BETWEEN :inicio AND :fim")
})
public class Entrega {

    public static final BigDecimal PESO_MINIMO = new BigDecimal("0.1");
    public static final BigDecimal PESO_MAXIMO = new BigDecimal("50");

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @Column(name = "DATA_ENTREGA", nullable = false)
    private LocalDate data;

    /** RN4: entre 0,1 kg e 50 kg. */
    @NotNull
    @DecimalMin("0.1") @DecimalMax("50.0")
    @Column(name = "PESO_KG", precision = 6, scale = 2, nullable = false)
    private BigDecimal pesoKg;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(length = 10, nullable = false)
    private EstadoEntrega estado = EstadoEntrega.PENDENTE;

    /** RN1/RN2: só preenchido depois de validada (calculado pelo MDB). */
    @Column(name = "PONTOS_ATRIBUIDOS")
    private Integer pontosAtribuidos;

    /** Número da ronda em que os pontos contaram (preenchido quando os pontos são calculados). */
    @Column(name = "RONDA")
    private Integer ronda;

    /** Ano e mês guardados à parte para as agregações GROUP BY (estatísticas e relatório). */
    @Column(name = "ANO")
    private int ano;
    @Column(name = "MES")
    private int mes;

    @Column(name = "REGISTADA_EM")
    private LocalDateTime registadaEm;

    @Column(name = "DECIDIDA_EM")
    private LocalDateTime decididaEm;

    /** Nome de quem validou ou rejeitou (professor). */
    @Column(name = "DECIDIDA_POR", length = 80)
    private String decididaPor;

    /** Observações do delegado (opcional). */
    @Size(max = 255)
    @Column(length = 255)
    private String observacoes;

    /** Motivo indicado pelo professor quando rejeita. */
    @Size(max = 255)
    @Column(name = "MOTIVO_REJEICAO", length = 255)
    private String motivoRejeicao;

    /** N—1 Turma */
    @NotNull
    @ManyToOne(optional = false)
    @JoinColumn(name = "TURMA_ID")
    private Turma turma;

    /** N—1 Material */
    @NotNull
    @ManyToOne(optional = false)
    @JoinColumn(name = "MATERIAL_ID")
    private Material material;

    /** N—1 Delegado */
    @NotNull
    @ManyToOne(optional = false)
    @JoinColumn(name = "DELEGADO_ID")
    private Delegado delegado;

    @PrePersist
    @PreUpdate
    void preencherCampos() {
        if (registadaEm == null) {
            registadaEm = LocalDateTime.now();
        }
        if (data != null) {
            ano = data.getYear();
            mes = data.getMonthValue();
        }
    }

    public Long getId() { return id; }
    public LocalDate getData() { return data; }
    public void setData(LocalDate data) { this.data = data; }
    public BigDecimal getPesoKg() { return pesoKg; }
    public void setPesoKg(BigDecimal pesoKg) { this.pesoKg = pesoKg; }
    public EstadoEntrega getEstado() { return estado; }
    public void setEstado(EstadoEntrega estado) { this.estado = estado; }
    public Integer getRonda() { return ronda; }
    public void setRonda(Integer ronda) { this.ronda = ronda; }
    public Integer getPontosAtribuidos() { return pontosAtribuidos; }
    public void setPontosAtribuidos(Integer pontosAtribuidos) { this.pontosAtribuidos = pontosAtribuidos; }
    public int getAno() { return ano; }
    public int getMes() { return mes; }
    public LocalDateTime getRegistadaEm() { return registadaEm; }
    public LocalDateTime getDecididaEm() { return decididaEm; }
    public void setDecididaEm(LocalDateTime decididaEm) { this.decididaEm = decididaEm; }
    public String getDecididaPor() { return decididaPor; }
    public void setDecididaPor(String decididaPor) { this.decididaPor = decididaPor; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public String getMotivoRejeicao() { return motivoRejeicao; }
    public void setMotivoRejeicao(String motivoRejeicao) { this.motivoRejeicao = motivoRejeicao; }
    public Turma getTurma() { return turma; }
    public void setTurma(Turma turma) { this.turma = turma; }
    public Material getMaterial() { return material; }
    public void setMaterial(Material material) { this.material = material; }
    public Delegado getDelegado() { return delegado; }
    public void setDelegado(Delegado delegado) { this.delegado = delegado; }
}
