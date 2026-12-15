import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, UserRound, GraduationCap } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { mensagemErro } from '../services/erros';
import { Spinner } from '../components/Estados';
import { emModoDemo } from '../config/env';
import { ArteNatureza } from '../components/Ilustracoes';
import { useTitulo } from '../hooks/useTitulo';
import { ESCOLA } from '../config/escola';
import { UTILIZADORES_DEMO } from '../demo/dadosDemo';

export const destinoPorPerfil = (perfil: string) => (perfil === 'PROFESSOR' ? '/validacao' : '/minha-turma');

export function Login() {
  useTitulo('Entrar');
  const { utilizador, entrar } = useAuth();
  const navegar = useNavigate();
  const local = useLocation() as { state?: { de?: string } };
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [ver, setVer] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aEntrar, setAEntrar] = useState(false);

  if (utilizador) return <Navigate to={destinoPorPerfil(utilizador.perfil)} replace />;

  async function submeter(e: FormEvent) {
    e.preventDefault();
    if (aEntrar) return;
    if (!email.trim() || !pw) { setErro('Preencha o email e a palavra-passe.'); return; }
    setAEntrar(true); setErro(null);
    try {
      const u = await entrar(email, pw);
      navegar(local.state?.de ?? destinoPorPerfil(u.perfil), { replace: true });
    } catch (err) {
      setErro(mensagemErro(err));
      setAEntrar(false);
    }
  }

  const preencher = (e: string) => { setEmail(e); setPw('demo123'); setErro(null); };

  return (
    <div className="login">
      <aside className="login-arte" aria-hidden>
        <ArteNatureza />
        <div className="login-arte-texto">
          <Logo claro />
          <h2>Cada registo conta para a meta da tua turma.</h2>
          <p>Recolhe, regista e acompanha o progresso em tempo real.</p>
        </div>
      </aside>
      <main className="login-painel" id="conteudo">
        <Link to="/" className="link-voltar"><ArrowLeft size={16} aria-hidden /> Voltar ao início</Link>
        <div className="login-caixa">
          <div className="login-logo-movel"><Logo /></div>
          <h1>Iniciar sessão</h1>
          <p className="texto-suave">Acesso para delegados de turma e professores da {ESCOLA.nome}.</p>
          <form onSubmit={submeter} noValidate>
            <div className="campo">
              <label htmlFor="email">Email da escola</label>
              <div className="input-icone">
                <Mail size={16} aria-hidden />
                <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!erro} aria-describedby={erro ? 'erro-login' : undefined} placeholder={`nome@${ESCOLA.dominio || "escola.pt"}`} />
              </div>
            </div>
            <div className="campo">
              <label htmlFor="pw">Palavra-passe</label>
              <div className="input-icone">
                <Lock size={16} aria-hidden />
                <input id="pw" type={ver ? 'text' : 'password'} autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={!!erro} aria-describedby={erro ? 'erro-login' : undefined} />
                <button type="button" className="icon-btn input-acao" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'} aria-pressed={ver}>
                  {ver ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            {erro && <p className="alerta alerta-erro" id="erro-login" role="alert">{erro}</p>}
            <button type="submit" className="btn btn-primario btn-bloco btn-grande" disabled={aEntrar} aria-busy={aEntrar}>
              {aEntrar ? <><Spinner /> A entrar…</> : 'Entrar'}
            </button>
          </form>
          <p className="login-registo">Ainda não tem conta? <Link to="/registo" className="link">Criar conta com o email da escola</Link></p>

          {emModoDemo && (
            <div className="contas-demo">
              <p><strong>Contas de demonstração</strong>: 4 delegados, um por turma, e 1 professora (palavra-passe <code>demo123</code>)</p>
              <div className="contas-demo-botoes">
                {UTILIZADORES_DEMO.map((u) => {
                  const delegado = u.perfil === 'DELEGADO';
                  const primeiro = u.nome.replace(/^Prof\.?ª? /, '').split(' ')[0];
                  return (
                    <button key={u.id} type="button" className={`conta-demo ${email === u.email ? 'ativa' : ''}`} onClick={() => preencher(u.email)}>
                      {delegado ? <UserRound size={18} aria-hidden /> : <GraduationCap size={18} aria-hidden />}
                      <span><strong>{delegado ? `Turma ${u.turmaNome}` : 'Professor(a)'}</strong><small>{delegado ? `Delegado(a) · ${primeiro}` : u.nome}</small></span>
                    </button>
                  );
                })}
              </div>
              <p className="texto-suave pequeno">Autenticação simulada apenas para demonstração. Em produção é feita pelo backend.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
