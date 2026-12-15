import { Flag, Flame, TrendingDown } from 'lucide-react';
import type { EntradaRanking } from '../types';
import { diasDesde } from '../utils/formatar';

/** Mensagens estilo Kahoot: nova liderança, ultrapassagens e turmas paradas. */
export function AvisoRanking({ entradas, ronda = 1 }: { entradas: EntradaRanking[]; ronda?: number }) {
  const lider = entradas.find((e) => e.posicao === 1);
  const liderAntigo = entradas.find((e) => e.posicaoAnterior === 1);
  const novaLideranca = lider && liderAntigo && lider.turmaId !== liderAntigo.turmaId;
  const paradas = entradas.filter((e) => e.posicao <= 3 && (diasDesde(e.ultimaContribuicao) ?? 0) >= 7);
  if (entradas.length > 0 && entradas.every((e) => e.pontos === 0)) {
    return (
      <div className="avisos-ranking" role="status">
        <p className="aviso-ranking aviso-inicio">
          <Flag size={18} aria-hidden />
          <span><strong>{ronda > 1 ? `A Ronda ${ronda} começou.` : 'A competição ainda não começou.'}</strong> Todas as turmas estão com 0 pontos. O primeiro registo aprovado pela professora põe a turma na liderança!</span>
        </p>
      </div>
    );
  }
  if (!novaLideranca && paradas.length === 0) return null;
  return (
    <div className="avisos-ranking" role="status" aria-live="polite">
      {novaLideranca && (
        <p className="aviso-ranking aviso-lider">
          <Flame size={18} aria-hidden />
          <span><strong>Nova liderança!</strong> A Turma {lider!.turmaNome} passou para o 1.º lugar. A Turma {liderAntigo!.turmaNome} desceu para {liderAntigo!.posicao}.º.</span>
        </p>
      )}
      {paradas.map((e) => (
        <p key={e.turmaId} className="aviso-ranking aviso-parada">
          <TrendingDown size={18} aria-hidden />
          <span>A Turma {e.turmaNome} não tem contribuições aprovadas há {diasDesde(e.ultimaContribuicao)} dias e pode perder o lugar no pódio.</span>
        </p>
      ))}
    </div>
  );
}
