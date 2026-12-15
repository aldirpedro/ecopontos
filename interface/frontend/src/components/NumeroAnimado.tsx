import { useEffect, useRef, useState } from 'react';
import { formatarNumero } from '../utils/formatar';

/** Anima suavemente alterações de pontuação (respeita prefers-reduced-motion). */
export function NumeroAnimado({ valor }: { valor: number }) {
  const [mostrado, setMostrado] = useState(valor);
  const [mudou, setMudou] = useState(false);
  const anterior = useRef(valor);
  useEffect(() => {
    const de = anterior.current;
    anterior.current = valor;
    if (de === valor) return;
    const reduz = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduz) { setMostrado(valor); return; }
    setMudou(true);
    const inicio = performance.now();
    let raf = 0;
    const passo = (t: number) => {
      const p = Math.min(1, (t - inicio) / 700);
      setMostrado(Math.round(de + (valor - de) * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(passo); else setTimeout(() => setMudou(false), 600);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [valor]);
  return <span className={mudou ? 'numero-mudou' : undefined}>{formatarNumero(mostrado)}</span>;
}
