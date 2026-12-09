import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Paginacao({ pagina, total, tamanho, aoMudar }: { pagina: number; total: number; tamanho: number; aoMudar: (p: number) => void }) {
  const paginas = Math.max(1, Math.ceil(total / tamanho));
  const inicio = total === 0 ? 0 : (pagina - 1) * tamanho + 1;
  const fim = Math.min(total, pagina * tamanho);
  const nums = Array.from({ length: paginas }, (_, i) => i + 1).filter((n) => n === 1 || n === paginas || Math.abs(n - pagina) <= 1);
  return (
    <nav className="paginacao" aria-label="Paginação">
      <span className="texto-suave">A mostrar {inicio}–{fim} de {total} registos</span>
      <div className="paginacao-botoes">
        <button className="pag-btn" onClick={() => aoMudar(pagina - 1)} disabled={pagina <= 1} aria-label="Página anterior"><ChevronLeft size={16} /></button>
        {nums.map((n, i) => (
          <span key={n} className="pag-grupo">
            {i > 0 && n - nums[i - 1] > 1 && <span className="pag-reticencias" aria-hidden>…</span>}
            <button className={`pag-btn ${n === pagina ? 'ativo' : ''}`} onClick={() => aoMudar(n)} aria-current={n === pagina ? 'page' : undefined} aria-label={`Página ${n}`}>{n}</button>
          </span>
        ))}
        <button className="pag-btn" onClick={() => aoMudar(pagina + 1)} disabled={pagina >= paginas} aria-label="Página seguinte"><ChevronRight size={16} /></button>
      </div>
    </nav>
  );
}
