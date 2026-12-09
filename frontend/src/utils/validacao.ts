import type { Material } from '../types';

/** Validação do formulário (o backend deve repetir estas regras). */
export function validarQuantidade(texto: string, material: Material | undefined): string | null {
  if (!material) return 'Selecione um material.';
  const limpo = texto.trim().replace(',', '.');
  if (limpo === '') return 'Indique a quantidade.';
  if (!/^\d+(\.\d+)?$/.test(limpo)) return 'Introduza um número válido (use vírgula para decimais).';
  const n = Number(limpo);
  if (!Number.isFinite(n) || n <= 0) return 'A quantidade tem de ser superior a zero.';
  if (!material.decimal && !Number.isInteger(n)) return `${material.nome} regista-se em unidades inteiras.`;
  if (material.decimal && n > 1000) return 'Valor demasiado elevado. Confirme a pesagem.';
  if (!material.decimal && n > 5000) return 'Valor demasiado elevado. Confirme a contagem.';
  return null;
}

export const paraNumero = (texto: string) => Number(texto.trim().replace(',', '.'));
