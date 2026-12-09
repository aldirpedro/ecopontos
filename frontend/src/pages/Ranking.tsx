import { Info, Play, RefreshCw } from 'lucide-react';
import { useDados } from '../hooks/useDados';
import { rankingService } from '../services/rankingService';
import { RankingPodium } from '../components/RankingPodium';
import { RankingTable } from '../components/RankingTable';
import { AvisoRanking } from '../components/AvisoRanking';
import { Carregamento, ErroEstado } from '../components/Estados';
import { CabecalhoPagina } from '../components/Cabecalho';
import { useAuth } from '../context/AuthContext';
import { formatarDataHora } from '../utils/formatar';
import { useTitulo } from '../hooks/useTitulo';
import { useRevelacaoRanking } from '../hooks/useRevelacaoRanking';
import { emModoDemo } from '../config/env';
import { AnuncioVencedor, HistoricoVencedores } from '../components/Vencedores';

export function Ranking({ publico = false }: { publico?: boolean }) {
  useTitulo('Ranking');
  const { utilizador } = useAuth();
  const { dados, erro, recarregar, aCarregar } = useDados(() => rankingService.obter());
  const { entradas, fase, houveMudanca, repetir } = useRevelacaoRanking(dados);
  return (
    <div className={publico ? 'contentor pagina pagina-publica' : 'pagina'}>
      <CabecalhoPagina sobretitulo={`Competição ao vivo · Ronda ${dados?.ronda ?? 1}`} titulo="Ranking das turmas"
        descricao="A primeira turma a atingir a meta ganha a ronda. Depois todas voltam a 0 e começa uma nova ronda."
        acoes={<>
          {houveMudanca && <button className="btn btn-secundario" onClick={repetir} disabled={fase === 'anterior'}><Play size={16} aria-hidden /> Ver última mudança</button>}
          <button className="btn btn-secundario" onClick={() => recarregar()} disabled={aCarregar}><RefreshCw size={16} aria-hidden className={aCarregar ? 'girar' : ''} /> Atualizar</button>
        </>} />
      {erro ? <ErroEstado mensagem={erro} tentarNovamente={recarregar} /> : !dados ? <Carregamento linhas={6} /> : (
        <>
          <AnuncioVencedor ranking={dados} />
          <section className={`card podio-cartao podio-grande ${fase === 'anterior' ? 'a-revelar' : ''}`} aria-labelledby="t-podio">
            <h2 id="t-podio" className="sr-only">Pódio</h2>
            {emModoDemo && <span className="etiqueta-demo">Dados de demonstração</span>}
            {fase === 'anterior' && <span className="etiqueta-revelar">A atualizar classificação…</span>}
            <RankingPodium entradas={entradas} mostrarMovimento={fase === 'atual'} />
          </section>
          {fase === 'atual' && <AvisoRanking entradas={entradas} ronda={dados.ronda} />}
          <section className="card painel" aria-labelledby="t-class">
            <header className="painel-cabecalho">
              <h2 id="t-class">Classificação completa</h2>
              <span className="texto-suave pequeno">Última atualização: {formatarDataHora(dados.atualizadoEm)}</span>
            </header>
            <RankingTable entradas={entradas} destacarTurmaId={utilizador?.turmaId} mostrarMovimento={fase === 'atual'} />
            <div className="legenda-cores" aria-label="Legenda das cores do progresso">
              <span><i className="ponto-meta ponto-concluida" /> Verde: meta concluída (100%)</span>
              <span><i className="ponto-meta ponto-em-curso" /> Amarelo: em curso (1–99%)</span>
              <span><i className="ponto-meta ponto-nao-iniciada" /> Vermelho: ainda não começou (0%)</span>
            </div>
            <p className="nota"><Info size={15} aria-hidden /> Os pontos mostrados são os da ronda atual.</p>
            <p className="nota"><Info size={15} aria-hidden /> ▲▼ mostram quantos lugares cada turma subiu ou desceu desde a última validação. Critério de desempate ainda por definir pela equipa.</p>
          </section>
          <HistoricoVencedores ranking={dados} />
        </>
      )}
    </div>
  );
}
