import type { Unidade } from '../types';

const nf1 = new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 1, minimumFractionDigits: 0 });
const nf0 = new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 0 });

export const formatarNumero = (n: number) => nf0.format(n);
export const formatarQuantidade = (q: number, u: Unidade) =>
  u === 'kg' ? `${nf1.format(q)} kg` : `${nf0.format(q)} ${q === 1 ? 'unidade' : 'unidades'}`;

export const formatarData = (iso: string) =>
  new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('pt-PT', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

export const formatarDataHora = (iso: string) =>
  new Date(iso).toLocaleString('pt-PT', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const hojeISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Cálculo apenas de APRESENTAÇÃO a partir de valores recebidos do servidor. */
export function progressoMeta(pontos: number, meta: number) {
  const percentagem = meta > 0 ? (pontos / meta) * 100 : 0;
  return {
    percentagem, // valor real (pode passar 100)
    largura: Math.min(100, Math.max(0, percentagem)), // nunca ultrapassa 100% na barra
    emFalta: Math.max(0, meta - pontos),
    alcancada: meta > 0 && pontos >= meta,
  };
}

export const formatarPercentagem = (p: number) => `${nf0.format(Math.floor(p))}%`;

/** Estado da meta por cor: verde = concluída, amarelo = em curso, vermelho = ainda não começou. */
export type EstadoMeta = 'concluida' | 'em-curso' | 'nao-iniciada';
export function estadoMeta(pontos: number, meta: number): EstadoMeta {
  if (progressoMeta(pontos, meta).alcancada) return 'concluida';
  return pontos > 0 ? 'em-curso' : 'nao-iniciada';
}
export const TEXTO_ESTADO_META: Record<EstadoMeta, string> = {
  concluida: 'Concluída',
  'em-curso': 'Em curso',
  'nao-iniciada': 'Ainda não começou',
};

export function diasDesde(iso?: string) {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}
