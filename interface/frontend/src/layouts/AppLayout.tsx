import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu, Radio, RefreshCcw } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { DemoBanner } from '../components/DemoBanner';
import { realtimeService } from '../services/realtimeService';
import { LogoMarca } from '../components/Logo';

export function AppLayout({ children }: { children?: React.ReactNode }) {
  const [aberta, setAberta] = useState(false);
  const [ligado, setLigado] = useState(realtimeService.ligado());
  const local = useLocation();
  useEffect(() => { const off = realtimeService.aoMudarEstado(setLigado); realtimeService.iniciar(); setLigado(realtimeService.ligado()); return off; }, []);
  useEffect(() => { setAberta(false); document.getElementById('conteudo')?.focus({ preventScroll: true }); window.scrollTo(0, 0); }, [local.pathname]);
  return (
    <div className="app">
      <a href="#conteudo" className="saltar" onClick={(e) => { e.preventDefault(); document.getElementById('conteudo')?.focus(); }}>Saltar para o conteúdo</a>
      <Sidebar aberta={aberta} aoFechar={() => setAberta(false)} />
      <div className="app-principal">
        <header className="topbar">
          <button className="icon-btn topbar-menu" onClick={() => setAberta(true)} aria-label="Abrir menu"><Menu size={22} /></button>
          <span className="topbar-logo-movel"><LogoMarca tamanho={28} /> <strong>Eco Pontos</strong></span>
          <span className={`estado-ligacao ${ligado ? 'ligado' : ''}`}>
            {realtimeService.disponivel()
              ? <><Radio size={14} aria-hidden /> {ligado ? 'Atualização em tempo real' : 'A ligar…'}</>
              : <><RefreshCcw size={14} aria-hidden /> Atualização periódica</>}
          </span>
        </header>
        <DemoBanner />
        <main id="conteudo" className="app-conteudo" tabIndex={-1}>
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  );
}
