import type { PontoEvolucao } from '../types';
import { formatarNumero } from '../utils/formatar';

export function Donut({ segmentos, centro, rotuloCentro }: {
  segmentos: { rotulo: string; valor: number; cor: string }[]; centro: string; rotuloCentro: string;
}) {
  const total = segmentos.reduce((s, x) => s + x.valor, 0) || 1;
  const r = 42, C = 2 * Math.PI * r;
  let acumulado = 0;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 120 120" className="donut" role="img" aria-label={segmentos.map((s) => `${s.rotulo}: ${s.valor}`).join(', ')}>
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--cinza-100)" strokeWidth="16" />
        {segmentos.map((s) => {
          const comp = (s.valor / total) * C;
          const el = (
            <circle key={s.rotulo} cx="60" cy="60" r={r} fill="none" stroke={s.cor} strokeWidth="16"
              strokeDasharray={`${Math.max(0, comp - 2)} ${C}`} strokeDashoffset={-acumulado} transform="rotate(-90 60 60)" />
          );
          acumulado += comp;
          return el;
        })}
        <text x="60" y="56" textAnchor="middle" className="donut-rotulo">{rotuloCentro}</text>
        <text x="60" y="73" textAnchor="middle" className="donut-valor">{centro}</text>
      </svg>
      <ul className="legenda">
        {segmentos.map((s) => (
          <li key={s.rotulo}>
            <span className="legenda-ponto" style={{ background: s.cor }} aria-hidden />
            <span>{s.rotulo}</span>
            <strong>{formatarNumero(s.valor)}</strong>
            <span className="texto-suave">({Math.round((s.valor / total) * 100)}%)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const CORES_LINHA = ['#16803C', '#2563EB', '#CA8A04', '#9333EA'];

export function GraficoEvolucao({ pontos, series }: { pontos: PontoEvolucao[]; series: { id: string; nome: string }[] }) {
  const L = 640, A = 230, m = { t: 12, r: 12, b: 28, l: 44 };
  const max = Math.max(100, ...pontos.flatMap((p) => Object.values(p.valores)));
  const topo = Math.ceil(max / 200) * 200;
  const x = (i: number) => m.l + (i / Math.max(1, pontos.length - 1)) * (L - m.l - m.r);
  const y = (v: number) => A - m.b - (v / topo) * (A - m.t - m.b);
  const grelha = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(topo * f));
  return (
    <figure className="grafico">
      <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Evolução dos pontos validados por turma nos últimos dias">
        {grelha.map((g) => (
          <g key={g}>
            <line x1={m.l} x2={L - m.r} y1={y(g)} y2={y(g)} className="grafico-grelha" />
            <text x={m.l - 8} y={y(g) + 4} textAnchor="end" className="grafico-eixo">{formatarNumero(g)}</text>
          </g>
        ))}
        {pontos.map((p, i) => (i % 3 === 0 || i === pontos.length - 1) && (
          <text key={p.data} x={x(i)} y={A - 8} textAnchor="middle" className="grafico-eixo">
            {new Date(p.data + 'T12:00').toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' })}
          </text>
        ))}
        {series.map((s, si) => {
          const d = pontos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.valores[s.id] ?? 0).toFixed(1)}`).join(' ');
          const ult = pontos[pontos.length - 1];
          return (
            <g key={s.id}>
              <path d={d} fill="none" stroke={CORES_LINHA[si % 4]} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
              {ult && <circle cx={x(pontos.length - 1)} cy={y(ult.valores[s.id] ?? 0)} r="4" fill="#fff" stroke={CORES_LINHA[si % 4]} strokeWidth="2.5" />}
            </g>
          );
        })}
      </svg>
      <figcaption className="legenda legenda-horizontal">
        {series.map((s, si) => (
          <span key={s.id}><span className="legenda-linha" style={{ background: CORES_LINHA[si % 4] }} aria-hidden />Turma {s.nome}</span>
        ))}
      </figcaption>
    </figure>
  );
}
