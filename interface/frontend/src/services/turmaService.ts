import { emModoDemo } from '../config/env';
import { backendDemo } from '../demo/backendDemo';
import type { PontoEvolucao, Resumo, Turma } from '../types';
import { pedido, qs } from './apiClient';
import { authService } from './authService';

export const turmaService = {
  listar: (): Promise<Turma[]> => (emModoDemo ? backendDemo.turmas() : pedido('/turmas')),
  obter: (id: string): Promise<Turma> => (emModoDemo ? backendDemo.turma(id) : pedido(`/turmas/${encodeURIComponent(id)}`)),
  resumo: (): Promise<Resumo> => (emModoDemo ? backendDemo.resumo(authService.utilizadorAtual()) : pedido('/estatisticas/resumo')),
  evolucao: (dias = 14): Promise<PontoEvolucao[]> => (emModoDemo ? backendDemo.evolucao(dias) : pedido(`/estatisticas/evolucao${qs({ dias })}`)),
};
