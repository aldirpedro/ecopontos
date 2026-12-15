import { CheckCircle2, Clock3, XCircle } from 'lucide-react';
import type { EstadoRegisto } from '../types';

const MAPA = {
  PENDENTE: { texto: 'Pendente', Icone: Clock3, classe: 'badge-pendente' },
  APROVADO: { texto: 'Aprovado', Icone: CheckCircle2, classe: 'badge-aprovado' },
  REJEITADO: { texto: 'Rejeitado', Icone: XCircle, classe: 'badge-rejeitado' },
};

export function StatusBadge({ estado }: { estado: EstadoRegisto }) {
  const { texto, Icone, classe } = MAPA[estado];
  return <span className={`badge ${classe}`}><Icone size={13} aria-hidden />{texto}</span>;
}
