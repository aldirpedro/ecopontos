import { useLayoutEffect, useRef, type RefObject } from 'react';

/** Animação FLIP: quando os elementos [data-flip] mudam de lugar, deslizam
 *  da posição antiga para a nova (como a classificação do Kahoot). */
export function useFlip(ref: RefObject<HTMLElement>, chave: string) {
  const posicoes = useRef(new Map<string, { x: number; y: number }>());
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const base = el.getBoundingClientRect();
    const reduz = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.querySelectorAll<HTMLElement>('[data-flip]').forEach((f) => {
      const id = f.dataset.flip!;
      const r = f.getBoundingClientRect();
      const novo = { x: r.left - base.left, y: r.top - base.top };
      const antigo = posicoes.current.get(id);
      if (antigo && !reduz) {
        const dx = antigo.x - novo.x, dy = antigo.y - novo.y;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          f.animate?.([{ transform: `translate(${dx}px, ${dy}px)`, zIndex: 2 }, { transform: 'none', zIndex: 2 }],
            { duration: 750, easing: 'cubic-bezier(.2,.8,.2,1)' });
        }
      }
      posicoes.current.set(id, novo);
    });
  }, [ref, chave]);
}
