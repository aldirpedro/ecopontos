# Eco Pontos 🌱 — Interface web

> **Integrado no projeto EcoPontos** (ver o [README principal](../README.md)). Com o backend no
> GlassFish, esta interface está em `http://localhost:8080/ecopontos/app/` (modo API, gerada com
> `npm run build:glassfish`). Os comandos abaixo correm-se dentro de `interface/frontend`.

Plataforma escolar de incentivo à reciclagem: quatro turmas competem pela recolha de papel,
plástico, vidro e pilhas. Frontend em **React + TypeScript + Vite**, preparado para o backend
**Java 25 / Jakarta EE 11 / GlassFish 8 / PostgreSQL 18**.

> Esta pasta foi criada sem acesso ao repositório partilhado. Para integrar: copiar `frontend/` e `docs/`
> para o repositório, numa branch própria (ex.: `feature/interface`), e abrir um pull request.

## Executar
**Forma mais fácil:** com o Node.js instalado, dar duplo clique em `INICIAR-WINDOWS.bat` (Windows) ou `INICIAR-MAC.command` (Mac). Abre sozinho em http://localhost:5173.

Manualmente:
Requisitos: Node.js 20+.
```bash
cd frontend
npm install
cp .env.example .env     # por omissão usa o modo de demonstração
npm run dev              # http://localhost:5173
```
Outros comandos: `npm run build` (gera `dist/`), `npm test` (testes das regras), `npm run preview`.

### Contas de demonstração (palavra-passe `demo123`)
| Perfil | Email |
|---|---|
| Delegada 12.º A | delegado.12a@demo.pt |
| Delegado 12.º B / 12.º C / 12.º D | delegado.12b@demo.pt · delegado.12c@demo.pt · delegado.12d@demo.pt |
| Professora (única) | professor@demo.pt |

Os dados de demonstração são fictícios, ficam no `localStorage` do navegador e podem ser repostos
no botão "Repor dados". Abrir dois separadores (delegado + professor) mostra a atualização em tempo real.

## Testes
- `npm test`: 17 testes das regras (pontos, permissões, ranking, rondas, contas).
- `npm run e2e`: teste de ponta a ponta num browser real com as 4 turmas, a professora, o ranking e as rondas
  (correr antes `npm run build` e `npx vite preview --port 4173` noutro terminal).

## Publicar no GitHub Pages (automático)
O ficheiro `.github/workflows/deploy.yml` corre os testes, gera o site e publica-o no GitHub Pages a cada `push` para `main`.
No GitHub: *Settings → Pages → Source: GitHub Actions*. O site fica em `https://<utilizador>.github.io/<repositório>/`.

## Publicar no Vercel
- **Mac:** duplo clique em `PUBLICAR-VERCEL-MAC.command` (na 1.ª vez pede login no Vercel e algumas perguntas — basta carregar Enter).
- **Ou pelo GitHub:** enviar o projeto para um repositório, em vercel.com → *Add New → Project* importar o repositório e escolher **Root Directory = `frontend`**.

## Ligar ao backend
1. Implementar os endpoints de `docs/ENDPOINTS.md` (ou ajustar os serviços em `src/services/`).
2. No `.env`: `VITE_DATA_MODE=api` e `VITE_API_BASE_URL=...`.
3. Opcional: `VITE_WS_URL` quando o WebSocket existir.
4. Para servir pelo GlassFish: `npm run build` e copiar `dist/*` para `src/main/webapp/` do projeto Maven
   (o router usa `#/`, por isso não é preciso configurar reescritas de URL).

Nunca colocar credenciais do PostgreSQL ou segredos no frontend.

## Estrutura
```
frontend/src/
  components/  Navbar, Sidebar, MaterialCard, RankingPodium, RankingTable, ProgressCard,
               StatusBadge, RegistrationForm, ValidationTable, DashboardStats, Modal, Graficos…
  layouts/     PublicLayout, AppLayout
  pages/       Home, Login, Dashboard, DelegadoDashboard, NovoRegisto, Validacao, Ranking, Historico
  services/    apiClient, authService, turmaService, materialService, registoService,
               rankingService, validacaoService, realtimeService
  demo/        dadosDemo + backendDemo (separados da integração real)
  config/      env, materiais, imagens, pontuacao (valores de EXEMPLO)
  context/ hooks/ utils/ types/ styles/ __tests__/
```

## Páginas
| Rota | Perfil | Conteúdo |
|---|---|---|
| `#/` | público | Banner, como funciona, 4 materiais, pódio, impacto |
| `#/login` | público | Login com mostrar/ocultar palavra-passe, erros, carregamento, redirecionamento por perfil |
| `#/ranking` | público* | Pódio Top 3 + classificação completa das 4 turmas |
| `#/painel` | ambos | Totais, pódio, progresso das 4 turmas, materiais por unidade, evolução, atividade |
| `#/minha-turma` | delegado | Meta, posição, pendentes, recolha por categoria, registos recentes |
| `#/registar` | delegado | Formulário com unidade automática, validação e confirmação |
| `#/validacao` | professor | Pendentes, filtros, detalhes, aprovar/rejeitar com motivo |
| `#/historico` | ambos | Tabela com pesquisa, filtros e paginação (delegado só vê a sua turma) |

## Fotografias
Os servidores de imagens não estavam acessíveis no ambiente de desenvolvimento, por isso a interface
usa ilustrações SVG próprias com a indicação "Fotografia sugerida". Para usar fotografias reais
(Unsplash/Pexels ou da escola, com autorização), colocá-las em `public/imagens/` e preencher
`src/config/imagens.ts`.

## Concluído
- Todas as 8 páginas, responsivas (computador, tablet, telemóvel), em português de Portugal.
- Pódio com exatamente 3 lugares; 4.ª turma na classificação e no seu cartão de progresso.
- Estados PENDENTE/APROVADO/REJEITADO com texto + ícone; cores de material sempre com nome e ícone.
- Barra de progresso limitada a 100% com percentagem real visível.
- Estados de carregamento, erro e vazio; navegação por teclado, foco visível, diálogos acessíveis, `prefers-reduced-motion`.
- Prevenção de submissões duplicadas e confirmação de ações importantes.
- Camada de serviços REST + modo demonstração separado; estrutura WebSocket com recurso a consulta periódica.
- 10 testes automáticos das regras (meta, validação, pontos contados uma vez, permissões).

## Novidades
- **Cores do progresso (0–100%)**: verde = meta concluída, amarelo = em curso, vermelho = ainda não começou (sempre com texto e ícone).
- **Ranking ao vivo estilo Kahoot**: as turmas trocam de lugar com animação, ▲▼ mostram quantos lugares subiram/desceram, aviso de "Nova liderança" e de turmas paradas há 7+ dias. Um líder que deixa de contribuir pode ser ultrapassado e cair até 3.º.
  Para ver na demo: entrar como professora → Validação → aprovar os registos da 12.º B e da 12.º C → abrir o Ranking.
- **Registo com o email da escola** (Escola Profissional do Fundão): página "Criar conta" que só aceita o domínio da escola (`VITE_DOMINIO_ESCOLA`) e página "Contas da escola" onde os professores aprovam ou recusam os pedidos.
- **Rondas**: o ranking começa com todas as turmas a 0. A primeira turma a atingir a meta ganha a ronda, fica no quadro "Vencedores das rondas" e todas as turmas voltam a 0 para a ronda seguinte. Os registos antigos ficam no histórico.
  Para ver na demo: entrar como delegada da 12.º A → registar 100 kg de papel → entrar como professora → aprovar.

## ⚠️ Antes de a escola usar a sério
Este site funciona hoje em **modo demonstração**: os dados ficam guardados **em cada browser** (localStorage).
Isto quer dizer que o que um delegado regista no telemóvel dele **não aparece** no computador da professora.
Para a competição real é preciso ligar o frontend a um servidor com base de dados
(o backend Java/Jakarta EE + PostgreSQL previsto, ver `docs/ENDPOINTS.md`) e pôr `VITE_DATA_MODE=api`.
Até lá, serve para apresentar, testar e treinar num único computador.

## Pendente / decisões da equipa
- Implementar os endpoints no backend (ver `docs/ENDPOINTS.md`) e a autenticação real.
- Valores de conversão em pontos (atuais são **exemplo**), critérios de desempate, metas, visibilidade do ranking.
- Formato das mensagens WebSocket.
- Fotografias licenciadas.
- Domínio de email exato da escola; quem aprova professores. (Já implementado: 4 delegados, um por turma.)
