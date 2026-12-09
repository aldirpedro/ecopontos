import { useRef } from 'react';
import { Crown } from 'lucide-react';
import type { EntradaRanking } from '../types';
import { estadoMeta, formatarPercentagem, progressoMeta } from '../utils/formatar';
import { Medalha } from './Medalha';
import { NumeroAnimado } from './NumeroAnimado';
import { Movimento } from './Movimento';
import { useFlip } from '../hooks/useFlip';

/** Pódio com EXATAMENTE os três primeiros. A 4.ª turma nunca aparece aqui. */
export function RankingPodium({ entradas, compacto = false, mostrarMovimento = false }: { entradas: EntradaRanking[]; compacto?: boolean; mostrarMovimento?: boolean }) {
  const ref = useRef<HTMLOListElement>(null);
  const top = entradas.filter((e) => e.posicao <= 3).sort((a, b) => a.posicao - b.posicao).slice(0, 3);
  useFlip(ref, top.map((e) => `${e.turmaId}:${e.posicao}`).join('|'));
  return (
    <ol ref={ref} className={`podio ${compacto ? 'podio-compacto' : ''}`} aria-label="Pódio: três primeiros classificados">
      {top.map((e) => {
        const pos = e.posicao as 1 | 2 | 3;
        const p = progressoMeta(e.pontos, e.meta);
        return (
          <li key={e.turmaId} data-flip={e.turmaId} className={`podio-lugar podio-${pos}`} style={{ order: pos === 1 ? 2 : pos === 2 ? 1 : 3 }}>
            <div className="podio-topo">
              {pos === 1 && <Crown className="podio-coroa" size={22} aria-hidden />}
              <div className="podio-avatar" aria-hidden>{e.turmaNome.replace(/[^0-9A-Z]/g, '')}</div>
              <h3>Turma {e.turmaNome}</h3>
              <span className="podio-pontos"><NumeroAnimado valor={e.pontos} /> pts</span>
              {!compacto && <span className={`podio-meta pct-${estadoMeta(e.pontos, e.meta)}`}>{formatarPercentagem(p.percentagem)} da meta</span>}
              {mostrarMovimento && <Movimento posicao={e.posicao} anterior={e.posicaoAnterior} />}
            </div>
            <div className="podio-bloco">
              <Medalha posicao={pos} tamanho={compacto ? 30 : 38} />
              <span className="podio-numero" aria-hidden>{pos}</span>
              <span className="sr-only">{pos}.º lugar</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
