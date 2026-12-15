/* Teste de ponta a ponta (browser real) da competição com as 4 turmas.
 * Uso:  npm run build && npx vite preview --port 4173   (noutro terminal)
 *       node e2e/competicao.e2e.cjs [url]
 * Usa o modo demonstração: todos os separadores partilham os dados (localStorage). */
const { chromium } = require('playwright');

const URL = (process.argv[2] || 'http://localhost:4173/') + '#';
const TURMAS = {
  '12.º A': { email: 'delegado.12a@demo.pt', material: 'PAPEL', qtd: '40', pts: 400 },
  '12.º B': { email: 'delegado.12b@demo.pt', material: 'PLASTICO', qtd: '20', pts: 300 },
  '12.º C': { email: 'delegado.12c@demo.pt', material: 'VIDRO', qtd: '25', pts: 200 },
  '12.º D': { email: 'delegado.12d@demo.pt', material: 'PILHAS', qtd: '20', pts: 100 },
};
let falhas = 0, ok = 0;
const verificar = (cond, msg) => { if (cond) { ok++; console.log('  ✓', msg); } else { falhas++; console.log('  ✗', msg); } };

async function entrar(ctx, email, erros) {
  const p = await ctx.newPage();
  p.on('pageerror', (e) => erros.push(`[${email}] ${e.message}`));
  p.on('console', (m) => m.type() === 'error' && erros.push(`[${email}] consola: ${m.text()}`));
  await p.goto(URL + '/login');
  await p.fill('#email', email); await p.fill('#pw', 'demo123');
  await p.click('button[type=submit]'); await p.waitForTimeout(1500);
  return p;
}

async function registar(p, material, qtd) {
  await p.goto(URL + '/minha-turma'); await p.waitForTimeout(300);
  await p.goto(URL + '/registar'); await p.waitForTimeout(700);
  await p.locator(`input[name=material][value=${material}]`).click({ force: true });
  await p.fill('#quantidade', qtd);
  await p.click('button:has-text("Rever e submeter")'); await p.waitForTimeout(300);
  await p.click('button:has-text("Confirmar e enviar")'); await p.waitForTimeout(1500);
  const txt = await p.locator('main').innerText();
  return (txt.match(/registo (R-\d{4})/) || [])[1];
}

async function decidir(prof, id, aprovar, motivo) {
  await prof.goto(URL + '/validacao'); await prof.waitForTimeout(1200);
  await prof.click(`button[aria-label="${aprovar ? 'Aprovar' : 'Rejeitar'} registo ${id}"]`); await prof.waitForTimeout(300);
  if (!aprovar) await prof.fill('#motivo', motivo);
  await prof.click(`button:has-text("${aprovar ? 'Confirmar aprovação' : 'Confirmar rejeição'}")`); await prof.waitForTimeout(1600);
}

async function classificacao(p) {
  await p.goto(URL + '/ranking'); await p.waitForTimeout(3200); // espera o efeito "Kahoot"
  const linhas = await p.locator('ol.lista-ranking > li').allInnerTexts();
  return linhas.map((l) => ({ turma: (l.match(/Turma (12\.º [A-D])/) || [])[1], pts: Number((l.replace(/\s/g, '').match(/(\d+)\/1000/) || [])[1]) }));
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const erros = [];
  const inicio = await ctx.newPage();
  await inicio.goto(URL + '/'); await inicio.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });

  console.log('1. Login');
  const errado = await ctx.newPage(); await errado.goto(URL + '/login');
  await errado.fill('#email', 'delegado.12a@demo.pt'); await errado.fill('#pw', 'errada');
  await errado.click('button[type=submit]'); await errado.waitForTimeout(1200);
  verificar(/incorretos/i.test(await errado.locator('body').innerText()), 'palavra-passe errada mostra mensagem e não entra');
  await errado.close();

  console.log('2. Cada delegado representa a sua turma e regista material');
  const deleg = {}, ids = {};
  for (const [turma, t] of Object.entries(TURMAS)) {
    const p = await entrar(ctx, t.email, erros); deleg[turma] = p;
    verificar((await p.locator('h1').first().innerText()).includes(turma), `${turma}: entra no painel da própria turma`);
    ids[turma] = await registar(p, t.material, t.qtd);
    verificar(!!ids[turma], `${turma}: registo ${t.material} ${t.qtd} submetido (${ids[turma]})`);
  }

  console.log('3. Regras e permissões dos delegados');
  const pA = deleg['12.º A'];
  await pA.goto(URL + '/validacao'); await pA.waitForTimeout(800);
  verificar(!(await pA.locator('button[aria-label^="Aprovar"]').count()), 'delegado não consegue validar registos');
  await pA.goto(URL + '/registar'); await pA.waitForTimeout(600);
  await pA.locator('input[name=material][value=PILHAS]').click({ force: true }); await pA.fill('#quantidade', '2.5');
  await pA.click('button:has-text("Rever e submeter")'); await pA.waitForTimeout(300);
  verificar(!(await pA.locator('text=Confirmar e enviar').count()), 'pilhas com decimais são recusadas');
  await pA.fill('#quantidade', '-3'); await pA.click('button:has-text("Rever e submeter")'); await pA.waitForTimeout(300);
  verificar(!(await pA.locator('text=Confirmar e enviar').count()), 'quantidade negativa é recusada');
  await pA.goto(URL + '/historico'); await pA.waitForTimeout(1200);
  const histA = await pA.locator('main').innerText();
  verificar(histA.includes(ids['12.º A']) && !/12\.º [BCD]/.test(histA), 'histórico do delegado só mostra a própria turma');

  console.log('4. Professora valida');
  const prof = await entrar(ctx, 'professor@demo.pt', erros);
  await prof.goto(URL + '/validacao'); await prof.waitForTimeout(1200);
  const pendentes = await prof.locator('button[aria-label^="Aprovar registo"]').count();
  verificar(pendentes === 8, `vê os pendentes das 4 turmas (${pendentes}, esperado 8: 4 de exemplo + 4 novos)`);
  for (const turma of Object.keys(TURMAS)) await decidir(prof, ids[turma], true);
  const idRejeitar = (await prof.locator('button[aria-label^="Rejeitar registo"]').first().getAttribute('aria-label')).replace('Rejeitar registo ', '');
  await decidir(prof, idRejeitar, false, 'Material misturado com lixo comum.');
  await prof.goto(URL + '/validacao'); await prof.waitForTimeout(1200);
  verificar(await prof.locator('button[aria-label^="Aprovar registo"]').count() === 3, 'depois de decidir ficam 3 pendentes');

  console.log('5. Ranking');
  let r = await classificacao(prof);
  verificar(r.length === 4, `classificação tem as 4 turmas (${r.map((x) => x.turma).join(', ')})`);
  verificar(r.map((x) => x.turma).join() === '12.º A,12.º B,12.º C,12.º D' && r.map((x) => x.pts).join() === '400,300,200,100',
    `ordem e pontos corretos: ${r.map((x) => `${x.turma}=${x.pts}`).join(' ')}`);

  console.log('6. Ultrapassagem (estilo Kahoot)');
  const idD = await registar(deleg['12.º D'], 'PLASTICO', '30'); // +450 → 550
  await decidir(prof, idD, true);
  r = await classificacao(prof);
  verificar(r[0]?.turma === '12.º D' && r[0]?.pts === 550 && r[1]?.turma === '12.º A', `12.º D passa para 1.º lugar (${r.map((x) => `${x.turma}=${x.pts}`).join(' ')})`);

  console.log('7. Fim de ronda: a 1.ª turma a chegar à meta ganha e tudo volta a 0');
  const idC = await registar(deleg['12.º C'], 'PAPEL', '80'); // 200 + 800 = 1000
  await decidir(prof, idC, true);
  verificar(/12\.º C ganhou a Ronda 1/.test(await prof.locator('body').innerText()), 'aviso "Turma 12.º C ganhou a Ronda 1"');
  r = await classificacao(prof);
  const corpo = await prof.locator('main').innerText();
  verificar(r.every((x) => x.pts === 0), 'todas as turmas voltaram a 0');
  verificar(/Ronda 2/.test(corpo) && /Ronda 1: Turma 12\.º C/.test(corpo), 'Ronda 2 começou e o vencedor ficou no histórico');

  console.log('8. Delegado vê o resultado e o motivo da rejeição');
  let donos = 0;
  for (const [turma, p] of Object.entries(deleg)) {
    await p.goto(URL + '/minha-turma'); await p.waitForTimeout(300);
    await p.goto(URL + '/historico'); await p.waitForTimeout(1000);
    const t = await p.locator('main').innerText();
    if (t.includes(idRejeitar)) {
      donos++;
      await p.click(`button[aria-label="Ver detalhes do registo ${idRejeitar}"]`).catch(() => {});
      await p.waitForTimeout(400);
      verificar(/misturado com lixo comum/.test(await p.locator('body').innerText()), `${turma}: vê ${idRejeitar} rejeitado e o motivo da professora`);
      await p.keyboard.press('Escape');
    }
  }
  verificar(donos === 1, `o registo rejeitado ${idRejeitar} só aparece à turma dona (${donos})`);

  console.log('9. Telemóvel e sair');
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const pm = await m.newPage(); pm.on('pageerror', (e) => erros.push(`[mobile] ${e.message}`));
  for (const rota of ['/', '/ranking', '/login']) {
    await pm.goto(URL + rota); await pm.waitForTimeout(1500);
    verificar(!(await pm.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), `telemóvel ${rota}: sem scroll horizontal`);
  }
  await pA.click('button[aria-label="Terminar sessão"]'); await pA.waitForTimeout(800);
  await pA.goto(URL + '/registar'); await pA.waitForTimeout(800);
  verificar(pA.url().includes('/login'), 'depois de sair, páginas privadas pedem login');

  verificar(erros.length === 0, `sem erros no browser${erros.length ? ': ' + erros.slice(0, 5).join(' | ') : ''}`);
  console.log(`\n${ok} verificações OK, ${falhas} falhas`);
  await b.close();
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
