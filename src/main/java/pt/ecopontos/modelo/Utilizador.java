package pt.ecopontos.modelo;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * Conta de acesso (login). A palavra-passe NUNCA é guardada em claro:
 * guarda-se o hash PBKDF2 gerado pelo Jakarta Security.
 */
@Entity
@Table(name = "UTILIZADOR")
@NamedQuery(name = "Utilizador.porEmail", query = "SELECT u FROM Utilizador u WHERE u.email = :email")
public class Utilizador {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Email
    @Column(nullable = false, unique = true, length = 120)
    private String email;

    @NotBlank
    @Column(name = "PASSWORD_HASH", nullable = false, length = 255)
    private String passwordHash;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(length = 10, nullable = false)
    private Papel papel;

    /** Nome a mostrar (professores; para delegados usa-se o nome do Delegado). */
    @Column(length = 80)
    private String nome;

    /** Só para DELEGADO: liga a conta ao delegado (e, por ele, à turma). */
    @OneToOne
    @JoinColumn(name = "DELEGADO_ID")
    private Delegado delegado;

    public Utilizador() {
    }

    public Utilizador(String email, String passwordHash, Papel papel, Delegado delegado) {
        this.email = email;
        this.passwordHash = passwordHash;
        this.papel = papel;
        this.delegado = delegado;
    }

    public String getNomeVisivel() {
        if (delegado != null) {
            return delegado.getNome();
        }
        return nome != null && !nome.isBlank() ? nome : "Professor(a)";
    }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public Papel getPapel() { return papel; }
    public Delegado getDelegado() { return delegado; }
}
