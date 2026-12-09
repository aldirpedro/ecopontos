/** Fotografias da interface.
 *
 *  Para usar fotografias reais: colocar ficheiros devidamente licenciados
 *  (Unsplash, Pexels, ou fotografias da escola com autorização) em
 *  `public/imagens/` e preencher `src` + `credito`. Enquanto `src` for null,
 *  a interface mostra uma ilustração com a indicação da fotografia pretendida.
 *  Não apresentar fotografias de banco de imagens como se fossem da escola. */
export interface Imagem {
  src: string | null;
  alt: string;
  sugestao: string;
  credito?: string;
}

export const IMAGENS = {
  hero: {
    src: null,
    alt: 'Estudantes numa campanha de reciclagem ao ar livre',
    sugestao: 'Estudantes a participar numa campanha de reciclagem num espaço verde da escola',
  },
  escola: {
    src: 'imagens/escola-ecopontos.jpg',
    alt: 'Contentores de reciclagem azul (papel e cartão), verde (vidro) e amarelo (plástico e metal) na escola',
    sugestao: 'Ambiente escolar sustentável, com árvores e ecopontos',
  },
  natureza: {
    src: null,
    alt: 'Floresta e natureza',
    sugestao: 'Natureza, árvores e espaços verdes',
  },
} satisfies Record<string, Imagem>;

/** Destaques do carrossel da página inicial (mudam automaticamente).
 *  Para usar fotografias reais do recinto escolar: colocar os ficheiros em
 *  `public/imagens/` (ex.: `destaque-1.jpg`) e preencher `src`, por exemplo
 *  `src: 'imagens/destaque-1.jpg'`. As 4 imagens atuais foram geradas por IA (Figma) e
 *  devem ser trocadas por fotos reais da escola quando existirem. Usar só fotografias com autorização das pessoas que aparecem. */
export interface Destaque {
  src: string | null;
  cena: import('../components/CenasEscola').Cena;
  alt: string;
  legenda: string;
  /** Indicação honesta da origem da imagem (ex.: "imagem gerada por IA", "foto da escola"). */
  nota?: string;
}

export const DESTAQUES: Destaque[] = [
  { src: 'imagens/destaque-1.jpg', cena: 'PLASTICO', alt: 'Aluno a colocar uma garrafa de plástico no ecoponto amarelo, no pátio da escola', legenda: 'Plástico e metal no ecoponto amarelo', nota: 'imagem gerada por IA' },
  { src: 'imagens/destaque-2.jpg', cena: 'PAPEL', alt: 'Aluna a colocar cartão no ecoponto azul, no recinto da escola', legenda: 'Papel e cartão no ecoponto azul', nota: 'imagem gerada por IA' },
  { src: 'imagens/destaque-3.jpg', cena: 'VIDRO', alt: 'Dois alunos a colocar garrafas de vidro no vidrão, junto ao campo da escola', legenda: 'Vidro no vidrão verde', nota: 'imagem gerada por IA' },
  { src: 'imagens/destaque-4.jpg', cena: 'PILHAS', alt: 'Aluno a colocar pilhas usadas no pilhão, à entrada da escola', legenda: 'Pilhas no pilhão', nota: 'imagem gerada por IA' },
  { src: null, cena: 'CONTENTORES', alt: 'Cinco contentores de reciclagem coloridos com o texto "Reciclar é respeitar"', legenda: 'Reciclar é respeitar', nota: 'ilustração' },
];
