import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, ClipboardList, Leaf, Recycle, School, Trophy, Users } from 'lucide-react';
import { Foto } from '../components/Ilustracoes';
import { IMAGENS } from '../config/imagens';
import { HeroCarrossel } from '../components/HeroCarrossel';
import { useRevelacaoScroll } from '../hooks/useRevelacaoScroll';
import { MATERIAIS } from '../config/materiais';
import { MaterialCard } from '../components/MaterialCard';
import { RankingPodium } from '../components/RankingPodium';
import { useDados } from '../hooks/useDados';
import { rankingService } from '../services/rankingService';
import { Carregamento, ErroEstado } from '../components/Estados';
import { useTitulo } from '../hooks/useTitulo';
import { emModoDemo } from '../config/env';
import { AvisoRanking } from '../components/AvisoRanking';

const PASSOS = [
  { Icone: Recycle, titulo: 'Recolher', texto: 'Cada turma separa papel, plástico, vidro e pilhas nos ecopontos da escola.' },
  { Icone: ClipboardList, titulo: 'Registar', texto: 'O delegado regista o material, a quantidade e a data na plataforma.' },
  { Icone: BadgeCheck, titulo: 'Validar', texto: 'A professora confirma a recolha. Só os registos aprovados dão pontos.' },
  { Icone: Trophy, titulo: 'Competir', texto: 'Os pontos atualizam as metas e o ranking das quatro turmas.' },
];

export function Home() {
  useTitulo('Início');
  const { dados: ranking, aCarregar, erro, recarregar } = useDados(() => rankingService.obter());
  useRevelacaoScroll(ranking, erro);
  return (
    <>
      <section className="hero">
        <HeroCarrossel />
        <div className="hero-veu" aria-hidden />
        <div className="contentor hero-conteudo">
          <span className="hero-etiqueta"><Leaf size={15} aria-hidden /> Competição escolar de reciclagem</span>
          <h1>Reciclar hoje,<br /><span>transformar o amanhã.</span></h1>
          <p>O Eco Pontos transforma a reciclagem numa competição saudável entre quatro turmas. Recolham materiais, acumulem pontos validados pela professora e conquistem o pódio.</p>
          <div className="hero-acoes">
            <Link to="/ranking" className="btn btn-primario btn-grande"><Trophy size={18} aria-hidden /> Ver ranking</Link>
            <Link to="/login" className="btn btn-vidro btn-grande">Entrar na plataforma <ArrowRight size={18} aria-hidden /></Link>
          </div>
          <ul className="hero-factos">
            <li><Users size={18} aria-hidden /><span><strong>4</strong> turmas</span></li>
            <li><Recycle size={18} aria-hidden /><span><strong>4</strong> materiais</span></li>
            <li><BadgeCheck size={18} aria-hidden /><span>Pontos <strong>validados</strong></span></li>
          </ul>
        </div>
      </section>

      <section className="seccao" id="como-funciona" aria-labelledby="t-como">
        <div className="contentor">
          <header className="seccao-cabecalho">
            <span className="sobretitulo">Como funciona</span>
            <h2 id="t-como">Da recolha ao pódio em quatro passos</h2>
            <p>Um processo simples, transparente e justo para todas as turmas.</p>
          </header>
          <ol className="passos">
            {PASSOS.map(({ Icone, titulo, texto }, i) => (
              <li key={titulo} className="card passo">
                <span className="passo-num" aria-hidden>{i + 1}</span>
                <span className="passo-icone"><Icone size={24} aria-hidden /></span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="seccao seccao-suave" id="materiais" aria-labelledby="t-mat">
        <div className="contentor">
          <header className="seccao-cabecalho">
            <span className="sobretitulo">Materiais</span>
            <h2 id="t-mat">O que podemos reciclar</h2>
            <p>Cada material tem a sua cor, o seu ícone e a sua unidade de registo.</p>
          </header>
          <div className="grelha-materiais">
            {MATERIAIS.map((m) => <MaterialCard key={m.id} material={m.id} nome={m.nome} unidade={m.unidade} />)}
          </div>
        </div>
      </section>

      <section className="seccao" aria-labelledby="t-rank">
        <div className="contentor">
          <header className="seccao-cabecalho">
            <span className="sobretitulo">Classificação</span>
            <h2 id="t-rank">Quem lidera a competição?</h2>
            {emModoDemo && <p className="etiqueta-demo">Dados de demonstração</p>}
          </header>
          <div className="card podio-cartao">
            {aCarregar && !ranking ? <Carregamento /> : erro ? <ErroEstado mensagem={erro} tentarNovamente={recarregar} /> : ranking && <><RankingPodium entradas={ranking.entradas} /><AvisoRanking entradas={ranking.entradas} ronda={ranking.ronda} /></>}
            <div className="acoes-centro"><Link to="/ranking" className="btn btn-secundario">Ver classificação completa <ArrowRight size={16} aria-hidden /></Link></div>
          </div>
        </div>
      </section>

      <section className="seccao impacto" aria-labelledby="t-imp">
        <div className="contentor impacto-grelha">
          <div className="impacto-foto">
            <Foto imagem={IMAGENS.escola} className="impacto-foto-img" />
            <img className="selo-escola" src="imagens/logo-escola.png" alt="Escola Profissional do Fundão" />
          </div>
          <div>
            <span className="sobretitulo sobretitulo-claro">Impacto coletivo</span>
            <h2 id="t-imp">Pequenos gestos, grande diferença</h2>
            <p>Quando separamos corretamente os resíduos, os materiais voltam a ser usados, poupam-se recursos naturais e reduz-se o lixo enviado para aterro.</p>
            <ul className="impacto-lista">
              <li><Leaf size={18} aria-hidden /> Menos resíduos indiferenciados na escola</li>
              <li><School size={18} aria-hidden /> Hábitos sustentáveis partilhados por toda a comunidade</li>
              <li><Recycle size={18} aria-hidden /> Pilhas recolhidas em segurança, longe do lixo comum</li>
            </ul>
            <Link to="/login" className="btn btn-claro btn-grande">Participar com a minha turma <ArrowRight size={18} aria-hidden /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
