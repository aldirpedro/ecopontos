import type { MaterialId } from '../types';

/** ⚠ DADOS DE EXEMPLO — usados APENAS pelo modo de demonstração.
 *  Os valores definitivos de conversão em pontos estão PENDENTES de aprovação
 *  da equipa e devem ser calculados pelo backend. O frontend nunca é a fonte de verdade. */
export const PONTOS_DEMO_POR_UNIDADE: Record<MaterialId, number> = {
  PAPEL: 10, // pontos por kg (exemplo)
  PLASTICO: 15, // pontos por kg (exemplo)
  VIDRO: 8, // pontos por kg (exemplo)
  PILHAS: 5, // pontos por pilha (exemplo)
};

/** Decisões de negócio por definir (mostradas na interface e no README). */
export const DECISOES_PENDENTES = [
  'Valores de conversão de cada material em pontos.',
  'Critérios de desempate no ranking (na demonstração: data do último registo aprovado mais antiga, depois nome).',
  'Valor da meta de cada turma.',
  'Visibilidade do ranking (público ou apenas utilizadores autenticados).',
  'Mecanismo de autenticação do backend (sessão por cookie ou token).',
];
