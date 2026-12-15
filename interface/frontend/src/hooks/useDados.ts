import { useCallback, useEffect, useRef, useState } from 'react';
import { mensagemErro } from '../services/erros';
import { realtimeService } from '../services/realtimeService';
import { config } from '../config/env';
import { subscrever } from '../utils/realtime';

/** Carrega dados de um serviço, com estados de carregamento/erro e
 *  atualização automática (eventos em tempo real ou consulta periódica). */
export function useDados<T>(carregar: () => Promise<T>, deps: unknown[] = []) {
  const [dados, setDados] = useState<T | null>(null);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [atualizado, setAtualizado] = useState(0);
  const pedidoAtual = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fn = useCallback(carregar, deps);

  const recarregar = useCallback(async (silencioso = false) => {
    const id = ++pedidoAtual.current;
    if (!silencioso) setACarregar(true);
    try {
      const r = await fn();
      if (id === pedidoAtual.current) { setDados(r); setErro(null); setAtualizado(Date.now()); }
    } catch (e) {
      if (id === pedidoAtual.current && !silencioso) setErro(mensagemErro(e));
    } finally {
      if (id === pedidoAtual.current) setACarregar(false);
    }
  }, [fn]);

  useEffect(() => { recarregar(); }, [recarregar]);

  useEffect(() => {
    const off = subscrever(() => recarregar(true));
    // Solução provisória sem WebSocket: consulta periódica controlada
    let t: ReturnType<typeof setInterval> | undefined;
    if (!realtimeService.disponivel()) {
      t = setInterval(() => { if (document.visibilityState === 'visible') recarregar(true); }, config.intervaloAtualizacao);
    }
    return () => { off(); if (t) clearInterval(t); };
  }, [recarregar]);

  return { dados, aCarregar, erro, recarregar, atualizado };
}
