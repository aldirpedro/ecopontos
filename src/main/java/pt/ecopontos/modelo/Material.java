package pt.ecopontos.modelo;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "MATERIAL")
@NamedQuery(name = "Material.todos", query = "SELECT m FROM Material m ORDER BY m.nome")
public class Material {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 40)
    @Column(nullable = false, unique = true, length = 40)
    private String nome;

    /** Definido pelo professor (US05). */
    @Min(0) @Max(1000)
    @Column(name = "PONTOS_POR_KG")
    private int pontosPorKg;

    /** 1—N Entrega */
    @OneToMany(mappedBy = "material")
    private List<Entrega> entregas = new ArrayList<>();

    public Material() {
    }

    public Material(String nome, int pontosPorKg) {
        this.nome = nome;
        this.pontosPorKg = pontosPorKg;
    }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public int getPontosPorKg() { return pontosPorKg; }
    public void setPontosPorKg(int pontosPorKg) { this.pontosPorKg = pontosPorKg; }
    public List<Entrega> getEntregas() { return entregas; }
}
