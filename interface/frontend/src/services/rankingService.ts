import { emModoDemo } from '../config/env';
import { backendDemo } from '../demo/backendDemo';
import type { Ranking } from '../types';
import { pedido } from './apiClient';

export const rankingService = {
  /** A ordenação vem do servidor; o frontend apenas apresenta. */
  obter: (): Promise<Ranking> => (emModoDemo ? backendDemo.ranking() : pedido('/ranking')),
};
