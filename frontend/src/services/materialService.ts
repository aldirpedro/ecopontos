import { emModoDemo } from '../config/env';
import { MATERIAIS } from '../config/materiais';
import { backendDemo } from '../demo/backendDemo';
import type { Material } from '../types';
import { pedido } from './apiClient';

export const materialService = {
  /** Se o endpoint ainda não existir, usa a configuração local proposta. */
  async listar(): Promise<Material[]> {
    if (emModoDemo) return backendDemo.materiais();
    try { return await pedido<Material[]>('/materiais'); } catch { return MATERIAIS; }
  },
};
