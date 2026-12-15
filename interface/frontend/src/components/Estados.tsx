import { AlertTriangle, RefreshCw, Sprout } from 'lucide-react';
import type { ReactNode } from 'react';

export function Carregamento({ linhas = 3, texto = 'A carregar…' }: { linhas?: number; texto?: string }) {
  return (
    <div className="carregamento" role="status" aria-live="polite">
      <span className="sr-only">{texto}</span>
      {Array.from({ length: linhas }).map((_, i) => <div key={i} className="skeleton" style={{ width: `${95 - i * 12}%` }} />)}
    </div>
  );
}

export function Spinner({ tamanho = 16 }: { tamanho?: number }) {
  return <span className="spinner" style={{ width: tamanho, height: tamanho }} aria-hidden />;
}

export function ErroEstado({ mensagem, tentarNovamente }: { mensagem: string; tentarNovamente?: () => void }) {
  return (
    <div className="estado estado-erro" role="alert">
      <AlertTriangle size={28} aria-hidden />
      <p>{mensagem}</p>
      {tentarNovamente && (
        <button className="btn btn-secundario" onClick={tentarNovamente}><RefreshCw size={16} aria-hidden /> Tentar novamente</button>
      )}
    </div>
  );
}

export function Vazio({ titulo, texto, acao }: { titulo: string; texto?: string; acao?: ReactNode }) {
  return (
    <div className="estado estado-vazio">
      <svg width="88" height="72" viewBox="0 0 88 72" aria-hidden>
        <ellipse cx="44" cy="64" rx="34" ry="6" fill="#DCFCE7" />
        <path d="M44 62V32" stroke="#16803C" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 40c-14 0-20-10-20-20 12 0 20 6 20 20Z" fill="#22C55E" />
        <path d="M44 34c0-14 8-22 22-22 0 14-8 22-22 22Z" fill="#16803C" />
      </svg>
      <h3>{titulo}</h3>
      {texto && <p>{texto}</p>}
      {acao}
    </div>
  );
}

export function SementeIcone() { return <Sprout size={18} aria-hidden />; }
