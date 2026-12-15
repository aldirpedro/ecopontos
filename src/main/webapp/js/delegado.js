// US02 (registar) e US03 (histórico) — área do DELEGADO.
const eu = exigirPapel('DELEGADO');
if (eu) {
  document.getElementById('turma').textContent = eu.turma;
  const hoje = new Date().toISOString().slice(0, 10);
  const data = document.getElementById('data');
  data.value = hoje; data.max = hoje;

  api('materiais').then(ms => {
    document.getElementById('material').replaceChildren(...ms.map(m =>
      Object.assign(document.createElement('option'), { value: m.id, textContent: `${m.nome} (${m.pontosPorKg} pts/kg)` })));
  });

  async function carregarHistorico() {
    const entregas = await api('entregas');
    document.getElementById('historico').replaceChildren(...entregas.map(e => {
      const estado = Object.assign(document.createElement('span'), { className: 'estado-' + e.estado, textContent: e.estado });
      let acao = '';
      if (e.estado === 'PENDENTE') {
        acao = Object.assign(document.createElement('button'), { className: 'perigo', textContent: 'Apagar' });
        acao.addEventListener('click', async () => { await api(`entregas/${e.id}`, { method: 'DELETE' }); carregarHistorico(); });
      }
      return linha([e.data, e.material, Number(e.pesoKg).toFixed(1), estado, e.pontos ?? '—', e.delegado, acao]);
    }));
  }

  document.getElementById('formEntrega').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const msg = document.getElementById('msg');
    const peso = parseFloat(document.getElementById('peso').value);
    if (!(peso >= 0.1 && peso <= 50)) { mensagem(msg, 'O peso tem de estar entre 0,1 e 50 kg.', 'erro'); return; }
    try {
      await api('entregas', { method: 'POST', body: {
        materialId: Number(document.getElementById('material').value), pesoKg: peso, data: data.value } });
      mensagem(msg, 'Entrega registada! Aguarda validação do professor.', 'ok');
      ev.target.reset(); data.value = hoje;
      carregarHistorico();
    } catch (e) { mensagem(msg, e.message, 'erro'); }
  });

  carregarHistorico();
}
