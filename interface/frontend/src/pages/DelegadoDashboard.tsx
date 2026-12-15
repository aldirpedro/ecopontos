import { Link } from 'react-router-dom';
import { Award, Clock3, Plus, Sparkles, Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDados } from '../hooks/useDados';
import { turmaService } from '../services/turmaService';
import { rankingService } from '../services/rankingService';
import { registoService } from '../services/registoService';
import { CabecalhoPagina } from '../components/Cabecalho';
import { DashboardStats } from '../components/DashboardStats';
import { EstadoMetaTag, ProgressBar } from '../components/Progresso';
import { Carregamento, ErroEstado, Vazio } from '../components/Estados';
import { ListaAtividade } from '../components/Atividade';
import { MaterialIcon } from '../components/MaterialIcon';
import { NumeroAnimado } from '../components/NumeroAnimado';
import { MATERIAIS, ESTILO_MATERIAL } from '../config/materiais';
import { estadoMeta, formatarNumero, formatarPercentagem, formatarQuantidade, progressoMeta } from '../utils/formatar';
import { useTitulo } from '../hooks/useTitulo';
import type { Registo } from '../types';

export function DelegadoDashboard() {
  useTitulo('A minha turma');
  const { utilizador } = useAuth();
  const id = utilizador!.turmaId!;
  const turma = useDados(() => turmaService.obter(id), [id]);
  const ranking = useDados(() => rankingService.obter());
  const registos = useDados(() => registoService.listar({ tamanho: 500 }));

  const t = turma.dados;
  const posicao = ranking.dados?.entradas.find((e) => e.turmaId === id)?.posicao;
  const todos: Registo[] = registos.dados?.itens ?? [];
  const pendentes = todos.filter((r) => r.estado === 'PENDENTE').length;
  const p = t ? progressoMeta(t.pontos, t.meta) : null;

  if (turma.erro) return <div className="pagina"><ErroEstado mensagem={turma.erro} tentarNovamente={turma.recarregar} /></div>;

  return (
    <div className="pagina">
      <CabecalhoPagina sobretitulo="Painel do delegado" titulo={t ? `Turma ${t.nome}` : 'A minha turma'}
        descricao={t ? `${t.ano} · Delegado(a): ${t.delegadoNome}` : undefined}
        acoes={<Link to="/registar" className="btn btn-primario btn-grande"><Plus size={18} aria-hidden /> Novo registo</Link>} />

      {!t || !p ? <Carregamento linhas={4} /> : (
        <>
          <section className={`card meta-heroi meta-heroi-${estadoMeta(t.pontos, t.meta)}`} aria-labelledby="t-meta">
            <div className="meta-heroi-texto">
              <h2 id="t-meta"><Target size={20} aria-hidden /> Meta da turma <EstadoMetaTag estado={estadoMeta(t.pontos, t.meta)} /></h2>
              <p className="meta-heroi-valor"><NumeroAnimado valor={t.pontos} /> <span>/ {formatarNumero(t.meta)} pts</span></p>
              <ProgressBar pontos={t.pontos} meta={t.meta} rotulo="Progresso da meta da turma" />
              <p className="meta-heroi-rodape">
                <strong>{formatarPercentagem(p.percentagem)}</strong> da meta ·{' '}
                {p.alcancada ? <span className="meta-alcancada">Meta alcançada! Continuem a reciclar para manter o lugar no pódio.</span> : t.pontos === 0 ? <>ainda não começaram — faltam <strong>{formatarNumero(p.emFalta)} pts</strong></> : <>faltam <strong>{formatarNumero(p.emFalta)} pts</strong></>}
              </p>
            </div>
            <div className="meta-anel" aria-hidden>
              <svg viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="12" />
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--cor-anel)" strokeWidth="12" strokeLinecap="round"
                  strokeDasharray={`${(p.largura / 100) * 314} 314`} transform="rotate(-90 60 60)" className="meta-anel-arco" />
              </svg>
              <span>{formatarPercentagem(p.percentagem)}</span>
            </div>
          </section>

          <DashboardStats stats={[
            { rotulo: 'Pontuação atual', valor: <NumeroAnimado valor={t.pontos} />, detalhe: 'Pontos validados', Icone: Sparkles, tom: 'verde' },
            { rotulo: 'Posição no ranking', valor: posicao ? `${posicao}.º` : '—', detalhe: posicao && posicao <= 3 ? 'No pódio!' : 'Fora do pódio — força!', Icone: Award, tom: 'violeta' },
            { rotulo: 'Registos pendentes', valor: pendentes, detalhe: 'A aguardar professor', Icone: Clock3, tom: 'ambar' },
          ]} />
        </>
      )}

      <div className="grelha-dash">
        <section className="card painel" aria-labelledby="t-cat">
          <header className="painel-cabecalho"><h2 id="t-cat">Recolhido por categoria</h2></header>
          {!registos.dados ? <Carregamento /> : (
            <ul className="categorias">
              {MATERIAIS.map((m) => {
                const e = ESTILO_MATERIAL[m.id];
                const aprov = todos.filter((r) => r.material === m.id && r.estado === 'APROVADO');
                const qtd = Math.round(aprov.reduce((s, r) => s + r.quantidade, 0) * 10) / 10;
                const pts = aprov.reduce((s, r) => s + (r.pontos ?? 0), 0);
                const max = Math.max(1, ...MATERIAIS.map((mm) => todos.filter((r) => r.material === mm.id && r.estado === 'APROVADO').reduce((s, r) => s + (r.pontos ?? 0), 0)));
                return (
                  <li key={m.id}>
                    <span className="atividade-icone" style={{ background: e.corFundo, color: e.cor }}><MaterialIcon material={m.id} size={18} /></span>
                    <div className="categoria-info">
                      <div className="categoria-linha"><strong>{e.curto}</strong><span>{formatarQuantidade(qtd, m.unidade)} · <strong>{formatarNumero(pts)} pts</strong></span></div>
                      <div className="barra-mini"><div style={{ width: `${(pts / max) * 100}%`, background: e.cor }} /></div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <section className="card painel" aria-labelledby="t-rec">
          <header className="painel-cabecalho"><h2 id="t-rec">Registos recentes</h2><Link to="/historico" className="link">Histórico completo</Link></header>
          {registos.erro ? <ErroEstado mensagem={registos.erro} tentarNovamente={registos.recarregar} />
            : !registos.dados ? <Carregamento />
            : todos.length === 0 ? <Vazio titulo="Ainda não há registos" texto="Comece por registar o primeiro material recolhido." acao={<Link to="/registar" className="btn btn-primario">Novo registo</Link>} />
            : <ListaAtividade registos={todos.slice(0, 6)} />}
        </section>
      </div>
    </div>
  );
}
