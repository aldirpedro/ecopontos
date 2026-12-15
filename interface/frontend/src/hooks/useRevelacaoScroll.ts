import { useEffect } from 'react';

const SELETORES = [
  '.hero-etiqueta', '.hero-conteudo h1', '.hero-conteudo > p', '.hero-acoes', '.hero-factos',
  '.seccao-cabecalho', '.passos > *', '.grelha-materiais > *', '.podio-cartao', '.acoes-centro',
  '.impacto-foto', '.impacto-grelha > div > *', '.impacto-lista > li',
].join(',');

const reduzirMovimento = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Animações ao fazer scroll (estilo "agência"): cada bloco aparece quando entra no ecrã,
 *  em sequência com os irmãos; o topo tem efeito de profundidade (parallax).
 *  Sem IntersectionObserver ou com "reduzir movimento", tudo fica visível sem animação. */
export function useRevelacaoScroll(...deps: unknown[]) {
  useEffect(() => {
    if (reduzirMovimento() || typeof IntersectionObserver === 'undefined') return;
    document.documentElement.classList.add('revelar-ativo');
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) { e.target.classList.add('revelado'); obs.unobserve(e.target); }
      }
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    const porPai = new Map<Element | null, number>();
    document.querySelectorAll<HTMLElement>(SELETORES).forEach((el) => {
      if (el.classList.contains('revelado')) return;
      if (!el.dataset.revelar) {
        const n = porPai.get(el.parentElement) ?? 0;
        porPai.set(el.parentElement, n + 1);
        el.dataset.revelar = el.classList.contains('impacto-foto') ? 'esquerda' : 'cima';
        el.style.setProperty('--atraso', `${Math.min(n, 6) * 110}ms`);
      }
      // Volta a observar sempre: o efeito repete-se quando os dados chegam e o observador anterior foi desligado.
      obs.observe(el);
    });
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  // Parallax do topo: o fundo desce mais devagar e o texto sobe e desvanece.
  useEffect(() => {
    if (reduzirMovimento()) return;
    const hero = document.querySelector<HTMLElement>('.hero');
    if (!hero) return;
    let pedido = 0;
    const atualizar = () => {
      pedido = 0;
      const y = Math.min(window.scrollY, hero.offsetHeight);
      hero.style.setProperty('--scroll', String(y));
    };
    const aoScroll = () => { if (!pedido) pedido = requestAnimationFrame(atualizar); };
    window.addEventListener('scroll', aoScroll, { passive: true });
    atualizar();
    return () => { window.removeEventListener('scroll', aoScroll); cancelAnimationFrame(pedido); };
  }, []);
}
