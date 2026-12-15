package pt.ecopontos.modelo;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "CRACHA")
@NamedQuery(name = "Cracha.todos", query = "SELECT c FROM Cracha c ORDER BY c.nome")
public class Cracha {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, unique = true, length = 60)
    private String nome;

    @Column(length = 255)
    private String descricao;

    /** Critério de atribuição automática (RN5): tipo + material (opcional) + limite. */
    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "TIPO_CRITERIO", length = 20)
    private TipoCriterio tipoCriterio;

    /** Só para KG_MATERIAL (ex.: "Vidro"). */
    @Column(name = "MATERIAL_CRITERIO", length = 40)
    private String materialCriterio;

    @Positive
    private double limite;

    /** N—N Turma (lado inverso) */
    @ManyToMany(mappedBy = "crachas")
    private Set<Turma> turmas = new HashSet<>();

    public Cracha() {
    }

    public Cracha(String nome, String descricao, TipoCriterio tipo, String material, double limite) {
        this.nome = nome;
        this.descricao = descricao;
        this.tipoCriterio = tipo;
        this.materialCriterio = material;
        this.limite = limite;
    }

    /** Texto legível do critério, ex.: "≥ 50 kg de Vidro". */
    public String getCriterio() {
        return switch (tipoCriterio) {
            case TOTAL_KG -> "≥ " + fmt(limite) + " kg recolhidos";
            case KG_MATERIAL -> "≥ " + fmt(limite) + " kg de " + materialCriterio;
            case PONTOS -> "≥ " + fmt(limite) + " pontos";
        };
    }

    private static String fmt(double v) {
        return v == Math.floor(v) ? String.valueOf((long) v) : String.valueOf(v);
    }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public TipoCriterio getTipoCriterio() { return tipoCriterio; }
    public void setTipoCriterio(TipoCriterio tipoCriterio) { this.tipoCriterio = tipoCriterio; }
    public String getMaterialCriterio() { return materialCriterio; }
    public void setMaterialCriterio(String materialCriterio) { this.materialCriterio = materialCriterio; }
    public double getLimite() { return limite; }
    public void setLimite(double limite) { this.limite = limite; }
    public Set<Turma> getTurmas() { return turmas; }
}
