import { Flag, PartyPopper, Trophy } from 'lucide-react';
import type { Ranking } from '../types';
import { formatarData, formatarNumero } from '../utils/formatar';
import { Medalha } from './Medalha';

/** Anúncio do vencedor da última ronda e histórico de vencedores. */
export function AnuncioVencedor({ ranking }: { ranking: Ranking }) {
  const v = ranking.vencedores?.[0];
  if (!v) return null;
  const novaRonda = ranking.entradas.every((e) => e.pontos === 0);
  // Depois de a nova ronda começar, o anúncio grande sai: ninguém ganhou ainda esta ronda.
  if (!novaRonda) {
    return (
      <p className="ronda-a-decorrer" role="status">
        <Flag size={16} aria-hidden />
        <span><strong>Ronda {ranking.ronda} a decorrer</strong>: ainda nenhuma turma ganhou. Vence a primeira a chegar a 100%.
          <span className="texto-suave"> Última vencedora: Turma {v.turmaNome} (Ronda {v.ronda}).</span></span>
      </p>
    );
  }
  return (
    <div className="anuncio-vencedor" role="status">
      <span className="anuncio-icone"><Trophy size={28} aria-hidden /></span>
      <div>
        <p className="anuncio-titulo">A Turma {v.turmaNome} ganhou a Ronda {v.ronda}!</p>
        <p>Chegou a 100% da meta com {formatarNumero(v.pontos)} pontos em {formatarData(v.data)}.
          {` A Ronda ${ranking.ronda} já começou e todas as turmas voltaram a 0 pontos.`}</p>
      </div>
      <PartyPopper className="anuncio-festa" size={30} aria-hidden />
    </div>
  );
}

export function HistoricoVencedores({ ranking }: { ranking: Ranking }) {
  const lista = ranking.vencedores ?? [];
  return (
    <section className="card painel" aria-labelledby="t-venc">
      <header className="painel-cabecalho"><h2 id="t-venc">Vencedores das rondas</h2></header>
      {lista.length === 0 ? (
        <p className="texto-suave">Ainda nenhuma turma ganhou. A primeira a atingir a meta vence a Ronda {ranking.ronda ?? 1} e depois todas recomeçam do 0.</p>
      ) : (
        <ol className="lista-vencedores">
          {lista.map((v) => (
            <li key={v.ronda}>
              <Medalha posicao={1} tamanho={26} />
              <span><strong>Ronda {v.ronda}: Turma {v.turmaNome}</strong><small className="texto-suave">{formatarNumero(v.pontos)} pts · {formatarData(v.data)}</small></span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
