# Resumo dos tópicos — o que eu entendi

Aldir Pedro · EcoPontos · UFCD 10791

Este documento resume os temas que o meu colega Miguel me passou, por ordem: o que cada um é,
para que serve e onde está no EcoPontos. Os caminhos dos ficheiros são relativos a
`src/main/java/pt/ecopontos/`.

| Tema | Numa frase | Onde está |
|------|------------|-----------|
| Persistência com JPA | Trabalho com objetos Java e o JPA gera o SQL e guarda tudo na base de dados. | `modelo/`, `META-INF/persistence.xml` |
| Regras de negócio com POJOs, EJB e CDI | As regras ficam no servidor, em classes próprias, e o contentor trata das transações e da injeção. | `servico/` |
| Serviços REST com JAX-RS | O frontend fala com o servidor por HTTP e JSON. | `rest/`, `interfaceweb/`, `dto/` |
| Mensagens assíncronas com JMS | Uma tarefa demorada vai para uma fila e é feita em segundo plano. | `jms/` |
| Serviços SOAP com JAX-WS | Outro sistema (a câmara) pede um relatório com um contrato XML fixo (WSDL). | `soap/` |
| Segurança em aplicações web | Saber quem é o utilizador, o que pode fazer, e proteger os dados. | `seguranca/`, `docs/seguranca.md` |

---

## 1. Persistência com JPA

**O problema.** Sem base de dados, tudo o que estava em memória desaparecia quando o servidor
reiniciava. Escrever SQL à mão para cada classe é repetitivo e dá erros.

**O que entendi.** O JPA (Jakarta Persistence) faz o **mapeamento objeto-relacional (ORM)**:
cada classe anotada com `@Entity` passa a ser uma tabela e cada objeto passa a ser uma linha.
Eu trabalho com objetos (`em.persist(entrega)`, `em.find(Turma.class, id)`) e o JPA, através do
EclipseLink no GlassFish, gera os `INSERT`, `SELECT` e `UPDATE`.

- **Entidades:** `Turma`, `Material`, `Delegado`, `Entrega`, `Cracha` e `Utilizador` (pasta `modelo/`).
- **Relações:**
  - `Entrega` → `Turma`, `Material` e `Delegado` são **muitos-para-um** (`@ManyToOne`): muitas entregas pertencem à mesma turma;
  - `Turma` ↔ `Cracha` é **muitos-para-muitos** (`@ManyToMany`, tabela `TURMA_CRACHA`);
  - `Utilizador` → `Delegado` é **um-para-um** (`@OneToOne`).
- **`persistence.xml`:** define a unidade `ecopontosPU`, que usa a base de dados do GlassFish
  (`java:comp/DefaultDataSource`, Java DB/Derby). Com `create-or-extend-tables`, as tabelas são criadas
  sozinhas no deploy e acrescentam-se colunas novas quando mudo uma entidade.
- **JPQL:** é parecido com SQL mas usa classes e atributos em vez de tabelas. As consultas ficam com
  nome (`@NamedQuery`) na própria entidade. A mais importante é o ranking: soma os pontos das
  entregas **validadas** de cada turma.

```java
@NamedQuery(name = "Entrega.ranking",
    query = "SELECT t.id, t.nome, ..., COALESCE(SUM(e.pontosAtribuidos), 0) ... "
          + "FROM Turma t LEFT JOIN t.entregas e ON e.estado = ...VALIDADA "
          + "GROUP BY t.id, ... ORDER BY ... DESC, t.nome")
```

O `LEFT JOIN` faz com que uma turma sem entregas apareça na mesma, com 0 pontos.

- **Validação:** com Bean Validation, o peso tem de estar entre 0,1 e 50 kg (`@DecimalMin` / `@DecimalMax` em `Entrega`).
- **`@PrePersist`:** antes de gravar, a entrega preenche sozinha o ano e o mês, que o relatório usa.

**Como confirmei:** reiniciei o GlassFish e os dados continuavam lá.

---

## 2. Regras de negócio com POJOs, EJB e CDI

**O que entendi.** As regras do jogo não devem estar no frontend, onde qualquer pessoa as pode
mudar. Ficam no servidor, separadas em três tipos de componentes:

- **POJO / CDI:** uma classe Java simples. `CalculadoraPontos` é `@ApplicationScoped`, existe uma só
  instância e é injetada com `@Inject` onde for precisa. Só faz contas e não sabe nada de base de dados.
  ```java
  public int calcularPontos(BigDecimal pesoKg, int pontosPorKg) {
      return pesoKg.multiply(BigDecimal.valueOf(pontosPorKg))
                   .setScale(0, RoundingMode.HALF_UP).intValueExact();   // RN2
  }
  ```
- **EJB `@Stateless`** (`EntregaService`, `CrachaService`, `MaterialService`, `ConsultaService`):
  cada método corre numa **transação**. Se der erro a meio, nada fica gravado (rollback). A
  `RegraNegocioException` tem `@ApplicationException(rollback = true)` e leva o código HTTP certo
  (400, 403, 404 ou 409).
- **EJB `@Singleton`:**
  - `DadosIniciais`, com `@Startup`, carrega os dados de demonstração no arranque;
  - `RondaService` gere as **rondas**: a primeira turma a ganhar 1000 pontos numa ronda vence-a e
    todas recomeçam do 0. A ronda fecha dentro da mesma transação que soma os pontos;
  - `VerificacaoDiaria` tem um **timer** `@Schedule(hour = "1")` que todos os dias à 01:00 aplica o bónus e verifica os crachás.
- **Eventos CDI:** quando o ranking muda, o serviço lança um evento `RankingAlterado`. O
  `RankingNotificador` recebe-o só depois de a transação terminar bem
  (`@Observes(during = AFTER_SUCCESS)`) e avisa os browsers por WebSocket.

Regras do enunciado e onde estão:

| Regra | Onde |
|-------|------|
| RN1: só conta depois de validada | `EntregaService.registar` grava como `PENDENTE`; o ranking só soma `VALIDADA` |
| RN2: pontos = kg × pontos por kg | `CalculadoraPontos.calcularPontos` |
| RN3: bónus de 10% por 4 semanas seguidas | `CrachaService.aplicarBonus` + timer diário |
| RN4: 0,1–50 kg e no máximo 3 entregas por turma por dia | `CalculadoraPontos.validarPeso` / `validarLimiteDiario` |
| RN5: crachás automáticos | `CrachaService.verificarCrachas` |
| Rondas: meta de 1000 pontos por ronda | `RondaService.pontosAtribuidos` (entidade `Ronda`, coluna `ENTREGA.RONDA`) |

---

## 3. Serviços REST com JAX-RS

**O que entendi.** REST é a forma de o frontend falar com o servidor por **HTTP**: cada recurso tem
um endereço (`/api/entregas`) e o **método** HTTP diz a ação.

| Método | Ação |
|--------|------|
| `GET` | ler |
| `POST` | criar |
| `PUT` | alterar |
| `DELETE` | apagar |

Os dados vão em **JSON**. O código de resposta diz o resultado:

| Código | Significado |
|--------|-------------|
| 200 | ok |
| 201 | criado |
| 202 | aceite, termina depois |
| 204 | sem conteúdo |
| 400 | dados inválidos |
| 401 | sem login |
| 403 | sem permissão |
| 404 | não existe |
| 409 | conflito |

- `RestApplication` tem `@ApplicationPath("/api")`, e cada classe com `@Path` é um recurso.
- Exemplo: registar uma entrega devolve **201 Created** com o endereço da entrega nova.
  ```java
  @POST
  @RolesAllowed("DELEGADO")
  public Response registar(NovaEntregaDTO pedido, @Context UriInfo uri) {
      EntregaDTO criada = entregas.registar(utilizador(), pedido);
      return Response.created(uri.getAbsolutePathBuilder().path(String.valueOf(criada.id())).build())...
  ```
- **DTOs** (`dto/`) são `record`s simples. A API nunca devolve as entidades JPA diretamente, para não
  expor campos internos (como o hash da palavra-passe) nem criar ciclos no JSON.
- **`ErrosMapper`** apanha qualquer exceção e devolve sempre JSON em português
  (`{"status":409,"erro":"Conflict","mensagem":"..."}`), sem stack trace.
- **Validar devolve 202:** a entrega fica validada logo, mas os pontos são calculados uns segundos
  depois pelo JMS (tema 4).
- **Ligação ao frontend do Miguel:** a interface dele pedia endereços com outros nomes
  (`/registos`, `/aprovar`…). Criei `/api/app` (`interfaceweb/`), que traduz esses pedidos para os
  mesmos serviços EJB, sem repetir regras.
- Para testar há a coleção Postman em `docs/postman.json`.

---

## 4. Mensagens assíncronas com JMS

**O que entendi.** Nem tudo tem de ser feito enquanto o utilizador espera. Com o JMS (Jakarta
Messaging), uma parte do programa (o **produtor**) põe uma mensagem numa **fila**, e outra parte
(o **consumidor**) trata-a mais tarde, em segundo plano. Se o consumidor estiver ocupado, a
mensagem espera na fila e não se perde.

No EcoPontos:

1. A professora valida uma entrega. O `EntregaService.validar` muda o estado e chama o
   `PontosProdutor`, que envia o id da entrega para a fila `EntregasValidadas`.
   ```java
   @Inject private JMSContext jms;
   @Resource(lookup = PontosMDB.FILA) private Queue fila;
   ```
   O envio faz parte da transação: só sai se a validação for mesmo gravada.
2. A resposta HTTP volta logo (**202 Accepted**).
3. O **`PontosMDB`** (Message-Driven Bean) está sempre à escuta da fila. Quando chega a mensagem, chama
   `EntregaService.processarPontos`, que calcula os pontos (RN2), atualiza o total, verifica os
   crachás (RN5) e avisa os browsers.
   ```java
   @JMSDestinationDefinition(name = "java:app/jms/EntregasValidadas",
                             interfaceName = "jakarta.jms.Queue", destinationName = "EntregasValidadas")
   @MessageDriven(activationConfig = { @ActivationConfigProperty(
       propertyName = "destinationLookup", propertyValue = "java:app/jms/EntregasValidadas") ... })
   public class PontosMDB implements MessageListener { ... }
   ```
- A fila é criada pela própria aplicação no deploy (`@JMSDestinationDefinition`), por isso não é
  preciso configurá-la à mão no GlassFish.
- `processarPontos` é **idempotente**: se a mesma mensagem chegar duas vezes, os pontos não contam a dobrar.
- O MDB espera 2 segundos de propósito, para se ver na demonstração que o cálculo é assíncrono.
- Várias mensagens podem ser processadas **ao mesmo tempo**. Por isso, antes de somar pontos, o
  `processarPontos` bloqueia na base de dados a linha da ronda aberta (`LockModeType.PESSIMISTIC_WRITE`,
  um `SELECT ... FOR UPDATE`). O segundo MDB espera que o primeiro termine e já vê os pontos dele, por
  isso uma ronda nunca fecha duas vezes. Tem de ser o **primeiro** bloqueio da transação: quando estava
  no fim, dois MDB ficavam à espera um do outro (*deadlock*, erro 40001 do Derby). Testei com duas
  turmas a passar a meta ao mesmo tempo.
- Se o processamento falhar, a transação é desfeita e o JMS **volta a entregar** a mensagem. Vi isto
  acontecer no teste: o pool de ligações do GlassFish falhou na 1.ª tentativa e os pontos contaram
  uma só vez na 2.ª.

**Como confirmei:** valido uma entrega e a resposta vem sem pontos. Uns segundos depois a entrega já
tem pontos e o ranking atualiza sozinho.

---

## 5. Serviços SOAP com JAX-WS

**O que entendi.** SOAP é outra forma de serviços web, mais antiga e mais formal que REST: as
mensagens são **XML** e existe um contrato, o **WSDL**, que diz exatamente que operações há e que
dados levam. É usado quando outro sistema precisa de um contrato fixo, como no nosso caso a câmara
municipal, que quer o relatório mensal.

- `RelatorioWS` é uma classe com `@WebService`. O JAX-WS (Metro, incluído no GlassFish) gera o WSDL sozinho.
  ```java
  @WebMethod(operationName = "relatorioMensal")
  @WebResult(name = "relatorio")
  public RelatorioMensal relatorioMensal(@WebParam(name = "mes") int mes,
                                         @WebParam(name = "ano") int ano) { ... }
  ```
- A resposta é convertida em XML pelo JAXB. Tive de usar `@XmlType(name = "dadosRelatorio")`, porque
  o nome do tipo de dados chocava com o nome da operação e o deploy falhava.
- Devolve os kg recolhidos por material nesse mês e os totais (vem de uma consulta JPQL com `GROUP BY`).
- WSDL: <http://localhost:8080/ecopontos/RelatorioWS?wsdl> (cópia em `docs/RelatorioWS.wsdl`). Há um
  pedido de exemplo para o SoapUI em `docs/soap-relatorio-request.xml`.
- Um mês inválido (ex.: 13) devolve um **SOAP Fault**, que é a forma de erro do SOAP.

| | REST | SOAP |
|---|------|------|
| Formato | JSON (normalmente) | XML |
| Contrato | Opcional | WSDL obrigatório |
| Uso no projeto | Interface web | Sistema externo (câmara) |

---

## 6. Segurança em aplicações web

**O que entendi.** Há três perguntas:

- **Autenticação:** quem és?
- **Autorização:** o que podes fazer?
- **Proteção dos dados:** o que acontece se alguém tentar abusar?

A regra principal é que **o servidor nunca confia no frontend**: esconder um botão não chega, a
verificação tem de estar na API.

- **Jakarta Security:**
  - `EcoAuthMechanism` lê o cabeçalho `Authorization`. As páginas simples usam *Basic* e a interface do Miguel usa um *Bearer token*;
  - `EcoIdentityStore` confirma o email e a palavra-passe na base de dados.
- **Palavras-passe com hash PBKDF2** (`Pbkdf2PasswordHash`): nunca ficam em claro na base de dados.
- **Dois papéis**, `DELEGADO` e `PROFESSOR`. Cada recurso REST tem `@RolesAllowed` ou `@PermitAll`.
  O `AutorizacaoFilter` devolve **401** sem login e **403** sem o papel certo. Um recurso sem
  anotação fica fechado por defeito.
- **Regras por dono:** um delegado só regista e vê entregas da **sua** turma. A turma vem da conta
  com login, nunca do que o browser envia.
- **Token da interface React:** depois do login o browser guarda só um token aleatório (256 bits), nunca a
  palavra-passe. O servidor guarda-o em memória, ele expira em 8 horas e é apagado no logout (`SessoesApp`).
- **Contra ataques comuns:**
  - **SQL injection:** só uso JPQL com parâmetros (`:email`), nunca concateno texto;
  - **XSS:** o JavaScript usa `textContent` e não `innerHTML`, e o React escapa o texto sozinho;
  - **cabeçalhos de segurança:** `Content-Security-Policy`, `X-Frame-Options: DENY` e `nosniff` (`CabecalhosSegurancaFilter`);
  - **login:** a mensagem de erro é genérica e não diz se o email existe.
- Checklist completa em [`docs/seguranca.md`](seguranca.md).

**Limitações que sei explicar:**

- Em produção é obrigatório **HTTPS**, porque sem ele o token e a palavra-passe viajam em claro.
- O serviço SOAP é público.
- As contas de teste usam `eco123`.

---

## 7. Como as duas partes se ligam

```
Browser (interface React do Miguel, /ecopontos/app/)
   │  HTTP + JSON, Authorization: Bearer <token>        ▲ WebSocket /ws/ranking
   ▼                                                     │ "o ranking mudou"
JAX-RS  /api/app  (InterfaceResource)  ──►  EJB  EntregaService / ConsultaService
                                               │                 │
                                          JMS (fila) ──► PontosMDB (calcula pontos)
                                               │
                                          JPA ──► Base de dados (Derby)
Câmara ──SOAP/XML──► RelatorioWS ──► ConsultaService
```

Exemplo completo:

1. A delegada regista 12,5 kg de papel na interface, com `POST /api/app/registos`.
2. O EJB valida as regras (RN4) e o JPA grava a entrega como `PENDENTE`.
3. O WebSocket avisa e o registo aparece no painel da professora sem recarregar.
4. A professora aprova, e a mensagem JMS segue para a fila.
5. O MDB calcula 12,5 × 5 = 62,5, que arredonda para **63 pontos**.
6. O ranking atualiza-se sozinho em todos os browsers.
