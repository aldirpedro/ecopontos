// US01: ranking público. Primeiro via fetch (REST), depois ao vivo via WebSocket.
const MEDALHAS = ['🥇', '🥈', '🥉'];

function mostrarRanking(ranking) {
  const tbody = document.getElementById('ranking');
  tbody.replaceChildren(...ranking.map(r => {
    const pos = r.posicao <= 3 ? Object.assign(document.createElement('span'), { className: 'medalha', textContent: MEDALHAS[r.posicao - 1] }) : String(r.posicao);
    const crachas = document.createElement('span');
    r.crachas.forEach(c => crachas.appendChild(Object.assign(document.createElement('span'), { className: 'cracha', textContent: c })));
    const pontos = r.pontosBonus > 0 ? `${r.pontos} (+${r.pontosBonus} bónus)` : String(r.pontos);
    return linha([pos, r.turma, pontos, Number(r.kg).toFixed(1), crachas]);
  }));
}

async function carregarCrachas() {
  const crachas = await api('crachas');
  document.getElementById('crachas').replaceChildren(
    ...crachas.map(c => linha([c.nome, c.criterio, c.turmas.join(', ') || '—'])));
}

function ligarAoVivo() {
  const estado = document.getElementById('aoVivo');
  const protocolo = location.protocol === 'https:' ? 'wss' : 'ws';
  const base = location.pathname.replace(/[^/]*$/, '');
  const ws = new WebSocket(`${protocolo}://${location.host}${base}ws/ranking`);
  ws.onopen = () => { estado.textContent = '● ao vivo'; };
  ws.onmessage = (m) => { mostrarRanking(JSON.parse(m.data)); carregarCrachas(); };
  ws.onclose = () => { estado.textContent = '○ a religar…'; setTimeout(ligarAoVivo, 3000); };
}

api('ranking').then(mostrarRanking).catch(e => console.error(e));
carregarCrachas();
ligarAoVivo();
