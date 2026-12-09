import type { MaterialId } from '../types';
import { ESTILO_MATERIAL } from '../config/materiais';
import type { Imagem } from '../config/imagens';
import { Camera } from 'lucide-react';

/** Ilustrações SVG próprias usadas enquanto não houver fotografias licenciadas. */
export function ArteMaterial({ material }: { material: MaterialId }) {
  const e = ESTILO_MATERIAL[material];
  return (
    <svg viewBox="0 0 320 180" className="arte" role="presentation" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`g-${material}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={e.corFundo} />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#g-${material})`} />
      <circle cx="262" cy="34" r="60" fill={e.cor} opacity=".08" />
      <circle cx="40" cy="170" r="50" fill={e.cor} opacity=".07" />
      {material === 'PAPEL' && (
        <g>
          <rect x="96" y="96" width="128" height="58" rx="6" fill="#C9A27A" />
          <rect x="96" y="96" width="128" height="14" rx="4" fill="#B88B5E" />
          <rect x="112" y="42" width="84" height="64" rx="4" fill="#fff" stroke={e.cor} strokeOpacity=".3" transform="rotate(-8 154 74)" />
          <rect x="126" y="36" width="84" height="64" rx="4" fill="#fff" stroke={e.cor} strokeOpacity=".35" />
          {[50, 60, 70, 80].map((y) => <rect key={y} x="136" y={y} width={y === 80 ? 40 : 62} height="4" rx="2" fill={e.cor} opacity=".35" />)}
        </g>
      )}
      {material === 'PLASTICO' && (
        <g>
          {[[110, 0], [160, -10], [210, 4]].map(([x, dy], i) => (
            <g key={i} transform={`translate(${x} ${dy})`}>
              <rect x="-9" y="34" width="18" height="12" rx="3" fill={e.cor} />
              <path d="M-14 50h28l6 18v76a8 8 0 0 1-8 8h-24a8 8 0 0 1-8-8V68z" fill="#fff" stroke={e.cor} strokeOpacity=".5" strokeWidth="2" />
              <rect x="-20" y="92" width="40" height="26" fill={e.cor} opacity=".25" />
            </g>
          ))}
        </g>
      )}
      {material === 'VIDRO' && (
        <g>
          <path d="M120 40h18v30c12 8 16 18 16 30v52a6 6 0 0 1-6 6h-38a6 6 0 0 1-6-6v-52c0-12 4-22 16-30z" fill={e.cor} opacity=".55" />
          <rect x="176" y="80" width="54" height="78" rx="10" fill="#fff" stroke={e.cor} strokeWidth="2" strokeOpacity=".5" />
          <rect x="182" y="68" width="42" height="14" rx="4" fill={e.cor} opacity=".7" />
          <path d="M130 90v50" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6" />
        </g>
      )}
      {material === 'PILHAS' && (
        <g>
          <rect x="96" y="78" width="130" height="80" rx="12" fill="#fff" stroke={e.cor} strokeWidth="2" strokeOpacity=".4" />
          <rect x="96" y="70" width="130" height="18" rx="8" fill={e.cor} opacity=".85" />
          {[118, 146, 174].map((x, i) => (
            <g key={x} transform={`rotate(${i * 8 - 8} ${x + 10} 110)`}>
              <rect x={x} y="92" width="20" height="50" rx="4" fill={i === 1 ? '#334155' : '#475569'} />
              <rect x={x} y="92" width="20" height="16" rx="4" fill={i === 1 ? '#F59E0B' : '#22C55E'} />
              <rect x={x + 6} y="87" width="8" height="6" rx="2" fill="#94A3B8" />
            </g>
          ))}
          <path d="M240 46l14 24h-28z" fill="#F59E0B" />
          <rect x="239" y="54" width="2.6" height="8" fill="#fff" /><circle cx="240.3" cy="65" r="1.6" fill="#fff" />
        </g>
      )}
    </svg>
  );
}

export function ArteNatureza() {
  return (
    <svg viewBox="0 0 800 520" className="arte" role="presentation" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0F3D24" />
          <stop offset="1" stopColor="#16803C" />
        </linearGradient>
        <radialGradient id="sol" cx="0.75" cy="0.25" r="0.5">
          <stop offset="0" stopColor="#FDE68A" stopOpacity=".55" />
          <stop offset="1" stopColor="#FDE68A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="520" fill="url(#ceu)" />
      <rect width="800" height="520" fill="url(#sol)" />
      <path d="M0 380 Q200 300 400 360 T800 330 V520 H0Z" fill="#14532D" />
      <path d="M0 430 Q240 370 460 420 T800 400 V520 H0Z" fill="#166534" />
      {[[90, 360, 1], [170, 330, 1.3], [620, 320, 1.4], [700, 350, 1], [540, 360, .9]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <rect x="-4" y="0" width="8" height="40" fill="#3F2A14" />
          <circle cx="0" cy="-10" r="30" fill="#22C55E" opacity=".9" />
          <circle cx="-16" cy="4" r="20" fill="#16A34A" />
          <circle cx="16" cy="2" r="22" fill="#15803D" />
        </g>
      ))}
      <g opacity=".14" fill="none" stroke="#DCFCE7" strokeWidth="14" strokeLinecap="round">
        <path d="M330 170a90 90 0 0 1 150 10" />
        <path d="M500 230a90 90 0 0 1-60 110" />
        <path d="M400 350a90 90 0 0 1-90-120" />
      </g>
    </svg>
  );
}

/** Mostra a fotografia configurada ou uma ilustração com a fotografia pretendida. */
export function Foto({ imagem, children, className = '' }: { imagem: Imagem; children?: React.ReactNode; className?: string }) {
  if (imagem.src) {
    return (
      <figure className={`foto ${className}`}>
        <img src={imagem.src} alt={imagem.alt} loading="lazy" />
        {imagem.credito && <figcaption className="foto-credito">{imagem.credito}</figcaption>}
      </figure>
    );
  }
  return (
    <figure className={`foto foto-placeholder ${className}`} aria-label={imagem.alt}>
      {children ?? <ArteNatureza />}
      <figcaption className="foto-sugestao"><Camera size={13} aria-hidden /> Fotografia sugerida: {imagem.sugestao}</figcaption>
    </figure>
  );
}
