# Diagrama entidade-relação — EcoPontos

```mermaid
erDiagram
    TURMA ||--o{ ENTREGA : "1—N"
    MATERIAL ||--o{ ENTREGA : "1—N"
    DELEGADO ||--o{ ENTREGA : "1—N"
    TURMA ||--o{ DELEGADO : "1—N"
    TURMA }o--o{ CRACHA : "N—N (TURMA_CRACHA)"
    UTILIZADOR |o--o| DELEGADO : "conta de login"

    TURMA {
        bigint ID PK
        varchar NOME UK "ex.: 12.ºTDS"
        int ANO
        int PONTOS_TOTAIS "validados + bónus"
        int PONTOS_BONUS "RN3"
        date DATA_ULTIMO_BONUS
    }
    MATERIAL {
        bigint ID PK
        varchar NOME UK
        int PONTOS_POR_KG
    }
    ENTREGA {
        bigint ID PK
        date DATA_ENTREGA
        decimal PESO_KG "0,1 a 50 (RN4)"
        varchar ESTADO "PENDENTE / VALIDADA / REJEITADA"
        int PONTOS_ATRIBUIDOS "preenchido pelo MDB"
        int ANO
        int MES
        bigint TURMA_ID FK
        bigint MATERIAL_ID FK
        bigint DELEGADO_ID FK
    }
    DELEGADO {
        bigint ID PK
        varchar NOME
        varchar EMAIL UK
        bigint TURMA_ID FK
    }
    CRACHA {
        bigint ID PK
        varchar NOME UK
        varchar DESCRICAO
        varchar TIPO_CRITERIO "TOTAL_KG / KG_MATERIAL / PONTOS"
        varchar MATERIAL_CRITERIO
        double LIMITE
    }
    UTILIZADOR {
        bigint ID PK
        varchar EMAIL UK
        varchar PASSWORD_HASH "PBKDF2"
        varchar PAPEL "DELEGADO / PROFESSOR"
        bigint DELEGADO_ID FK
    }
```

As tabelas são criadas pelo JPA (EclipseLink) no deploy, a partir das entidades em
`src/main/java/pt/ecopontos/modelo`.
