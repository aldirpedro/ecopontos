const CORES = {
  1: { fill: '#EAB308', escuro: '#A16207', nome: 'ouro' },
  2: { fill: '#94A3B8', escuro: '#475569', nome: 'prata' },
  3: { fill: '#C08457', escuro: '#7C4A26', nome: 'bronze' },
} as const;

export function Medalha({ posicao, tamanho = 40 }: { posicao: 1 | 2 | 3; tamanho?: number }) {
  const c = CORES[posicao];
  return (
    <svg width={tamanho} height={tamanho * 1.2} viewBox="0 0 40 48" role="img" aria-label={`Medalha de ${c.nome} — ${posicao}.º lugar`}>
      <path d="M10 0h8l6 16h-8z" fill="#16803C" />
      <path d="M30 0h-8l-6 16h8z" fill="#22C55E" />
      <circle cx="20" cy="30" r="16" fill={c.fill} />
      <circle cx="20" cy="30" r="12" fill="none" stroke={c.escuro} strokeOpacity=".35" strokeWidth="2" />
      <text x="20" y="35.5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" fontFamily="Inter, sans-serif">{posicao}</text>
    </svg>
  );
}
