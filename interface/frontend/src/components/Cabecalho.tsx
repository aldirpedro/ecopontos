import type { ReactNode } from 'react';
export function CabecalhoPagina({ titulo, descricao, acoes, sobretitulo }: { titulo: string; descricao?: ReactNode; acoes?: ReactNode; sobretitulo?: string }) {
  return (
    <header className="pagina-cabecalho">
      <div>
        {sobretitulo && <span className="sobretitulo">{sobretitulo}</span>}
        <h1>{titulo}</h1>
        {descricao && <p className="texto-suave">{descricao}</p>}
      </div>
      {acoes && <div className="pagina-acoes">{acoes}</div>}
    </header>
  );
}
