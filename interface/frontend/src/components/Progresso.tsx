import { CheckCircle2, CircleDashed, Hourglass, Target } from 'lucide-react';
import { estadoMeta, formatarNumero, formatarPercentagem, progressoMeta, TEXTO_ESTADO_META, type EstadoMeta } from '../utils/formatar';
import { NumeroAnimado } from './NumeroAnimado';

const ICONE_ESTADO = { concluida: CheckCircle2, 'em-curso': Hourglass, 'nao-iniciada': CircleDashed };

/** Etiqueta com texto + ícone (a cor nunca é o único indicador). */
export function EstadoMetaTag({ estado }: { estado: EstadoMeta }) {
  const I = ICONE_ESTADO[estado];
  return <span className={`tag-meta tag-${estado}`}><I size={13} aria-hidden />{TEXTO_ESTADO_META[estado]}</span>;
}

/** Barra 0–100%: verde concluída, amarelo em curso, vermelho ainda não começou. */
export function ProgressBar({ pontos, meta, rotulo }: { pontos: number; meta: number; rotulo: string }) {
  const p = progressoMeta(pontos, meta);
  const estado = estadoMeta(pontos, meta);
  return (
    <div
      className={`progress progress-${estado}`}
      role="progressbar"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(p.largura)}
      aria-valuetext={`${formatarPercentagem(p.percentagem)} da meta — ${TEXTO_ESTADO_META[estado]}`}
    >
      <div className="progress-barra" style={{ width: `${p.largura}%` }} />
    </div>
  );
}

export function ProgressCard({ nome, pontos, meta, posicao, destaque = false, subtitulo }: {
  nome: string; pontos: number; meta: number; posicao?: number; destaque?: boolean; subtitulo?: string;
}) {
  const p = progressoMeta(pontos, meta);
  const estado = estadoMeta(pontos, meta);
  return (
    <article className={`card progress-card progress-card-${estado} ${destaque ? 'progress-card-destaque' : ''}`}>
      <header className="progress-card-topo">
        <div className="avatar-turma" aria-hidden>{nome.replace(/[^0-9A-Z]/g, '').slice(0, 3)}</div>
        <div>
          <h3>Turma {nome}</h3>
          {subtitulo && <p className="texto-suave">{subtitulo}</p>}
        </div>
        {posicao && <span className="posicao-pill" title="Posição no ranking">{posicao}.º</span>}
      </header>
      <div className="progress-card-valores">
        <span className="pontos-grandes"><NumeroAnimado valor={pontos} /> <small>pts</small></span>
        <span className="texto-suave"><Target size={14} aria-hidden /> Meta {formatarNumero(meta)}</span>
      </div>
      <ProgressBar pontos={pontos} meta={meta} rotulo={`Progresso da turma ${nome}`} />
      <footer className="progress-card-rodape">
        <strong className={`pct-${estado}`}>{formatarPercentagem(p.percentagem)}</strong>
        <EstadoMetaTag estado={estado} />
      </footer>
      {!p.alcancada && <p className="texto-suave pequeno">Faltam {formatarNumero(p.emFalta)} pts</p>}
    </article>
  );
}
