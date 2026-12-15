import { ArrowDown, ArrowUp, Minus } from 'lucide-react';

/** Indicador de subida/descida desde a última validação (▲2, ▼1, =). */
export function Movimento({ posicao, anterior }: { posicao: number; anterior?: number }) {
  const d = anterior === undefined ? 0 : anterior - posicao;
  if (d > 0) return <span className="movimento movimento-sobe" title={`Subiu ${d} lugar${d > 1 ? 'es' : ''}`}><ArrowUp size={13} aria-hidden />{d}<span className="sr-only"> lugares acima</span></span>;
  if (d < 0) return <span className="movimento movimento-desce" title={`Desceu ${-d} lugar${d < -1 ? 'es' : ''}`}><ArrowDown size={13} aria-hidden />{-d}<span className="sr-only"> lugares abaixo</span></span>;
  return <span className="movimento movimento-igual" title="Manteve a posição"><Minus size={13} aria-hidden /><span className="sr-only">Manteve a posição</span></span>;
}
