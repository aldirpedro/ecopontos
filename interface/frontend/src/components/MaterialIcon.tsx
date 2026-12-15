import { BatteryMedium, Milk, Newspaper, Wine, type LucideProps } from 'lucide-react';
import type { MaterialId } from '../types';
import { ESTILO_MATERIAL } from '../config/materiais';

const ICONES = { PAPEL: Newspaper, PLASTICO: Milk, VIDRO: Wine, PILHAS: BatteryMedium };

export function MaterialIcon({ material, ...p }: { material: MaterialId } & LucideProps) {
  const I = ICONES[material];
  return <I aria-hidden {...p} />;
}

/** Ícone com fundo colorido + nome (a cor nunca é o único identificador). */
export function MaterialChip({ material, mostrarNome = true }: { material: MaterialId; mostrarNome?: boolean }) {
  const e = ESTILO_MATERIAL[material];
  return (
    <span className="material-chip">
      <span className="material-chip-icone" style={{ background: e.corFundo, color: e.cor }}>
        <MaterialIcon material={material} size={16} />
      </span>
      {mostrarNome ? <span>{e.curto}</span> : <span className="sr-only">{e.curto}</span>}
    </span>
  );
}
