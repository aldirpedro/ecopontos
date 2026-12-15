import { config, emModoDemo } from '../config/env';
import { emitir } from '../utils/realtime';

/** Ligação WebSocket (modo API). O endereço e o formato das mensagens NÃO estão
 *  definidos no backend; por isso qualquer mensagem recebida é tratada apenas como
 *  sinal de "dados alterados" e as páginas voltam a pedir os dados por REST.
 *  Quando o contrato existir, interpretar `evento.data` aqui. */
let ws: WebSocket | null = null;
let tentativas = 0;
let ligado = false;
const ouvintesEstado = new Set<(l: boolean) => void>();

const definirLigado = (l: boolean) => { ligado = l; ouvintesEstado.forEach((o) => o(l)); };

export const realtimeService = {
  disponivel: () => emModoDemo || Boolean(config.wsUrl),
  ligado: () => ligado,
  aoMudarEstado(o: (l: boolean) => void) { ouvintesEstado.add(o); return () => { ouvintesEstado.delete(o); }; },

  iniciar() {
    if (emModoDemo) { definirLigado(true); return; }
    if (!config.wsUrl || ws) return;
    try {
      ws = new WebSocket(config.wsUrl);
      ws.onopen = () => { tentativas = 0; definirLigado(true); };
      ws.onmessage = () => emitir({ tipo: 'ATUALIZACAO' }, false);
      ws.onclose = () => {
        ws = null; definirLigado(false);
        const espera = Math.min(30000, 1000 * 2 ** tentativas++);
        setTimeout(() => realtimeService.iniciar(), espera);
      };
      ws.onerror = () => ws?.close();
    } catch { ws = null; }
  },
};
