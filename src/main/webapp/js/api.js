// Funções comuns: chamadas à API REST com o token de login guardado na sessão do browser.
const API = 'api';

function guardarLogin(email, password, utilizador) {
  sessionStorage.setItem('auth', 'Basic ' + btoa(unescape(encodeURIComponent(email + ':' + password))));
  sessionStorage.setItem('utilizador', JSON.stringify(utilizador));
}

function utilizadorAtual() {
  const u = sessionStorage.getItem('utilizador');
  return u ? JSON.parse(u) : null;
}

function sair() {
  sessionStorage.clear();
  location.href = 'index.html';
}

async function api(caminho, opcoes = {}) {
  const headers = { 'Accept': 'application/json', ...(opcoes.headers || {}) };
  const auth = sessionStorage.getItem('auth');
  if (auth) headers['Authorization'] = auth;
  if (opcoes.body && typeof opcoes.body !== 'string') {
    headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(opcoes.body);
  }
  const resposta = await fetch(`${API}/${caminho}`, { ...opcoes, headers });
  const texto = await resposta.text();
  const dados = texto ? JSON.parse(texto) : null;
  if (!resposta.ok) {
    if (resposta.status === 401 && auth) { sessionStorage.clear(); }
    throw new Error(dados && dados.mensagem ? dados.mensagem : `Erro ${resposta.status}`);
  }
  return dados;
}

/** Exige login com um papel; senão manda para a página de login. */
function exigirPapel(papel) {
  const u = utilizadorAtual();
  if (!u || u.papel !== papel) {
    location.href = 'login.html';
    return null;
  }
  return u;
}

function mensagem(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = 'mensagem ' + tipo;
}

/** Cria uma linha de tabela com texto (textContent: nunca injeta HTML vindo do servidor). */
function linha(valores) {
  const tr = document.createElement('tr');
  for (const v of valores) {
    const td = document.createElement('td');
    if (v instanceof Node) td.appendChild(v); else td.textContent = v ?? '';
    tr.appendChild(td);
  }
  return tr;
}

function ligarMenu() {
  const u = utilizadorAtual();
  const nav = document.querySelector('header nav');
  if (!nav) return;
  nav.replaceChildren();
  const link = (href, texto) => { const a = document.createElement('a'); a.href = href; a.textContent = texto; nav.appendChild(a); };
  link('index.html', 'Ranking');
  link('app/', 'Interface completa');
  if (u && u.papel === 'DELEGADO') link('delegado.html', 'A minha turma');
  if (u && u.papel === 'PROFESSOR') link('professor.html', 'Professor');
  if (u) {
    const b = document.createElement('button'); b.textContent = `Sair (${u.nome})`; b.addEventListener('click', sair); nav.appendChild(b);
  } else {
    link('login.html', 'Entrar');
  }
}
document.addEventListener('DOMContentLoaded', ligarMenu);
