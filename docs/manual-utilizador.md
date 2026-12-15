# Manual de utilizador — EcoPontos

Endereço da interface principal (React, feita pelo Miguel): <http://localhost:8080/ecopontos/app/>

- **Visitante:** página inicial e **Ranking** (pódio, classificação, atualização em tempo real).
- **Delegado** (ex.: `ana@escola.pt` / `eco123`): *A minha turma* (meta de 1000 pontos, posição,
  registos), *Registar material* (material, kg, data e observações) e *Histórico* (só a sua turma).
- **Professor** (`professor@escola.pt` / `eco123`): *Validação* (aprovar ou rejeitar com motivo),
  *Painel geral* (totais, gráficos, evolução) e *Histórico* de todas as turmas.

Os pontos de um registo aprovado aparecem alguns segundos depois (são calculados em segundo plano).

As páginas simples abaixo (usadas para testar a API) continuam em <http://localhost:8080/ecopontos>.

## Visitante (sem login)
1. Abra a página inicial: vê o **ranking das turmas** (🥇🥈🥉 para os 3 primeiros), os pontos,
   os kg recolhidos e os **crachás** de cada turma.
2. A indicação **● ao vivo** mostra que a página está ligada por WebSocket: quando um professor
   valida uma entrega, o ranking atualiza-se sozinho (alguns segundos depois).

## Delegado de turma
1. Clique em **Entrar** e use o seu email e palavra-passe (ex.: `ana@escola.pt` / `eco123`).
2. Em **Registar entrega** escolha o material, o peso (0,1 a 50 kg) e a data, e clique em **Registar**.
   - Só pode registar até 3 entregas por dia para a sua turma.
   - A entrega fica **PENDENTE** e só conta para o ranking depois de validada.
3. Em **Histórico da turma** vê todas as entregas e o estado (PENDENTE / VALIDADA / REJEITADA)
   e os pontos. Pode apagar uma entrega enquanto estiver pendente.

## Professor
1. Entre com `professor@escola.pt` / `eco123`.
2. **Entregas pendentes**: clique em **Validar** ou **Rejeitar**. Ao validar, os pontos
   (peso × pontos por kg) são calculados em segundo plano e o ranking público atualiza-se.
3. **Materiais e pontos por kg**: altere o valor e clique **Guardar**, ou adicione um material novo.
4. **Estatísticas**: kg, entregas e pontos por material e por mês.
5. **Correr verificação diária agora**: aplica já o bónus de 10% (4 semanas seguidas) e os crachás.
   Esta verificação também corre sozinha todos os dias à 01:00.

## Câmara municipal (sistema externo)
Relatório mensal por SOAP: WSDL em <http://localhost:8080/ecopontos/RelatorioWS?wsdl>,
operação `relatorioMensal(mes, ano)`. Exemplo de pedido em `docs/soap-relatorio-request.xml`.
