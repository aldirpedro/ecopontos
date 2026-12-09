import { useRef } from 'react';
import type { EntradaRanking } from '../types';
import { diasDesde, estadoMeta, formatarNumero, formatarPercentagem, progressoMeta } from '../utils/formatar';
import { Medalha } from './Medalha';
import { EstadoMetaTag, ProgressBar } from './Progresso';
import { NumeroAnimado } from './NumeroAnimado';
import { Movimento } from './Movimento';
import { useFlip } from '../hooks/useFlip';

/** Classificação completa (as 4 turmas), com troca de lugares animada estilo Kahoot. */
export function RankingTable({ entradas, destacarTurmaId, mostrarMovimento = true }: { entradas: EntradaRanking[]; destacarTurmaId?: string; mostrarMovimento?: boolean }) {
  const ref = useRef<HTMLOListElement>(null);
  const ordenadas = [...entradas].sort((a, b) => a.posicao - b.posicao);
  useFlip(ref, ordenadas.map((e) => `${e.turmaId}:${e.posicao}`).join('|'));
  return (
    <ol ref={ref} className="lista-ranking" aria-label="Classificação completa das turmas">
      {ordenadas.map((e) => {
        const p = progressoMeta(e.pontos, e.meta);
        const estado = estadoMeta(e.pontos, e.meta);
        const parada = diasDesde(e.ultimaContribuicao);
        return (
          <li key={e.turmaId} data-flip={e.turmaId} className={`linha-ranking linha-pos-${e.posicao} ${e.turmaId === destacarTurmaId ? 'linha-minha' : ''}`}>
            <span className="lr-posicao">
              {e.posicao <= 3 ? <Medalha posicao={e.posicao as 1 | 2 | 3} tamanho={26} /> : <span className="posicao-num">{e.posicao}</span>}
              <span className="sr-only">{e.posicao}.º lugar</span>
            </span>
            <span className="lr-turma">
              <strong>Turma {e.turmaNome}</strong>
              {e.turmaId === destacarTurmaId && <span className="tag-minha">A sua turma</span>}
              <small className="texto-suave">
                {parada === null ? 'Sem contribuições aprovadas' : parada === 0 ? 'Contribuiu hoje' : `Última contribuição há ${parada} dia${parada > 1 ? 's' : ''}`}
              </small>
            </span>
            {mostrarMovimento && <span className="lr-movimento"><Movimento posicao={e.posicao} anterior={e.posicaoAnterior} /></span>}
            <span className="lr-pontos"><strong><NumeroAnimado valor={e.pontos} /></strong> <small>/ {formatarNumero(e.meta)} pts</small></span>
            <span className="lr-progresso">
              <ProgressBar pontos={e.pontos} meta={e.meta} rotulo={`Progresso da turma ${e.turmaNome}`} />
              <span className="lr-progresso-info">
                <strong className={`pct-${estado}`}>{formatarPercentagem(p.percentagem)}</strong>
                <EstadoMetaTag estado={estado} />
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
