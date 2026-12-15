import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export interface Stat { rotulo: string; valor: ReactNode; detalhe?: string; Icone: LucideIcon; tom: 'verde' | 'ambar' | 'azul' | 'violeta' | 'vermelho' }

export function DashboardStats({ stats }: { stats: Stat[] }) {
  return (
    <div className="stats">
      {stats.map((s) => (
        <article key={s.rotulo} className="card stat">
          <div>
            <h3 className="stat-rotulo">{s.rotulo}</h3>
            <p className="stat-valor">{s.valor}</p>
            {s.detalhe && <p className="stat-detalhe">{s.detalhe}</p>}
          </div>
          <span className={`stat-icone tom-${s.tom}`}><s.Icone size={22} aria-hidden /></span>
        </article>
      ))}
    </div>
  );
}
