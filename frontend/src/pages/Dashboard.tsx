import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, Recycle, Sparkles, Users } from 'lucide-react';
import { useDados } from '../hooks/useDados';
import { turmaService } from '../services/turmaService';
import { rankingService } from '../services/rankingService';
import { registoService } from '../services/registoService';
import { DashboardStats } from '../components/DashboardStats';
import { RankingPodium } from '../components/RankingPodium';
import { ProgressCard } from '../components/Progresso';
import { MaterialCard } from '../components/MaterialCard';
import { Donut, GraficoEvolucao } from '../components/Graficos';
import { ListaAtividade } from '../components/Atividade';
import { Carregamento, ErroEstado, Vazio } from '../components/Estados';
import { CabecalhoPagina } from '../components/Cabecalho';
import { NumeroAnimado } from '../components/NumeroAnimado';
import { materialPorId } from '../config/materiais';
import { useAuth } from '../context/AuthContext';
import { useTitulo } from '../hooks/useTitulo';
import { useRevelacaoRanking } from '../hooks/useRevelacaoRanking';
import { AvisoRanking } from '../components/AvisoRanking';
import { formatarDataHora } from '../utils/formatar';

export function Dashboard() {
  useTitulo('Painel geral');
  const { utilizador } = useAuth();
  const resumo = useDados(() => turmaService.resumo());
  const ranking = useDados(() => rankingService.obter());
  const evolucao = useDados(() => turmaService.evolucao(14));
  const recentes = useDados(() => registoService.listar({ tamanho: 6 }));
  const rev = useRevelacaoRanking(ranking.dados);

  const r = resumo.dados;
  const professor = utilizador?.perfil === 'PROFESSOR';
  return (
    <div className="pagina">
      <CabecalhoPagina
        sobretitulo={`Olá, ${utilizador?.nome.split(' ').slice(0, utilizador?.perfil === 'PROFESSOR' ? 3 : 1).join(' ')}`}
        titulo="Painel geral"
        descricao="Visão global da competição de reciclagem entre as quatro turmas."
        acoes={professor
          ? <Link to="/validacao" className="btn btn-primario">Validar registos <ArrowRight size={16} aria-hidden /></Link>
          : <Link to="/registar" className="btn btn-primario">Novo registo <ArrowRight size={16} aria-hidden /></Link>}
      />

      {resumo.erro ? <ErroEstado mensagem={resumo.erro} tentarNovamente={resumo.recarregar} /> : !r ? <Carregamento linhas={2} /> : (
        <DashboardStats stats={[
          { rotulo: 'Pontos validados', valor: <NumeroAnimado valor={r.totalPontos} />, detalhe: 'Soma das turmas na ronda atual', Icone: Sparkles, tom: 'verde' },
          { rotulo: 'Registos efetuados', valor: <NumeroAnimado valor={r.totalRegistos} />, detalhe: `${r.registosAprovados} aprovados · ${r.registosRejeitados} rejeitados`, Icone: Recycle, tom: 'azul' },
          { rotulo: 'Registos pendentes', valor: <NumeroAnimado valor={r.registosPendentes} />, detalhe: 'A aguardar validação', Icone: Clock3, tom: 'ambar' },
          { rotulo: 'Turmas participantes', valor: r.turmasParticipantes, detalhe: 'Competição inicial', Icone: Users, tom: 'violeta' },
        ]} />
      )}

      <div className="grelha-dash">
        <section className="card painel" aria-labelledby="t-podio">
          <header className="painel-cabecalho">
            <h2 id="t-podio">Pódio Top 3 <small className="texto-suave">· Ronda {ranking.dados?.ronda ?? 1}</small></h2>
            <Link to="/ranking" className="link">Classificação completa</Link>
          </header>
          {ranking.erro ? <ErroEstado mensagem={ranking.erro} tentarNovamente={ranking.recarregar} />
            : !ranking.dados ? <Carregamento /> : <>
              <RankingPodium entradas={rev.entradas} compacto mostrarMovimento={rev.fase === 'atual'} />
              <p className="texto-suave pequeno centro">Atualizado {formatarDataHora(ranking.dados.atualizadoEm)}</p>
              {rev.fase === 'atual' && <AvisoRanking entradas={rev.entradas} ronda={ranking.dados.ronda} />}
            </>}
        </section>
        <section className="card painel" aria-labelledby="t-estado">
          <header className="painel-cabecalho"><h2 id="t-estado">Registos por estado</h2></header>
          {!r ? <Carregamento /> : (
            <Donut rotuloCentro="Total" centro={String(r.totalRegistos)} segmentos={[
              { rotulo: 'Aprovados', valor: r.registosAprovados, cor: '#16A34A' },
              { rotulo: 'Pendentes', valor: r.registosPendentes, cor: '#F59E0B' },
              { rotulo: 'Rejeitados', valor: r.registosRejeitados, cor: '#DC2626' },
            ]} />
          )}
        </section>
      </div>

      <section aria-labelledby="t-prog" className="bloco">
        <h2 id="t-prog" className="titulo-bloco">Progresso das turmas</h2>
        {!ranking.dados ? <Carregamento /> : (
          <div className="grelha-4">
            {ranking.dados.entradas.map((e) => (
              <ProgressCard key={e.turmaId} nome={e.turmaNome} pontos={e.pontos} meta={e.meta} posicao={e.posicao} destaque={e.turmaId === utilizador?.turmaId} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="t-mat" className="bloco">
        <h2 id="t-mat" className="titulo-bloco">Materiais reciclados <small className="texto-suave">— totais por material e unidade (não se somam kg com unidades)</small></h2>
        {!r ? <Carregamento /> : (
          <div className="grelha-4">
            {r.porMaterial.map((m) => (
              <MaterialCard key={m.material} material={m.material} nome={materialPorId(m.material).nome} unidade={m.unidade} total={m.quantidadeAprovada} pendente={m.quantidadePendente} />
            ))}
          </div>
        )}
      </section>

      <div className="grelha-dash">
        <section className="card painel" aria-labelledby="t-evo">
          <header className="painel-cabecalho"><h2 id="t-evo">Evolução dos pontos <small className="texto-suave">· últimos 14 dias</small></h2></header>
          {evolucao.erro ? <ErroEstado mensagem={evolucao.erro} tentarNovamente={evolucao.recarregar} />
            : !evolucao.dados || !ranking.dados ? <Carregamento />
            : <GraficoEvolucao pontos={evolucao.dados} series={ranking.dados.entradas.map((e) => ({ id: e.turmaId, nome: e.turmaNome }))} />}
        </section>
        <section className="card painel" aria-labelledby="t-ativ">
          <header className="painel-cabecalho">
            <h2 id="t-ativ">Últimas atividades</h2>
            <Link to="/historico" className="link">Ver tudo</Link>
          </header>
          {recentes.erro ? <ErroEstado mensagem={recentes.erro} tentarNovamente={recentes.recarregar} />
            : !recentes.dados ? <Carregamento />
            : recentes.dados.itens.length === 0 ? <Vazio titulo="Ainda sem atividade" texto="Os registos aparecerão aqui." />
            : <ListaAtividade registos={recentes.dados.itens} />}
        </section>
      </div>
    </div>
  );
}
