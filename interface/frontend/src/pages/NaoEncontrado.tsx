import { Link } from 'react-router-dom';
import { Vazio } from '../components/Estados';
export function NaoEncontrado() {
  return <div className="pagina contentor"><Vazio titulo="Página não encontrada" texto="O endereço que procura não existe." acao={<Link to="/" className="btn btn-primario">Voltar ao início</Link>} /></div>;
}
export function SemPermissao() {
  return <div className="pagina"><Vazio titulo="Sem permissão" texto="O seu perfil não tem acesso a esta área." acao={<Link to="/painel" className="btn btn-primario">Ir para o painel</Link>} /></div>;
}
