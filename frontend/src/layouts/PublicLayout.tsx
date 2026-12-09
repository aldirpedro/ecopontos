import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Rodape } from '../components/Rodape';

export function PublicLayout({ children }: { children?: React.ReactNode }) {
  return (
    <div className="publico">
      <a href="#conteudo" className="saltar" onClick={(e) => { e.preventDefault(); document.getElementById('conteudo')?.focus(); }}>Saltar para o conteúdo</a>
      <Navbar />
      <main id="conteudo" tabIndex={-1}>{children ?? <Outlet />}</main>
      <Rodape />
    </div>
  );
}
