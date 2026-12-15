import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LayoutDashboard, LogIn, Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { utilizador } = useAuth();
  const [aberto, setAberto] = useState(false);
  return (
    <header className="navbar">
      <div className="contentor navbar-interior">
        <Link to="/" className="navbar-logo" aria-label="Eco Pontos — página inicial"><Logo /></Link>
        <button className="icon-btn navbar-menu" onClick={() => setAberto(!aberto)} aria-expanded={aberto} aria-controls="nav-principal" aria-label="Menu">
          {aberto ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav id="nav-principal" className={`navbar-links ${aberto ? 'aberto' : ''}`} aria-label="Navegação principal" onClick={() => setAberto(false)}>
          <NavLink to="/" end>Início</NavLink>
          <a href="#/#como-funciona" onClick={(e) => { const el = document.getElementById('como-funciona'); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); } }}>Como funciona</a>
          <a href="#/#materiais" onClick={(e) => { const el = document.getElementById('materiais'); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); } }}>Materiais</a>
          <NavLink to="/ranking">Ranking</NavLink>
          {utilizador
            ? <Link to="/painel" className="btn btn-primario btn-sm"><LayoutDashboard size={16} aria-hidden /> Abrir painel</Link>
            : <Link to="/login" className="btn btn-primario btn-sm"><LogIn size={16} aria-hidden /> Entrar</Link>}
        </nav>
      </div>
    </header>
  );
}
