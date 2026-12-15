import type { Material, MaterialId, Unidade } from '../types';

/** Configuração inicial dos materiais (proposta). Pode ser substituída
 *  pela resposta de GET /materiais quando o endpoint existir. */
export const MATERIAIS: Material[] = [
  { id: 'PAPEL', nome: 'Papel e cartão', unidade: 'kg', decimal: true },
  { id: 'PLASTICO', nome: 'Plástico', unidade: 'kg', decimal: true },
  { id: 'VIDRO', nome: 'Vidro', unidade: 'kg', decimal: true },
  { id: 'PILHAS', nome: 'Pilhas', unidade: 'un', decimal: false },
];

export interface EstiloMaterial {
  curto: string;
  cor: string;
  corFundo: string;
  corTexto: string;
  descricao: string;
  exemplos: string;
  fotografia: string;
}

/** Cores ajudam a identificar, mas cada material também tem nome e ícone próprio. */
export const ESTILO_MATERIAL: Record<MaterialId, EstiloMaterial> = {
  PAPEL: {
    curto: 'Papel',
    cor: '#2563EB',
    corFundo: '#DBEAFE',
    corTexto: '#1E3A8A',
    descricao: 'Folhas, cadernos usados, jornais, revistas e caixas de cartão espalmadas.',
    exemplos: 'Ex.: 3,5 kg',
    fotografia: 'Pilhas de papel e caixas de cartão prontas para reciclar',
  },
  PLASTICO: {
    curto: 'Plástico',
    cor: '#CA8A04',
    corFundo: '#FEF9C3',
    corTexto: '#713F12',
    descricao: 'Garrafas, embalagens, tampas e sacos de plástico limpos.',
    exemplos: 'Ex.: 2,0 kg',
    fotografia: 'Garrafas e embalagens de plástico separadas no ecoponto amarelo',
  },
  VIDRO: {
    curto: 'Vidro',
    cor: '#16803C',
    corFundo: '#DCFCE7',
    corTexto: '#14532D',
    descricao: 'Garrafas, frascos e boiões de vidro, sem tampas nem rolhas.',
    exemplos: 'Ex.: 4,2 kg',
    fotografia: 'Garrafas e frascos de vidro no ecoponto verde',
  },
  PILHAS: {
    curto: 'Pilhas',
    cor: '#DC2626',
    corFundo: '#FEE2E2',
    corTexto: '#7F1D1D',
    descricao: 'Pilhas e baterias usadas, entregues apenas no recipiente próprio (pilhão).',
    exemplos: 'Ex.: 12 pilhas',
    fotografia: 'Pilhas usadas num recipiente de recolha seguro (pilhão)',
  },
};

export const NOME_UNIDADE: Record<Unidade, string> = { kg: 'quilogramas (kg)', un: 'unidades (un)' };

export const materialPorId = (id: MaterialId) => MATERIAIS.find((m) => m.id === id)!;
