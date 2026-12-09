import { useEffect, useState } from 'react';
import { DESTAQUES } from '../config/imagens';
import { CenaEscola } from './CenasEscola';

const INTERVALO = 5000;

/** Fundo da página inicial: destaques que passam automaticamente (com pausa ao passar o rato
 *  ou ao focar, pontos para escolher e respeito por "reduzir movimento"). */
export function HeroCarrossel() {
  const [atual, setAtual] = useState(0);
  const [pausa, setPausa] = useState(false);
  const total = DESTAQUES.length;

  useEffect(() => {
    if (pausa || total < 2) return;
    const t = setTimeout(() => setAtual((i) => (i + 1) % total), INTERVALO);
    return () => clearTimeout(t);
  }, [atual, pausa, total]);

  const d = DESTAQUES[atual];
  return (
    <div className="hero-carrossel" aria-roledescription="carrossel" aria-label="Destaques da reciclagem na escola">
      {DESTAQUES.map((s, i) => (
        <figure key={i} className={`hero-slide ${i === atual ? 'ativo' : ''}`} aria-hidden={i !== atual}>
          {s.src ? <img src={s.src} alt={s.alt} loading={i === 0 ? 'eager' : 'lazy'} /> : <div role="img" aria-label={s.alt} className="hero-slide-arte"><CenaEscola cena={s.cena} /></div>}
        </figure>
      ))}
      <div className="hero-carrossel-controlos" onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)} onFocus={() => setPausa(true)} onBlur={() => setPausa(false)}>
        <span className="sr-only" aria-live="polite">{d.legenda}{d.nota && ` (${d.nota})`}</span>
        <div className="hero-pontos" role="tablist" aria-label="Escolher destaque">
          {DESTAQUES.map((s, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === atual} aria-label={`Destaque ${i + 1}: ${s.legenda}`}
              className={i === atual ? 'ativo' : ''} onClick={() => setAtual(i)}>
              {i === atual && !pausa && <span className="hero-ponto-progresso" key={atual} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
