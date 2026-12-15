import { useState } from 'react';
import { FlaskConical, RotateCcw } from 'lucide-react';
import { emModoDemo } from '../config/env';
import { backendDemo } from '../demo/backendDemo';

export function DemoBanner() {
  const [confirmar, setConfirmar] = useState(false);
  if (!emModoDemo) return null;
  return (
    <div className="demo-banner" role="note">
      <FlaskConical size={15} aria-hidden />
      <span><strong>Modo demonstração</strong> — dados fictícios guardados apenas neste navegador; não provêm do PostgreSQL. Pontuações calculadas com valores de exemplo.</span>
      {confirmar ? (
        <span className="demo-confirmar">
          Repor os dados iniciais?
          <button className="link-btn" onClick={() => { backendDemo.repor(); setConfirmar(false); }}>Sim, repor</button>
          <button className="link-btn" onClick={() => setConfirmar(false)}>Cancelar</button>
        </span>
      ) : (
        <button className="link-btn" onClick={() => setConfirmar(true)}><RotateCcw size={13} aria-hidden /> Repor dados</button>
      )}
    </div>
  );
}
