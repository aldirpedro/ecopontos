import { NavLink } from 'react-router-dom';
import { ClipboardCheck, History, Home, LayoutDashboard, LogOut, PlusCircle, Trophy, UserCheck, Users } from 'lucide-react';
import { utilizadorService } from '../services/utilizadorService';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';
import { useDados } from '../hooks/useDados';
import { registoService } from '../services/registoService';

export function Sidebar({ aberta, aoFechar }: { aberta: boolean; aoFechar: () => void }) {
  const { utilizador, sair } = useAuth();
  const professor = utilizador?.perfil === 'PROFESSOR';
  const { dados: pendentes } = useDados(
    () => professor ? registoService.listar({ estado: 'PENDENTE', tamanho: 1 }).then((p) => p.total) : Promise.resolve(0),
    [professor],
  );
  const { dados: contasPendentes } = useDados(
    () => professor ? utilizadorService.pedidos().then((l) => l.filter((p) => p.estado === 'PENDENTE').length) : Promise.resolve(0),
    [professor],
  );
  const links = [
    { to: '/painel', texto: 'Painel geral', Icone: LayoutDashboard },
    ...(professor ? [
      { to: '/validacao', texto: 'Validação', Icone: ClipboardCheck, contador: pendentes ?? 0 },
    ] : [
      { to: '/minha-turma', texto: 'A minha turma', Icone: Users },
      { to: '/registar', texto: 'Registar material', Icone: PlusCircle },
    ]),
    { to: '/ranking', texto: 'Ranking', Icone: Trophy },
    { to: '/historico', texto: 'Histórico', Icone: History },
    ...(professor ? [{ to: '/utilizadores', texto: 'Contas da escola', Icone: UserCheck, contador: contasPendentes ?? 0 }] : []),
  ];
  const iniciais = utilizador?.nome.replace(/^Prof\.ª?\s/, '').split(' ').map((p) => p[0]).slice(0, 2).join('') ?? '';
  return (
    <>
      <div className={`sidebar-fundo ${aberta ? 'visivel' : ''}`} onClick={aoFechar} aria-hidden />
      <aside className={`sidebar ${aberta ? 'aberta' : ''}`} aria-label="Menu da aplicação">
        <div className="sidebar-logo"><Logo claro subtitulo="Reciclagem escolar" /></div>
        <nav className="sidebar-nav" onClick={aoFechar}>
          {links.map(({ to, texto, Icone, contador }) => (
            <NavLink key={to} to={to} className="sidebar-link">
              <Icone size={19} aria-hidden />
              <span>{texto}</span>
              {!!contador && <span className="sidebar-contador" aria-label={`${contador} pendentes`}>{contador}</span>}
            </NavLink>
          ))}
          <div className="sidebar-separador" />
          <NavLink to="/" end className="sidebar-link"><Home size={19} aria-hidden /><span>Página inicial</span></NavLink>
        </nav>
        {utilizador && (
          <div className="sidebar-utilizador">
            <span className="avatar">{iniciais}</span>
            <div className="sidebar-utilizador-info">
              <strong>{utilizador.nome}</strong>
              <small>{professor ? 'Professor(a)' : `Delegado(a) · ${utilizador.turmaNome}`}</small>
            </div>
            <button className="icon-btn icon-btn-claro" onClick={sair} aria-label="Terminar sessão" title="Terminar sessão"><LogOut size={18} /></button>
          </div>
        )}
      </aside>
    </>
  );
}
