# Checklist de segurança — EcoPontos

| # | Item | Como está feito | Onde |
|---|------|-----------------|------|
| 1 | Login com 2 papéis | Jakarta Security: `EcoAuthMechanism` + `EcoIdentityStore`; papéis `DELEGADO` e `PROFESSOR` | `seguranca/` |
| 2 | Palavras-passe nunca em claro | Hash PBKDF2 (`Pbkdf2PasswordHash`) na tabela `UTILIZADOR` | `DadosIniciais`, `EcoIdentityStore` |
| 3 | Autorização no servidor (não só no frontend) | `@RolesAllowed` / `@PermitAll` em cada recurso REST, verificados por `AutorizacaoFilter` (401 sem login, 403 sem papel) | `rest/`, `AutorizacaoFilter` |
| 4 | Fechado por defeito | Um recurso sem anotação exige login | `AutorizacaoFilter` |
| 5 | Um delegado só regista para a sua turma | A turma vem da conta autenticada, nunca do pedido | `EntregaService.registar` |
| 6 | Um delegado só vê/apaga entregas da sua turma | `verificarAcessoDelegado` → 403 | `EntregaService` |
| 7 | Ranking público só de leitura | `/api/ranking`, `/api/crachas` e `/api/rondas` só têm `GET` (POST → 405) | `RankingResource`, `RondaResource` |
| 8 | Validação de dados no servidor | Bean Validation nas entidades + regras RN4 no `EntregaService`/`CalculadoraPontos` | `modelo/`, `servico/` |
| 9 | Sem SQL injection | Só JPQL com parâmetros (`:turmaId`, `:email`…), nunca concatenação | `modelo/*` (`@NamedQuery`) |
| 10 | Sem XSS no frontend | O JavaScript usa `textContent`/`createElement`, nunca `innerHTML` com dados | `webapp/js/` |
| 11 | Cabeçalhos de segurança | `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` | `CabecalhosSegurancaFilter` |
| 12 | Erros sem detalhes internos | `ErrosMapper` devolve JSON com mensagem; o stack trace só vai para o log do servidor | `rest/ErrosMapper` |
| 13 | Mensagem de login genérica | "Email ou palavra-passe inválidos." (não diz qual falhou) e verifica um hash mesmo quando o email não existe | `EcoIdentityStore` |
| 14 | Cookie de sessão protegido | `http-only`, só por cookie | `web.xml` |
| 15 | Serviço SOAP sem dados pessoais | Devolve só totais por material | `RelatorioWS` |
| 16 | Sessões da interface React sem palavra-passe no browser | Depois do login o browser só guarda um token aleatório de 256 bits (`Authorization: Bearer`); o servidor guarda-o em memória, expira em 8 h e é apagado no logout | `SessoesApp`, `EcoAuthMechanism`, `InterfaceResource` |
| 17 | A interface não decide permissões | Aprovar/rejeitar, a turma do registo e o filtro "só a minha turma" são impostos no servidor (`/api/app`), mesmo que o cliente envie outra turma | `InterfaceService`, `InterfaceResource` |

## Limitações conhecidas (a referir na defesa)

- As páginas simples usam HTTP Basic (o browser guarda o token em `sessionStorage`).
  A interface React usa um token aleatório, mas que também viaja em claro sem HTTPS. Em produção é
  **obrigatório HTTPS**; em `localhost` usa-se HTTP só para desenvolvimento.
- O serviço SOAP é público (pensado para a câmara). Em produção deveria ter autenticação
  (ex.: WS-Security ou um utilizador próprio).
- A CSP permite estilos de `fonts.googleapis.com` e fontes de `fonts.gstatic.com` (tipos de letra da interface).
- As contas de teste usam a palavra-passe `eco123`: mudar antes de uso real.
