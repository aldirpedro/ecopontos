package pt.ecopontos.modelo;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Ronda da competição. Só há uma ronda aberta (fim = null). Quando uma turma chega à meta
 * (RondaService.META pontos ganhos nessa ronda), a ronda fecha com essa turma como vencedora
 * e abre-se a seguinte: todas as turmas recomeçam do 0. O histórico das entregas não se perde.
 */
@Entity
@Table(name = "RONDA")
@NamedQueries({
    @NamedQuery(name = "Ronda.aberta", query = "SELECT r FROM Ronda r WHERE r.fim IS NULL ORDER BY r.numero DESC"),
    @NamedQuery(name = "Ronda.terminadas",
            query = "SELECT r FROM Ronda r WHERE r.fim IS NOT NULL ORDER BY r.numero DESC"),
    @NamedQuery(name = "Ronda.contar", query = "SELECT COUNT(r) FROM Ronda r")
})
public class Ronda {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private int numero;

    @Column(nullable = false)
    private LocalDateTime inicio;

    private LocalDateTime fim;

    /** N—1 Turma: a turma que chegou primeiro à meta. */
    @ManyToOne
    @JoinColumn(name = "VENCEDORA_ID")
    private Turma vencedora;

    @Column(name = "PONTOS_VENCEDORA")
    private Integer pontosVencedora;

    /** Bloqueio otimista: duas validações em paralelo não fecham a mesma ronda duas vezes. */
    @Version
    private int versao;

    protected Ronda() {
    }

    public Ronda(int numero, LocalDateTime inicio) {
        this.numero = numero;
        this.inicio = inicio;
    }

    public void fechar(Turma vencedora, int pontos, LocalDateTime quando) {
        this.vencedora = vencedora;
        this.pontosVencedora = pontos;
        this.fim = quando;
    }

    public Long getId() { return id; }
    public int getNumero() { return numero; }
    public LocalDateTime getInicio() { return inicio; }
    public LocalDateTime getFim() { return fim; }
    public Turma getVencedora() { return vencedora; }
    public Integer getPontosVencedora() { return pontosVencedora; }
}
