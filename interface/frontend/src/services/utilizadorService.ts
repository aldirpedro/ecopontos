import { emModoDemo } from '../config/env';
import { backendDemo } from '../demo/backendDemo';
import type { PedidoRegisto } from '../types';
import { pedido } from './apiClient';
import { authService } from './authService';

export const utilizadorService = {
  pedidos: (): Promise<PedidoRegisto[]> =>
    emModoDemo ? backendDemo.pedidos(authService.utilizadorAtual()) : pedido('/utilizadores/pedidos'),
  aprovar: (id: string): Promise<PedidoRegisto> =>
    emModoDemo ? backendDemo.decidirPedido(authService.utilizadorAtual(), id, 'APROVADO') : pedido(`/utilizadores/pedidos/${encodeURIComponent(id)}/aprovar`, { method: 'POST' }),
  recusar: (id: string): Promise<PedidoRegisto> =>
    emModoDemo ? backendDemo.decidirPedido(authService.utilizadorAtual(), id, 'RECUSADO') : pedido(`/utilizadores/pedidos/${encodeURIComponent(id)}/recusar`, { method: 'POST' }),
};
