export function LogoMarca({ tamanho = 36 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 48 48" aria-hidden="true" className="logo-marca">
      <defs>
        <linearGradient id="lg-eco" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22C55E" />
          <stop offset="1" stopColor="#15803D" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="url(#lg-eco)" />
      <path d="M24 9c-8 4-11 10-10 17 1 6 6 10 10 11 4-1 9-5 10-11 1-7-2-13-10-17Z" fill="#fff" opacity=".95" />
      <path d="M24 14v22M24 22l-5-4M24 28l6-5" stroke="#16803C" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M8.5 31a17 17 0 0 0 7 7.5" stroke="#DCFCE7" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M13.6 39.4l2-1-1.2-2.1" stroke="#DCFCE7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function Logo({ claro = false, subtitulo }: { claro?: boolean; subtitulo?: string }) {
  return (
    <span className={`logo ${claro ? 'logo-claro' : ''}`}>
      <LogoMarca />
      <span className="logo-texto">
        <strong>Eco<span> Pontos</span></strong>
        {subtitulo && <small>{subtitulo}</small>}
      </span>
    </span>
  );
}
