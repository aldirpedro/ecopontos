import { config } from '../config/env';
import { ErroApi, mensagemParaEstado } from './erros';

let tokenAtual: string | undefined;
let aoExpirar: (() => void) | null = null;

export const definirToken = (t?: string) => { tokenAtual = t; };
export const definirAoExpirar = (fn: () => void) => { aoExpirar = fn; };

/** Cliente HTTP para a API REST (JSON). Envia cookies de sessão (credentials: 'include')
 *  e, se o backend devolver um token, o cabeçalho Authorization. */
export async function pedido<T>(caminho: string, opcoes: RequestInit & { corpo?: unknown } = {}): Promise<T> {
  if (!config.apiBaseUrl) throw new ErroApi(0, 'A URL da API não está configurada (VITE_API_BASE_URL).');
  const { corpo, headers, ...resto } = opcoes;
  let resposta: Response;
  try {
    resposta = await fetch(`${config.apiBaseUrl}${caminho}`, {
      credentials: 'include',
      ...resto,
      headers: {
        Accept: 'application/json',
        ...(corpo !== undefined && { 'Content-Type': 'application/json' }),
        ...(tokenAtual && { Authorization: `Bearer ${tokenAtual}` }),
        ...headers,
      },
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi(0, mensagemParaEstado(0));
  }
  if (resposta.status === 401 && aoExpirar && !caminho.startsWith('/auth/login')) aoExpirar();
  if (!resposta.ok) {
    // Usa a mensagem do servidor só se vier num campo explícito e curto; nunca mostra stack traces.
    let msg = mensagemParaEstado(resposta.status);
    try {
      const j = await resposta.json();
      if (typeof j?.mensagem === 'string' && j.mensagem.length < 200 && resposta.status < 500) msg = j.mensagem;
    } catch { /* corpo não JSON */ }
    throw new ErroApi(resposta.status, msg);
  }
  if (resposta.status === 204) return undefined as T;
  return (await resposta.json()) as T;
}

export const qs = (p: object) => {
  const s = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => { if (v !== undefined && v !== '' && v !== null) s.set(k, String(v)); });
  const t = s.toString();
  return t ? `?${t}` : '';
};
