import { emModoDemo } from '../config/env';
import { backendDemo } from '../demo/backendDemo';
import type { NovoUtilizador, PedidoRegisto, Sessao, Utilizador } from '../types';
import { definirToken, pedido } from './apiClient';

const CHAVE = 'eco-pontos-sessao';
let sessao: Sessao | null = null;

try {
  const b = sessionStorage.getItem(CHAVE);
  if (b) { sessao = JSON.parse(b); definirToken(sessao?.token); }
} catch { /* ignorar */ }

function guardar(s: Sessao | null) {
  sessao = s;
  definirToken(s?.token);
  try {
    // Guarda apenas dados do perfil (e token, se existir). Nunca a palavra-passe.
    if (s) sessionStorage.setItem(CHAVE, JSON.stringify(s)); else sessionStorage.removeItem(CHAVE);
  } catch { /* ignorar */ }
}

export const authService = {
  utilizadorAtual: (): Utilizador | null => sessao?.utilizador ?? null,

  async login(email: string, palavraPasse: string): Promise<Utilizador> {
    const s = emModoDemo
      ? await backendDemo.login(email, palavraPasse)
      : await pedido<Sessao>('/auth/login', { method: 'POST', corpo: { email, palavraPasse } });
    guardar(s);
    return s.utilizador;
  },

  /** Cria um pedido de conta (fica PENDENTE até um professor aprovar). */
  registar: (novo: NovoUtilizador): Promise<PedidoRegisto> =>
    emModoDemo ? backendDemo.registar(novo) : pedido('/auth/registo', { method: 'POST', corpo: novo }),

  /** Confirma a sessão no servidor (modo API). */
  async validarSessao(): Promise<Utilizador | null> {
    if (emModoDemo) {
      const u = sessao?.utilizador ?? null;
      if (u && !backendDemo.sessaoValida(u)) { guardar(null); return null; }
      return u;
    }
    try {
      const u = await pedido<Utilizador>('/auth/me');
      guardar({ ...(sessao ?? {}), utilizador: u });
      return u;
    } catch {
      guardar(null);
      return null;
    }
  },

  async logout() {
    if (!emModoDemo) { try { await pedido('/auth/logout', { method: 'POST' }); } catch { /* ignorar */ } }
    guardar(null);
  },

  limparLocal: () => guardar(null),
};
