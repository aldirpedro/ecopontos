import { useEffect, useMemo, useState } from 'react';
import type { EntradaRanking, Ranking } from '../types';

/** Efeito "Kahoot": mostra primeiro a classificação anterior e, passado um momento,
 *  revela a nova ordem com as turmas a trocar de lugar. */
export function useRevelacaoRanking(ranking: Ranking | null, atraso = 1300) {
  const [revelada, setRevelada] = useState<string | null>(null);
  const entradas = ranking?.entradas ?? [];
  const chave = entradas.map((e) => `${e.turmaId}:${e.posicao}:${e.pontos}`).join('|');
  const mudou = entradas.some((e) => e.posicaoAnterior !== undefined && (e.posicaoAnterior !== e.posicao || e.pontosAnteriores !== e.pontos));
  const fase: 'anterior' | 'atual' = mudou && revelada !== chave ? 'anterior' : 'atual';

  useEffect(() => {
    if (fase !== 'anterior') return;
    const t = setTimeout(() => setRevelada(chave), atraso);
    return () => clearTimeout(t);
  }, [fase, chave, atraso]);

  const visiveis: EntradaRanking[] = useMemo(() => {
    if (fase === 'atual') return entradas;
    return entradas
      .map((e) => ({ ...e, posicao: e.posicaoAnterior ?? e.posicao, pontos: e.pontosAnteriores ?? e.pontos }))
      .sort((a, b) => a.posicao - b.posicao);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, chave]);

  return { entradas: visiveis, fase, houveMudanca: mudou, repetir: () => setRevelada(null) };
}
