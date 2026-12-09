/** Cenas ilustradas do recinto escolar para o carrossel da página inicial.
 *  Substituem as fotografias enquanto a escola não fornecer fotos reais (ver config/imagens.ts). */

export type Cena = 'CONTENTORES' | 'PLASTICO' | 'PAPEL' | 'VIDRO' | 'PILHAS';

const ECOPONTO: Record<Exclude<Cena, 'CONTENTORES'>, { cor: string; escura: string; rotulo: string }> = {
  PLASTICO: { cor: '#FACC15', escura: '#CA8A04', rotulo: 'EMBALAGENS' },
  PAPEL: { cor: '#2563EB', escura: '#1E40AF', rotulo: 'PAPEL' },
  VIDRO: { cor: '#16A34A', escura: '#166534', rotulo: 'VIDRO' },
  PILHAS: { cor: '#DC2626', escura: '#991B1B', rotulo: 'PILHÃO' },
};

function Fundo({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`ceu-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0F3D24" />
          <stop offset=".7" stopColor="#2F6B3F" />
          <stop offset="1" stopColor="#6B9E5B" />
        </linearGradient>
        <radialGradient id={`sol-${id}`} cx=".78" cy=".2" r=".45">
          <stop offset="0" stopColor="#FDE68A" stopOpacity=".6" />
          <stop offset="1" stopColor="#FDE68A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#ceu-${id})`} />
      <rect width="1600" height="900" fill={`url(#sol-${id})`} />
    </>
  );
}

/** Edifício da escola ao fundo. */
function Escola() {
  return (
    <g opacity=".9">
      <rect x="760" y="330" width="760" height="330" fill="#E7E5DA" />
      <rect x="760" y="318" width="760" height="22" fill="#B45309" />
      <rect x="1040" y="250" width="200" height="90" fill="#E7E5DA" />
      <rect x="1030" y="240" width="220" height="16" fill="#B45309" />
      <rect x="1080" y="270" width="120" height="34" rx="4" fill="#14532D" />
      <text x="1140" y="294" textAnchor="middle" fontFamily="Poppins, Inter, sans-serif" fontWeight="700" fontSize="20" fill="#DCFCE7">ESCOLA</text>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i}>
          <rect x={790 + i * 92} y="370" width="56" height="70" rx="3" fill="#7DA9C9" />
          <rect x={790 + i * 92} y="480" width="56" height="70" rx="3" fill="#7DA9C9" />
        </g>
      ))}
      <rect x="1105" y="560" width="70" height="100" fill="#14532D" />
    </g>
  );
}

function Arvore({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-7" y="0" width="14" height="70" fill="#3F2A14" />
      <circle cx="0" cy="-20" r="52" fill="#22C55E" />
      <circle cx="-30" cy="6" r="34" fill="#16A34A" />
      <circle cx="30" cy="4" r="38" fill="#15803D" />
    </g>
  );
}

function Patio() {
  return (
    <>
      <path d="M0 640 H1600 V900 H0Z" fill="#9CA3AF" />
      <path d="M0 640 H1600 V660 H0Z" fill="#6B7280" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 150} 900 L${i * 150 + 120} 660`} stroke="#A8AEB8" strokeWidth="3" />)}
      <path d="M0 860 Q400 820 800 850 T1600 840 V900 H0Z" fill="#4D7C0F" opacity=".85" />
    </>
  );
}

/** Contentor do ecoponto (estilo português). */
function Ecoponto({ x, tipo }: { x: number; tipo: Exclude<Cena, 'CONTENTORES'> }) {
  const e = ECOPONTO[tipo];
  return (
    <g transform={`translate(${x} 430)`}>
      <path d="M0 40 Q0 0 40 0 H200 Q240 0 240 40 V300 H0Z" fill={e.cor} />
      <path d="M0 300 H240 V312 H0Z" fill={e.escura} />
      <rect x="60" y="40" width="120" height={tipo === 'PAPEL' ? 22 : 60} rx={tipo === 'PAPEL' ? 6 : 30} fill="#111827" />
      <rect x="40" y="130" width="160" height="40" rx="6" fill="#fff" opacity=".92" />
      <text x="120" y="158" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="22" fill={e.escura}>{e.rotulo}</text>
      <g transform="translate(120 230)" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".9">
        <path d="M-26 10 L-8 -22" /><path d="M8 -22 L26 10" /><path d="M18 24 H-18" />
        <path d="M-14 -24 l6 2 l2 -8" /><path d="M30 2 l-4 8 l8 2" /><path d="M-22 20 l-6 4 l4 8" />
      </g>
    </g>
  );
}

/** Aluno(a) a deitar um objeto no ecoponto. */
function Aluno({ x, tipo, cabelo, camisola }: { x: number; tipo: Exclude<Cena, 'CONTENTORES'>; cabelo: string; camisola: string }) {
  const objeto = {
    PLASTICO: <g><rect x="-11" y="-46" width="22" height="58" rx="7" fill="#BFDBFE" stroke="#60A5FA" strokeWidth="3" /><rect x="-6" y="-56" width="12" height="12" rx="2" fill="#2563EB" /></g>,
    PAPEL: <g><rect x="-34" y="-30" width="68" height="46" rx="3" fill="#D6A56C" /><rect x="-34" y="-30" width="68" height="10" fill="#B88B5E" /></g>,
    VIDRO: <g><path d="M-6 -62 h12 v18 c8 6 10 12 10 20 v38 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-38 c0 -8 2 -14 10 -20z" fill="#15803D" opacity=".85" /></g>,
    PILHAS: <g>{[-14, 0, 14].map((dx, i) => <g key={i}><rect x={dx - 5} y="-30" width="10" height="28" rx="2" fill="#334155" /><rect x={dx - 5} y="-30" width="10" height="8" rx="2" fill={i === 1 ? '#F59E0B' : '#22C55E'} /></g>)}</g>,
  }[tipo];
  return (
    <g transform={`translate(${x} 0)`}>
      {/* pernas */}
      <rect x="-30" y="690" width="24" height="150" rx="10" fill="#1E3A5F" />
      <rect x="6" y="690" width="24" height="150" rx="10" fill="#1E3A5F" />
      <rect x="-36" y="832" width="34" height="16" rx="8" fill="#111827" />
      <rect x="4" y="832" width="34" height="16" rx="8" fill="#111827" />
      {/* corpo e mochila */}
      <rect x="-62" y="540" width="50" height="120" rx="14" fill="#7C2D12" />
      <path d="M-46 540 Q-46 510 0 510 Q46 510 46 540 V710 H-46Z" fill={camisola} />
      {/* braço esticado para o ecoponto */}
      <path d="M30 560 Q110 520 165 495" stroke={camisola} strokeWidth="26" strokeLinecap="round" fill="none" />
      <circle cx="170" cy="492" r="16" fill="#E0B48C" />
      <g transform="translate(176 470)">{objeto}</g>
      {/* cabeça */}
      <rect x="-12" y="480" width="24" height="34" fill="#E0B48C" />
      <circle cx="0" cy="452" r="44" fill="#E0B48C" />
      <path d="M-46 452 Q-48 396 0 398 Q50 396 46 448 Q30 420 -10 424 Q-34 428 -46 452Z" fill={cabelo} />
      <circle cx="18" cy="452" r="5" fill="#1F2937" />
      <path d="M14 474 Q24 480 32 472" stroke="#9A3412" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
}

function CenaDeposito({ tipo }: { tipo: Exclude<Cena, 'CONTENTORES'> }) {
  const aluno = { PLASTICO: ['#3F2A14', '#0EA5E9'], PAPEL: ['#111827', '#F97316'], VIDRO: ['#92400E', '#A855F7'], PILHAS: ['#1F2937', '#14B8A6'] }[tipo];
  return (
    <svg viewBox="0 0 1600 900" className="arte" role="presentation" preserveAspectRatio="xMidYMid slice">
      <Fundo id={tipo} />
      <Escola />
      <Arvore x={720} y={590} s={1.1} />
      <Arvore x={1560} y={580} s={1.2} />
      <Patio />
      <Ecoponto x={1230} tipo={tipo} />
      <Aluno x={1060} tipo={tipo} cabelo={aluno[0]} camisola={aluno[1]} />
    </svg>
  );
}

/** Recriação da imagem "Reciclar é respeitar" enviada pela equipa. */
function CenaContentores() {
  const bins = [
    { nome: 'PLÁSTICO', cor: '#DC2626', tampa: '#B91C1C' },
    { nome: 'PAPEL', cor: '#2563EB', tampa: '#1D4ED8' },
    { nome: 'METAL', cor: '#FACC15', tampa: '#EAB308' },
    { nome: 'VIDRO', cor: '#22C55E', tampa: '#16A34A' },
    { nome: 'ORGÂNICO', cor: '#7C4A32', tampa: '#5B3523' },
  ];
  return (
    <svg viewBox="0 0 1600 900" className="arte" role="presentation" preserveAspectRatio="xMidYMid slice">
      <Fundo id="contentores" />
      <path d="M560 760 Q1060 600 1600 720 V900 H560Z" fill="#166534" />
      <path d="M0 820 Q600 740 1600 800 V900 H0Z" fill="#14532D" />
      <text className="cena-titulo" x="1235" y="250" textAnchor="middle" fontFamily="Poppins, Inter, sans-serif" fontWeight="800" fontSize="60" fill="#fff">Reciclar é respeitar</text>
      {bins.map((b, i) => {
        const x = 925 + i * 128;
        return (
          <g key={b.nome} transform={`translate(${x} 360) scale(.85)`}>
            <path d="M-6 30 H126 L132 52 H-12Z" fill={b.tampa} />
            <rect x="40" y="18" width="40" height="14" rx="4" fill={b.tampa} />
            <path d="M0 52 H120 L110 330 Q108 344 94 344 H26 Q12 344 10 330Z" fill={b.cor} />
            <text x="60" y="110" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="17" fill="#fff">{b.nome}</text>
            <rect x="30" y="160" width="60" height="60" rx="8" fill="#fff" opacity=".95" />
            <g transform="translate(60 190)" fill="none" stroke={b.tampa} strokeWidth="5" strokeLinecap="round">
              <path d="M-14 6 L-4 -12" /><path d="M4 -12 L14 6" /><path d="M10 14 H-10" />
            </g>
            <circle cx="26" cy="352" r="14" fill="#1F2937" /><circle cx="94" cy="352" r="14" fill="#1F2937" />
          </g>
        );
      })}
    </svg>
  );
}

export function CenaEscola({ cena }: { cena: Cena }) {
  return cena === 'CONTENTORES' ? <CenaContentores /> : <CenaDeposito tipo={cena} />;
}
