import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export function Rodape() {
  return (
    <footer className="rodape">
      <div className="contentor rodape-grelha">
        <div>
          <Logo claro />
          <p>Plataforma de incentivo à reciclagem da Escola Profissional do Fundão. Projeto académico desenvolvido em Java/Jakarta EE e React.</p>
        </div>
        <nav aria-label="Ligações do rodapé">
          <h2>Plataforma</h2>
          <Link to="/ranking">Ranking</Link>
          <Link to="/login">Entrar</Link>
          <Link to="/registo">Criar conta</Link>
        </nav>
        <div>
          <h2>Separar bem</h2>
          <p><span className="ponto-cor" style={{ background: '#2563EB' }} /> Azul — papel e cartão</p>
          <p><span className="ponto-cor" style={{ background: '#EAB308' }} /> Amarelo — plástico e metal</p>
          <p><span className="ponto-cor" style={{ background: '#16A34A' }} /> Verde — vidro</p>
          <p><span className="ponto-cor" style={{ background: '#DC2626' }} /> Pilhão — pilhas</p>
        </div>
      </div>
      <div className="contentor rodape-base">© {new Date().getFullYear()} Eco Pontos · Projeto escolar · Reciclar hoje, transformar o amanhã.</div>
    </footer>
  );
}
