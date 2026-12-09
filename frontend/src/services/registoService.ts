import { emModoDemo } from '../config/env';
import { backendDemo } from '../demo/backendDemo';
import type { FiltrosRegisto, NovoRegisto, Pagina, Registo } from '../types';
import { pedido, qs } from './apiClient';
import { authService } from './authService';

export const registoService = {
  listar: (f: FiltrosRegisto = {}): Promise<Pagina<Registo>> =>
    emModoDemo ? backendDemo.registos(authService.utilizadorAtual(), f) : pedido(`/registos${qs(f)}`),
  /** A turma e o delegado são obtidos pelo servidor a partir da sessão autenticada. */
  criar: (novo: NovoRegisto): Promise<Registo> =>
    emModoDemo ? backendDemo.criarRegisto(authService.utilizadorAtual(), novo) : pedido('/registos', { method: 'POST', corpo: novo }),
};
