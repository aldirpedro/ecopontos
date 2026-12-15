/** ⚠ DADOS FICTÍCIOS DE DEMONSTRAÇÃO — não provêm do PostgreSQL. */
import type { EstadoRegisto, MaterialId, Registo, Turma, Utilizador } from '../types';
import { PONTOS_DEMO_POR_UNIDADE } from '../config/pontuacao';
import { materialPorId } from '../config/materiais';

export interface UtilizadorDemo extends Utilizador { palavraPasse: string }

export const TURMAS_DEMO: Turma[] = [
  { id: 't12a', nome: '12.º A', ano: '12.º ano', delegadoNome: 'Inês Carvalho', meta: 1000, pontos: 0 },
  { id: 't12b', nome: '12.º B', ano: '12.º ano', delegadoNome: 'Tiago Moreira', meta: 1000, pontos: 0 },
  { id: 't12c', nome: '12.º C', ano: '12.º ano', delegadoNome: 'Beatriz Lopes', meta: 1000, pontos: 0 },
  { id: 't12d', nome: '12.º D', ano: '12.º ano', delegadoNome: 'Diogo Sousa', meta: 1000, pontos: 0 },
];

/** Palavras-passe em claro APENAS para a demonstração local. Em produção a
 *  autenticação é feita pelo backend e as palavras-passe nunca chegam ao frontend. */
export const UTILIZADORES_DEMO: UtilizadorDemo[] = [
  { id: 'u1', nome: 'Inês Carvalho', email: 'delegado.12a@demo.pt', perfil: 'DELEGADO', turmaId: 't12a', turmaNome: '12.º A', palavraPasse: 'demo123' },
  { id: 'u2', nome: 'Tiago Moreira', email: 'delegado.12b@demo.pt', perfil: 'DELEGADO', turmaId: 't12b', turmaNome: '12.º B', palavraPasse: 'demo123' },
  { id: 'u3', nome: 'Beatriz Lopes', email: 'delegado.12c@demo.pt', perfil: 'DELEGADO', turmaId: 't12c', turmaNome: '12.º C', palavraPasse: 'demo123' },
  { id: 'u4', nome: 'Diogo Sousa', email: 'delegado.12d@demo.pt', perfil: 'DELEGADO', turmaId: 't12d', turmaNome: '12.º D', palavraPasse: 'demo123' },
  { id: 'p1', nome: 'Prof.ª Helena Marques', email: 'professor@demo.pt', perfil: 'PROFESSOR', palavraPasse: 'demo123' },
];

export function pontosDemo(material: MaterialId, quantidade: number) {
  return Math.round(PONTOS_DEMO_POR_UNIDADE[material] * quantidade);
}

type Linha = [MaterialId, number, number]; // material, quantidade, dias atrás

/** Início da competição: TODAS as turmas começam com 0 pontos.
 *  Há apenas um registo pendente por turma, para se poder experimentar a validação
 *  (registos pendentes não dão pontos). */
const PLANO: Record<string, { alvo: number; aprovados: Linha[]; ajusteDias: number; rejeitados: Linha[]; pendentes: Linha[] }> = {
  t12a: { alvo: 0, ajusteDias: 0, aprovados: [], rejeitados: [], pendentes: [['PAPEL', 5, 0]] },
  t12b: { alvo: 0, ajusteDias: 0, aprovados: [], rejeitados: [], pendentes: [['PLASTICO', 4, 0]] },
  t12c: { alvo: 0, ajusteDias: 0, aprovados: [], rejeitados: [], pendentes: [['VIDRO', 10, 0]] },
  t12d: { alvo: 0, ajusteDias: 0, aprovados: [], rejeitados: [], pendentes: [['PILHAS', 12, 0]] },
};

const data = (diasAtras: number, hora: number) => {
  const d = new Date();
  d.setDate(d.getDate() - diasAtras);
  d.setHours(hora, (diasAtras * 7) % 60, 0, 0);
  return d;
};

export function gerarRegistosDemo(): Registo[] {
  const professores = UTILIZADORES_DEMO.filter((u) => u.perfil === 'PROFESSOR');
  const registos: Registo[] = [];
  let i = 0;
  const criar = (t: Turma, [material, quantidade, dias]: Linha, estado: EstadoRegisto) => {
    const mat = materialPorId(material);
    const criado = data(dias, 9 + (i % 6));
    const prof = professores[i++ % professores.length];
    const validado = new Date(criado.getTime() + 2 * 3600000);
    registos.push({
      id: '', turmaId: t.id, turmaNome: t.nome, material, quantidade, unidade: mat.unidade,
      data: criado.toISOString().slice(0, 10), criadoEm: criado.toISOString(), delegadoNome: t.delegadoNome, estado,
      ...(estado !== 'PENDENTE' && { professorNome: prof.nome, validadoEm: validado.toISOString() }),
      ...(estado === 'APROVADO' && { pontos: pontosDemo(material, quantidade) }),
      ...(estado === 'REJEITADO' && { motivoRejeicao: 'Quantidade não corresponde à pesagem feita no ecoponto.' }),
    });
  };
  for (const t of TURMAS_DEMO) {
    const plano = PLANO[t.id];
    plano.aprovados.forEach((l) => criar(t, l, 'APROVADO'));
    const soma = plano.aprovados.reduce((s, [m, q]) => s + pontosDemo(m, q), 0);
    if (plano.alvo > soma) criar(t, ['PAPEL', Math.round(plano.alvo - soma) / 10, plano.ajusteDias], 'APROVADO');
    plano.rejeitados.forEach((l) => criar(t, l, 'REJEITADO'));
    plano.pendentes.forEach((l) => criar(t, l, 'PENDENTE'));
  }
  registos.sort((a, b) => a.criadoEm.localeCompare(b.criadoEm)).forEach((r, n) => { r.id = `R-${String(n + 1).padStart(4, '0')}`; });
  return registos;
}
