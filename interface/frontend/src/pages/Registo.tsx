import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, GraduationCap, Lock, Mail, UserRound, Users } from 'lucide-react';
import { Logo } from '../components/Logo';
import { ArteNatureza } from '../components/Ilustracoes';
import { Spinner } from '../components/Estados';
import { useTitulo } from '../hooks/useTitulo';
import { useDados } from '../hooks/useDados';
import { turmaService } from '../services/turmaService';
import { authService } from '../services/authService';
import { emModoDemo } from '../config/env';
import { mensagemErro } from '../services/erros';
import { ESCOLA, emailDaEscola } from '../config/escola';
import type { Perfil, PedidoRegisto } from '../types';

export function Registo() {
  useTitulo('Criar conta');
  const turmas = useDados(() => turmaService.listar());
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [perfil, setPerfil] = useState<Perfil>('DELEGADO');
  const [turmaId, setTurmaId] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [ver, setVer] = useState(false);
  const [tocado, setTocado] = useState(false);
  const [aEnviar, setAEnviar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [feito, setFeito] = useState<PedidoRegisto | null>(null);

  const erros = {
    nome: nome.trim().length < 3 ? 'Indique o nome completo.' : null,
    email: !email.trim() ? 'Indique o email da escola.' : !emailDaEscola(email) ? `Use o email institucional (@${ESCOLA.dominio}). Emails pessoais não são aceites.` : null,
    turma: perfil === 'DELEGADO' && !turmaId ? 'Escolha a sua turma.' : null,
    pw: pw.length < 8 ? 'Mínimo de 8 caracteres.' : null,
    pw2: pw2 !== pw ? 'As palavras-passe não coincidem.' : null,
  };
  const valido = Object.values(erros).every((e) => !e);

  async function submeter(e: FormEvent) {
    e.preventDefault();
    setTocado(true);
    if (!valido || aEnviar) { document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); return; }
    setAEnviar(true); setErro(null);
    try {
      setFeito(await authService.registar({ nome, email, palavraPasse: pw, perfil, turmaId: perfil === 'DELEGADO' ? turmaId : undefined }));
    } catch (err) { setErro(mensagemErro(err)); }
    finally { setAEnviar(false); }
  }

  const inv = (c: keyof typeof erros) => tocado && !!erros[c];

  return (
    <div className="login">
      <aside className="login-arte" aria-hidden>
        <ArteNatureza />
        <div className="login-arte-texto">
          <Logo claro />
          <h2>Junta-te à competição de reciclagem da tua escola.</h2>
          <p>Registo exclusivo para alunos e professores da {ESCOLA.nome}.</p>
        </div>
      </aside>
      <main className="login-painel" id="conteudo">
        <Link to="/login" className="link-voltar"><ArrowLeft size={16} aria-hidden /> Voltar ao início de sessão</Link>
        <div className="login-caixa">
          <div className="login-logo-movel"><Logo /></div>
          {feito ? (
            <div className="registo-feito" role="status">
              <div className="sucesso-icone"><CheckCircle2 size={40} aria-hidden /></div>
              <h1>Pedido enviado!</h1>
              <p>Obrigado, <strong>{feito.nome}</strong>. A sua conta <strong>{feito.email}</strong> foi criada e aguarda a confirmação da professora.</p>
              <p className="texto-suave">Depois de aprovada, pode entrar com o email da escola e a palavra-passe.</p>
              <Link to="/login" className="btn btn-primario btn-grande">Ir para o início de sessão</Link>
            </div>
          ) : (
            <>
              <h1>Criar conta</h1>
              <p className="texto-suave">Use o seu email da escola <strong>@{ESCOLA.dominio || '…'}</strong>. A conta fica ativa depois de a professora confirmar o seu perfil.</p>
              {!ESCOLA.dominio && <p className="alerta alerta-erro">O domínio de email da escola ainda não está configurado (VITE_DOMINIO_ESCOLA).</p>}
              <form onSubmit={submeter} noValidate>
                <div className="campo">
                  <label htmlFor="r-nome">Nome completo</label>
                  <div className="input-icone"><UserRound size={16} aria-hidden />
                    <input id="r-nome" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} aria-invalid={inv('nome')} aria-describedby="e-nome" />
                  </div>
                  {inv('nome') && <p className="erro-campo" id="e-nome">{erros.nome}</p>}
                </div>
                <div className="campo">
                  <label htmlFor="r-email">Email da escola</label>
                  <div className="input-icone"><Mail size={16} aria-hidden />
                    <input id="r-email" type="email" autoComplete="email" placeholder={`nome@${ESCOLA.dominio}`} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={inv('email')} aria-describedby="e-email" />
                  </div>
                  {inv('email') ? <p className="erro-campo" id="e-email">{erros.email}</p> : <p className="ajuda">Só são aceites contas @{ESCOLA.dominio}.</p>}
                </div>
                <fieldset className="campo">
                  <legend>Sou</legend>
                  <div className="seletor-perfil">
                    <label className={`opcao-perfil ${perfil === 'DELEGADO' ? 'selecionado' : ''}`}>
                      <input type="radio" name="perfil" checked={perfil === 'DELEGADO'} onChange={() => setPerfil('DELEGADO')} />
                      <Users size={20} aria-hidden /><span><strong>Delegado(a) de turma</strong><small>Regista os materiais da turma</small></span>
                    </label>
                    <label className={`opcao-perfil ${perfil === 'PROFESSOR' ? 'selecionado' : ''} ${emModoDemo ? 'indisponivel' : ''}`}>
                      <input type="radio" name="perfil" checked={perfil === 'PROFESSOR'} disabled={emModoDemo} onChange={() => setPerfil('PROFESSOR')} />
                      <GraduationCap size={20} aria-hidden /><span><strong>Professor(a)</strong><small>{emModoDemo ? 'Já existe: só é preciso um professor' : 'Valida os registos'}</small></span>
                    </label>
                  </div>
                </fieldset>
                {perfil === 'DELEGADO' && (
                  <div className="campo">
                    <label htmlFor="r-turma">Turma</label>
                    <select id="r-turma" value={turmaId} onChange={(e) => setTurmaId(e.target.value)} aria-invalid={inv('turma')} aria-describedby="e-turma">
                      <option value="">Escolha a turma…</option>
                      {(turmas.dados ?? []).map((t) => <option key={t.id} value={t.id} disabled={!!t.delegadoNome}>Turma {t.nome}{t.delegadoNome ? ' (já tem delegado)' : ''}</option>)}
                    </select>
                    {inv('turma') && <p className="erro-campo" id="e-turma">{erros.turma}</p>}
                  </div>
                )}
                <div className="grelha-2">
                  <div className="campo">
                    <label htmlFor="r-pw">Palavra-passe</label>
                    <div className="input-icone"><Lock size={16} aria-hidden />
                      <input id="r-pw" type={ver ? 'text' : 'password'} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={inv('pw')} aria-describedby="e-pw" />
                      <button type="button" className="icon-btn input-acao" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}>{ver ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                    </div>
                    {inv('pw') ? <p className="erro-campo" id="e-pw">{erros.pw}</p> : <p className="ajuda">Mínimo 8 caracteres.</p>}
                  </div>
                  <div className="campo">
                    <label htmlFor="r-pw2">Confirmar palavra-passe</label>
                    <div className="input-icone"><Lock size={16} aria-hidden />
                      <input id="r-pw2" type={ver ? 'text' : 'password'} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} aria-invalid={inv('pw2')} aria-describedby="e-pw2" />
                    </div>
                    {inv('pw2') && <p className="erro-campo" id="e-pw2">{erros.pw2}</p>}
                  </div>
                </div>
                {erro && <p className="alerta alerta-erro" role="alert">{erro}</p>}
                <button type="submit" className="btn btn-primario btn-bloco btn-grande" disabled={aEnviar} aria-busy={aEnviar}>
                  {aEnviar ? <><Spinner /> A criar conta…</> : 'Criar conta'}
                </button>
              </form>
              <p className="login-registo">Já tem conta? <Link to="/login" className="link">Iniciar sessão</Link></p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
