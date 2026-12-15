package pt.ecopontos.modelo;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "TURMA")
@NamedQuery(name = "Turma.todas", query = "SELECT t FROM Turma t ORDER BY t.nome")
public class Turma {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 30)
    @Column(nullable = false, unique = true, length = 30)
    private String nome;

    @Min(1) @Max(12)
    private int ano;

    /** Pontos de entregas validadas + bónus (atualizado em segundo plano pelo MDB). */
    @Column(name = "PONTOS_TOTAIS")
    private int pontosTotais;

    /** Pontos de bónus acumulados (RN3). */
    @Column(name = "PONTOS_BONUS")
    private int pontosBonus;

    /** Data do último bónus RN3, para não o dar duas vezes pelas mesmas semanas. */
    @Column(name = "DATA_ULTIMO_BONUS")
    private LocalDate dataUltimoBonus;

    /** 1—N Entrega */
    @OneToMany(mappedBy = "turma")
    private List<Entrega> entregas = new ArrayList<>();

    /** N—N Cracha (lado dono da relação: tabela TURMA_CRACHA) */
    @ManyToMany
    @JoinTable(name = "TURMA_CRACHA",
            joinColumns = @JoinColumn(name = "TURMA_ID"),
            inverseJoinColumns = @JoinColumn(name = "CRACHA_ID"))
    private Set<Cracha> crachas = new HashSet<>();

    public Turma() {
    }

    public Turma(String nome, int ano) {
        this.nome = nome;
        this.ano = ano;
    }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public int getAno() { return ano; }
    public void setAno(int ano) { this.ano = ano; }
    public int getPontosTotais() { return pontosTotais; }
    public void setPontosTotais(int pontosTotais) { this.pontosTotais = pontosTotais; }
    public int getPontosBonus() { return pontosBonus; }
    public void setPontosBonus(int pontosBonus) { this.pontosBonus = pontosBonus; }
    public LocalDate getDataUltimoBonus() { return dataUltimoBonus; }
    public void setDataUltimoBonus(LocalDate dataUltimoBonus) { this.dataUltimoBonus = dataUltimoBonus; }
    public List<Entrega> getEntregas() { return entregas; }
    public Set<Cracha> getCrachas() { return crachas; }
}
