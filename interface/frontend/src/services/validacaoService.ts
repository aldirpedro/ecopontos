import { emModoDemo } from '../config/env';
import { backendDemo } from '../demo/backendDemo';
import type { Registo } from '../types';
import { pedido } from './apiClient';
import { authService } from './authService';

export const validacaoService = {
  aprovar: (id: string): Promise<Registo> =>
    emModoDemo ? backendDemo.validar(authService.utilizadorAtual(), id, 'APROVADO')
      : pedido(`/registos/${encodeURIComponent(id)}/aprovar`, { method: 'POST' }),
  rejeitar: (id: string, motivo: string): Promise<Registo> =>
    emModoDemo ? backendDemo.validar(authService.utilizadorAtual(), id, 'REJEITADO', motivo)
      : pedido(`/registos/${encodeURIComponent(id)}/rejeitar`, { method: 'POST', corpo: { motivo } }),
};
