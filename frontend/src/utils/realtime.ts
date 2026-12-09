/** Barramento simples de eventos "algo mudou" no cliente.
 *  - Modo demo: o backend simulado emite eventos (também entre separadores via BroadcastChannel).
 *  - Modo API: eventos chegam via WebSocket (quando existir) — ver services/realtimeService.ts. */
export type EventoEco = { tipo: 'REGISTO_CRIADO' | 'REGISTO_VALIDADO' | 'ATUALIZACAO' };
type Ouvinte = (e: EventoEco) => void;

const ouvintes = new Set<Ouvinte>();
let canal: BroadcastChannel | null = null;
try {
  canal = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('eco-pontos') : null;
  if (canal) canal.onmessage = (m) => ouvintes.forEach((o) => o(m.data as EventoEco));
} catch {
  canal = null;
}

export function emitir(evento: EventoEco, entreSeparadores = true) {
  ouvintes.forEach((o) => o(evento));
  if (entreSeparadores) {
    try { canal?.postMessage(evento); } catch { /* ignorar */ }
  }
}

export function subscrever(o: Ouvinte) {
  ouvintes.add(o);
  return () => { ouvintes.delete(o); };
}
