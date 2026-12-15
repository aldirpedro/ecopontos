package pt.ecopontos.modelo;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "DELEGADO")
public class Delegado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, length = 80)
    private String nome;

    @NotBlank
    @Email
    @Column(nullable = false, unique = true, length = 120)
    private String email;

    /** N—1 Turma */
    @NotNull
    @ManyToOne(optional = false)
    @JoinColumn(name = "TURMA_ID")
    private Turma turma;

    public Delegado() {
    }

    public Delegado(String nome, String email, Turma turma) {
        this.nome = nome;
        this.email = email;
        this.turma = turma;
    }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public Turma getTurma() { return turma; }
    public void setTurma(Turma turma) { this.turma = turma; }
}
