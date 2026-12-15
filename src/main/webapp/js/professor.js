// US04 (validar), US05 (materiais), US06 (estatísticas) — área do PROFESSOR.
const prof = exigirPapel('PROFESSOR');
const msg = document.getElementById('msg');

function botao(texto, classe, acao) {
  const b = Object.assign(document.createElement('button'), { textContent: texto, className: classe });
  b.addEventListener('click', acao);
  return b;
}

async function carregarPendentes() {
  const pendentes = await api('entregas?estado=PENDENTE');
  document.getElementById('pendentes').replaceChildren(...pendentes.map(e => {
    const acoes = document.createElement('span');
    acoes.append(
      botao('Validar', '', () => decidir(e.id, 'validar')),
      ' ',
      botao('Rejeitar', 'perigo', () => decidir(e.id, 'rejeitar')));
    return linha([e.data, e.turma, e.material, Number(e.pesoKg).toFixed(1), e.delegado, acoes]);
  }));
}

async function decidir(id, acao) {
  try {
    await api(`entregas/${id}/${acao}`, { method: 'PUT' });
    mensagem(msg, acao === 'validar'
      ? 'Entrega validada. Os pontos são calculados em segundo plano (JMS) e o ranking atualiza-se sozinho.'
      : 'Entrega rejeitada.', 'ok');
    carregarPendentes();
    setTimeout(carregarEstatisticas, 3000);
  } catch (e) { mensagem(msg, e.message, 'erro'); }
}

async function carregarMateriais() {
  const ms = await api('materiais');
  document.getElementById('materiais').replaceChildren(...ms.map(m => {
    const input = Object.assign(document.createElement('input'), { type: 'number', min: 0, max: 1000, value: m.pontosPorKg });
    const guardar = botao('Guardar', '', async () => {
      try {
        await api(`materiais/${m.id}`, { method: 'PUT', body: { nome: m.nome, pontosPorKg: Number(input.value) } });
        mensagem(msg, `Pontos de ${m.nome} atualizados.`, 'ok');
      } catch (e) { mensagem(msg, e.message, 'erro'); }
    });
    return linha([m.nome, input, guardar]);
  }));
}

document.getElementById('formMaterial').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  try {
    await api('materiais', { method: 'POST', body: {
      nome: document.getElementById('novoNome').value, pontosPorKg: Number(document.getElementById('novoPontos').value) } });
    ev.target.reset();
    carregarMateriais();
  } catch (e) { mensagem(msg, e.message, 'erro'); }
});

async function carregarEstatisticas() {
  const est = await api('estatisticas');
  const maxKg = Math.max(1, ...est.porMaterial.map(m => Number(m.kg)));
  document.getElementById('estMaterial').replaceChildren(...est.porMaterial.map(m => {
    const barra = Object.assign(document.createElement('div'), { className: 'barra' });
    barra.style.width = `${(Number(m.kg) / maxKg) * 100}%`;
    return linha([m.material, m.entregas, Number(m.kg).toFixed(1), m.pontos, barra]);
  }));
  document.getElementById('estMes').replaceChildren(...est.porMes.map(m =>
    linha([`${String(m.mes).padStart(2, '0')}/${m.ano}`, m.entregas, Number(m.kg).toFixed(1), m.pontos])));
}

document.getElementById('btnVerificacao').addEventListener('click', async () => {
  try {
    const r = await api('admin/verificacao-diaria', { method: 'POST' });
    mensagem(msg, r.resultado, 'ok');
  } catch (e) { mensagem(msg, e.message, 'erro'); }
});

if (prof) {
  carregarPendentes();
  carregarMateriais();
  carregarEstatisticas();
}
