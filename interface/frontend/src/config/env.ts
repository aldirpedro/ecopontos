/** Configuração lida de variáveis de ambiente (ver .env.example).
 *  Nunca colocar aqui credenciais da base de dados nem segredos. */
const env = import.meta.env;

export type ModoDados = 'demo' | 'api';

export const config = {
  /** 'demo' usa dados fictícios locais; 'api' usa o backend Jakarta EE. */
  modo: (env.VITE_DATA_MODE === 'api' ? 'api' : 'demo') as ModoDados,
  /** URL base da API REST, ex.: http://localhost:8080/eco-pontos/api  (a definir com a equipa) */
  apiBaseUrl: (env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '',
  /** URL do WebSocket. Vazio = sem WebSocket (usa consulta periódica). */
  wsUrl: (env.VITE_WS_URL as string | undefined) ?? '',
  /** Intervalo da consulta periódica provisória (ms). */
  intervaloAtualizacao: Number(env.VITE_POLL_INTERVAL_MS ?? 30000) || 30000,
};

export const emModoDemo = config.modo === 'demo';
