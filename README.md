# EcoPontos

Competição de reciclagem entre turmas, com pontos, ranking e crachás.
Projeto integrador da UFCD 10791 (Jakarta EE).

## Equipa

| Nome | Papéis que desempenhou | Contribuições principais |
|------|------------------------|--------------------------|
| Aldir Pedro | Backend | JPA, EJB/CDI, REST, JMS, SOAP, segurança |
| _(nome do colega)_ | _(a preencher)_ | _(a preencher: frontend, servidor…)_ |

## Arquitetura

```
Apresentação (HTML/CSS/JS)  →  API (JAX-RS, SOAP, WebSockets)
        →  Negócio (EJB, CDI, JMS)  →  Persistência (JPA)  →  Base de dados (Java DB/Derby)
```

| Camada | Pacote | Conteúdo |
|--------|--------|----------|
| Persistência | `pt.ecopontos.modelo` | Entidades JPA e consultas JPQL (`@NamedQuery`) |
| Negócio | `pt.ecopontos.servico` | EJB `EntregaService`, `CrachaService`, `MaterialService`, `ConsultaService`, timer `VerificacaoDiaria`, CDI `CalculadoraPontos`, exceção `RegraNegocioException` |
| Mensagens | `pt.ecopontos.jms` | `PontosProdutor` (envia) e `PontosMDB` (Message-Driven Bean) |
| API REST | `pt.ecopontos.rest` | Recursos JAX-RS, DTOs (`pt.ecopontos.dto`) e `ErrosMapper` |
| SOAP | `pt.ecopontos.soap` | `RelatorioWS` (JAX-WS) |
| Tempo real | `pt.ecopontos.websocket` | `RankingEndpoint` (`/ws/ranking`) |
| Segurança | `pt.ecopontos.seguranca` | Jakarta Security (mecanismo + identity store), filtros |
| Frontend | `src/main/webapp` | `index.html`, `login.html`, `delegado.html`, `professor.html` |

## Regras de pontuação

| Material | Pontos por kg |
|----------|---------------|
| Plástico | 10 |
| Papel | 5 |
| Vidro | 8 |
| Pilhas | 50 |

(O professor pode alterar estes valores na área do professor ou em `PUT /api/materiais/{id}`.)

**Bónus (RN3):** +10% dos pontos das últimas 4 semanas, para turmas com entregas validadas em
cada uma dessas 4 semanas seguidas (no máximo uma vez por período de 4 semanas).

**Crachás (RN5), atribuídos automaticamente:**

| Crachá | Critério |
|--------|----------|
| Primeiros 100 kg | ≥ 100 kg recolhidos (todos os materiais) |
| Rei do Vidro | ≥ 50 kg de vidro |
| Guardião das Pilhas | ≥ 5 kg de pilhas |
| Eco-Herói | ≥ 1000 pontos |

## Como executar

Testado com **JDK 25 (compila para Java 21)**, **Maven 3.10** e **Eclipse GlassFish 8.0.5**.

1. Arrancar o servidor e a base de dados do GlassFish (Java DB/Derby, porta 1527):
   ```bash
   asadmin start-domain
   asadmin start-database
   ```
2. Compilar e fazer deploy:
   ```bash
   mvn clean package
   asadmin deploy --force=true target/ecopontos.war
   ```
   As tabelas são criadas automaticamente e, na primeira vez, são carregados dados de demonstração.
   Os dados **ficam guardados** entre reinícios do servidor.
3. Abrir <http://localhost:8080/ecopontos>
4. Utilizadores de teste (palavra-passe `eco123`):
   - Professor: `professor@escola.pt`
   - Delegados: `ana@escola.pt` (12.ºTDS), `bruno@escola.pt` (11.ºTGPSI), `carla@escola.pt` (10.ºTIS), `diogo@escola.pt` (12.ºCT)

> Nota: em cada novo deploy o log pode mostrar um aviso `X0Y32 ... TURMACRACHATURMAID`.
> É o EclipseLink a tentar recriar uma chave estrangeira que já existe: não tem impacto.

## Funcionalidades (user stories)

- [x] US01 Ver ranking das turmas e crachás (público, ao vivo por WebSocket)
- [x] US02 Delegado regista uma entrega (material, peso, data)
- [x] US03 Delegado vê o histórico da turma e o estado de cada entrega
- [x] US04 Professor valida ou rejeita entregas pendentes
- [x] US05 Professor define os pontos por kg de cada material
- [x] US06 Professor vê estatísticas por material e por mês
- [x] US07 Câmara obtém o relatório mensal (SOAP)

## Regras de negócio implementadas

| Regra | Onde está no código |
|-------|---------------------|
| RN1 Só conta depois de validada | Estado `PENDENTE` em `EntregaService.registar`; consultas `Entrega.ranking` / `Entrega.pontosTurma` só somam `VALIDADA` |
| RN2 Pontos = peso × pontos/kg (arredondado) | `CalculadoraPontos.calcularPontos`, chamada por `EntregaService.processarPontos` (a partir do `PontosMDB`) |
| RN3 Bónus 10% por 4 semanas seguidas | `CrachaService.aplicarBonus`, corrido pelo timer `VerificacaoDiaria` (`@Schedule` diário às 01:00) |
| RN4 Peso 0,1–50 kg; máx. 3 entregas/turma/dia | `CalculadoraPontos.validarPeso` / `validarLimiteDiario` + Bean Validation em `Entrega` |
| RN5 Crachás automáticos | `CrachaService.verificarCrachas` (após cada validação e no timer diário) |

## API

Coleção Postman completa: [`docs/postman.json`](docs/postman.json).

| Método | Caminho | Acesso | Resposta |
|--------|---------|--------|----------|
| GET | `/api/estado` | público | 200 |
| GET | `/api/ranking` | público | 200 |
| GET | `/api/crachas` | público | 200 |
| GET | `/api/materiais`, `/api/materiais/{id}` | público | 200 / 404 |
| POST | `/api/materiais` | PROFESSOR | 201 / 400 / 409 |
| PUT | `/api/materiais/{id}` | PROFESSOR | 200 / 400 / 404 |
| DELETE | `/api/materiais/{id}` | PROFESSOR | 204 / 409 |
| GET | `/api/entregas[?estado=PENDENTE]` | DELEGADO (só a sua turma), PROFESSOR (todas) | 200 |
| GET | `/api/entregas/{id}` | DELEGADO (sua turma), PROFESSOR | 200 / 403 / 404 |
| POST | `/api/entregas` | DELEGADO | 201 / 400 / 409 |
| PUT | `/api/entregas/{id}/validar` | PROFESSOR | **202** (pontos calculados depois, via JMS) / 409 |
| PUT | `/api/entregas/{id}/rejeitar` | PROFESSOR | 200 / 409 |
| DELETE | `/api/entregas/{id}` | DELEGADO (pendente, sua turma) | 204 / 403 / 409 |
| GET | `/api/estatisticas` | PROFESSOR | 200 |
| POST | `/api/admin/verificacao-diaria` | PROFESSOR | 200 |
| POST | `/api/auth/login` | público | 200 / 401 |
| GET | `/api/auth/me` | autenticado | 200 / 401 |

Autenticação: cabeçalho `Authorization: Basic …` (no Postman: separador *Authorization → Basic Auth*).
Erros devolvem sempre JSON: `{"status": 409, "erro": "Conflict", "mensagem": "…"}`.

**SOAP:** WSDL em <http://localhost:8080/ecopontos/RelatorioWS?wsdl> (cópia em `docs/RelatorioWS.wsdl`),
operação `relatorioMensal(mes, ano)`; exemplo de pedido em `docs/soap-relatorio-request.xml`.

**WebSocket:** `ws://localhost:8080/ecopontos/ws/ranking` envia o ranking (JSON) ao ligar e sempre que muda.

## Documentação (`docs/`)

- `diagrama-er.md` — diagrama entidade-relação
- `postman.json` — coleção Postman
- `RelatorioWS.wsdl` + `RelatorioWS.xsd` — contrato SOAP
- `soap-relatorio-request.xml` — pedido de exemplo para SoapUI
- `seguranca.md` — checklist de segurança
- `manual-utilizador.md` — manual de utilizador

## Progresso por etapa

| Etapa | Tag | Estado |
|-------|-----|--------|
| 1 Jakarta EE | `etapa-1` | ✅ |
| 2 HTML/CSS/JS | — | parte do colega (a integrar) |
| 3 Servlets/JSP | — | parte do colega (a integrar) |
| 4 JPA | `etapa-4` | ✅ |
| 5 EJB | `etapa-5` | ✅ |
| 6 JAX-RS | `etapa-6` | ✅ |
| 7 JSF/WebSockets | `etapa-8` | WebSocket ✅ · backoffice JSF ❌ (o backoffice está em HTML/JS) |
| 8 JMS | `etapa-8` | ✅ |
| 9 SOAP | `etapa-9` | ✅ |
| 10 Segurança | `etapa-10` | ✅ |

## Uso de IA

Usámos o Claude (Anthropic) como assistente para gerar a estrutura do backend (entidades, EJB,
REST, JMS, SOAP e segurança), as páginas de teste e esta documentação. Revimos o código,
corremos os testes no GlassFish e corrigimos os problemas encontrados, por exemplo:

- conflito de nomes de tipos XML no serviço SOAP (`@XmlType`);
- `id` em falta nas respostas 201 (faltava `em.flush()` com `IDENTITY`);
- envio do ranking por WebSocket depois do commit (evento CDI `AFTER_SUCCESS` + executor gerido).

## Glossário do projeto

| Termo | Significado neste projeto |
|-------|---------------------------|
| Entrega | Registo de material reciclável levado por uma turma |
| Validação | Confirmação, pelo professor, de que a entrega é real |
| Pontos por kg | Valor de cada material, definido pelo professor |
| Ranking | Classificação das turmas pela soma dos pontos validados (+ bónus) |
| Crachá | Distinção atribuída automaticamente quando se cumpre um critério |
| Gamificação | Usar pontos, níveis e prémios para motivar comportamentos |
| Agregação (JPQL) | Consultas com SUM, COUNT e GROUP BY |
| MDB | Componente que calcula os pontos depois da validação |
| DTO | Objeto simples enviado pela API, para não expor as entidades JPA |
| Identity store | Componente do Jakarta Security que verifica email e palavra-passe |
