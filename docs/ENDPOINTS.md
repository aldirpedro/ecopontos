# Eco Pontos — Endpoints necessários (PROPOSTA)

> ⚠ **Nenhum destes endpoints foi encontrado no backend.** Esta sessão não teve acesso ao repositório
> partilhado, por isso este é o contrato que o frontend espera. Deve ser revisto em conjunto e
> ajustado (nomes, campos, códigos) antes da implementação em Jakarta EE (JAX-RS).
> O endpoint de teste `/meu-projeto-jakarta/api/ola` **não** é a API do Eco Pontos.

URL base configurável em `VITE_API_BASE_URL` (ex.: `http://localhost:8080/eco-pontos/api`).
Todas as respostas em JSON. O frontend envia `credentials: 'include'` (cookie de sessão) e, se o
login devolver `token`, o cabeçalho `Authorization: Bearer <token>`.

| Estado | Método | Caminho | Perfil | Descrição |
|---|---|---|---|---|
| ❌ por implementar | POST | `/auth/login` | público | `{email, palavraPasse}` → `{utilizador, token?}` |
| ❌ | POST | `/auth/logout` | autenticado | Termina a sessão |
| ❌ | GET | `/auth/me` | autenticado | Devolve o `Utilizador` da sessão |
| ❌ | GET | `/turmas` | autenticado | Lista de `Turma` (com `pontos` calculados no servidor) |
| ❌ | GET | `/turmas/{id}` | autenticado | Uma turma |
| ❌ (opcional) | GET | `/materiais` | autenticado | Configuração de materiais/unidades (se faltar usa-se a local) |
| ❌ | GET | `/registos?turmaId&material&estado&de&ate&pesquisa&pagina&tamanho` | autenticado | `Pagina<Registo>`. **Delegado: o servidor filtra pela sua turma.** |
| ❌ | POST | `/registos` | DELEGADO | `{material, quantidade, unidade, data, observacoes?}` → `Registo` PENDENTE. Turma/delegado vêm da sessão. |
| ❌ | POST | `/registos/{id}/aprovar` | PROFESSOR | → `Registo` APROVADO com `pontos`. 409 se já validado. |
| ❌ | POST | `/registos/{id}/rejeitar` | PROFESSOR | `{motivo}` → `Registo` REJEITADO. 409 se já validado. |
| ❌ | GET | `/ranking` | a definir (público?) | `{entradas: EntradaRanking[], atualizadoEm, ronda, vencedores: Vencedor[]}` já ordenado; pontos só da ronda atual. Quando o líder atinge a meta numa aprovação, o servidor regista o vencedor, incrementa `ronda` e todas as turmas voltam a 0 |
| ❌ | GET | `/estatisticas/resumo` | autenticado | `Resumo` (totais por estado e por material/unidade) |
| ❌ | GET | `/estatisticas/evolucao?dias=14` | autenticado | `PontoEvolucao[]` (pontos acumulados por turma por dia) |
| ❌ | WS | `VITE_WS_URL` (ex.: `/ws/eventos`) | autenticado | Evento após criar/validar registo |

Os tipos JSON estão em `frontend/src/types/index.ts`.

## Regras que o backend TEM de garantir
- Delegado não aprova/rejeita (403) nem vê/altera outras turmas.
- Validar apenas registos `PENDENTE` (transação + bloqueio / versão otimista) → cada registo conta **uma única vez**.
- Pontos calculados no servidor a partir da configuração de conversão; o frontend apenas apresenta.
- `quantidade > 0`; inteiros para `un`; unidade compatível com o material.
- Erros: código HTTP correto e corpo `{ "mensagem": "texto para o utilizador" }`, sem stack traces.
- CORS (se o frontend for servido noutra origem): permitir a origem do frontend com `Access-Control-Allow-Credentials: true`.

## WebSocket
Formato das mensagens **por definir**. O frontend atual trata qualquer mensagem como
"dados alterados" e volta a pedir os dados por REST (`src/services/realtimeService.ts`).
Sem `VITE_WS_URL`, usa consulta periódica (`VITE_POLL_INTERVAL_MS`).

## Contas da escola (registo com email institucional)
| Estado | Método | Caminho | Perfil | Descrição |
|---|---|---|---|---|
| ❌ | POST | `/auth/registo` | público | `{nome, email, palavraPasse, perfil, turmaId?}` → `PedidoRegisto` PENDENTE. **Rejeitar emails fora do domínio da escola.** Guardar a palavra-passe com hash (ex.: PBKDF2/bcrypt). |
| ❌ | GET | `/utilizadores/pedidos` | PROFESSOR | Lista de `PedidoRegisto` |
| ❌ | POST | `/utilizadores/pedidos/{id}/aprovar` | PROFESSOR | Ativa a conta com o perfil pedido |
| ❌ | POST | `/utilizadores/pedidos/{id}/recusar` | PROFESSOR | Recusa o pedido |

Decisões pendentes: domínio exato da escola; quem pode aprovar professores (direção?); um único delegado por turma.
