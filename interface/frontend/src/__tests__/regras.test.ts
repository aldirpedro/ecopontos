import { describe, expect, it, beforeEach, vi } from 'vitest';
import { estadoMeta, progressoMeta } from '../utils/formatar';
import { validarQuantidade } from '../utils/validacao';
import { MATERIAIS } from '../config/materiais';

// localStorage mínimo para o backend de demonstração em Node
const mem = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v), removeItem: (k: string) => mem.delete(k) });
vi.stubGlobal('window', { addEventListener: () => {} });

const { backendDemo } = await import('../demo/backendDemo');
const { UTILIZADORES_DEMO } = await import('../demo/dadosDemo');
const delegado = UTILIZADORES_DEMO.find((u) => u.email === 'delegado.12a@demo.pt')!;
const professor = UTILIZADORES_DEMO.find((u) => u.perfil === 'PROFESSOR')!;
const papel = MATERIAIS.find((m) => m.id === 'PAPEL')!;
const pilhas = MATERIAIS.find((m) => m.id === 'PILHAS')!;

describe('progresso da meta', () => {
  it('calcula 75% e pontos em falta', () => {
    expect(progressoMeta(750, 1000)).toMatchObject({ percentagem: 75, largura: 75, emFalta: 250, alcancada: false });
  });
  it('barra não passa 100% mas mostra o valor real', () => {
    const p = progressoMeta(1250, 1000);
    expect(p.largura).toBe(100);
    expect(p.percentagem).toBe(125);
    expect(p.alcancada).toBe(true);
  });
});

describe('cores da meta', () => {
  it('vermelho 0%, amarelo em curso, verde concluída', () => {
    expect(estadoMeta(0, 1000)).toBe('nao-iniciada');
    expect(estadoMeta(1, 1000)).toBe('em-curso');
    expect(estadoMeta(999, 1000)).toBe('em-curso');
    expect(estadoMeta(1000, 1000)).toBe('concluida');
    expect(estadoMeta(1300, 1000)).toBe('concluida');
  });
});

describe('validação de quantidades', () => {
  it('aceita decimais em kg', () => expect(validarQuantidade('3,5', papel)).toBeNull());
  it('rejeita zero e negativos', () => {
    expect(validarQuantidade('0', papel)).not.toBeNull();
    expect(validarQuantidade('-2', papel)).not.toBeNull();
  });
  it('pilhas só aceitam inteiros', () => {
    expect(validarQuantidade('12', pilhas)).toBeNull();
    expect(validarQuantidade('2,5', pilhas)).not.toBeNull();
  });
});

describe('backend de demonstração (regras de negócio)', () => {
  beforeEach(() => { mem.clear(); backendDemo.repor(); });

  it('ranking tem 4 turmas e pódio de 3', async () => {
    const r = await backendDemo.ranking();
    expect(r.entradas).toHaveLength(4);
    expect(r.entradas.filter((e) => e.posicao <= 3)).toHaveLength(3);
  });

  it('novo registo fica PENDENTE e não soma pontos; aprovado soma uma única vez', async () => {
    const antes = (await backendDemo.turma('t12a')).pontos;
    const reg = await backendDemo.criarRegisto(delegado, { material: 'PAPEL', quantidade: 2, unidade: 'kg', data: '2026-01-10' });
    expect(reg.estado).toBe('PENDENTE');
    expect(reg.turmaId).toBe('t12a');
    expect((await backendDemo.turma('t12a')).pontos).toBe(antes);
    const aprovado = await backendDemo.validar(professor, reg.id, 'APROVADO');
    expect((await backendDemo.turma('t12a')).pontos).toBe(antes + aprovado.pontos!);
    await expect(backendDemo.validar(professor, reg.id, 'APROVADO')).rejects.toMatchObject({ estado: 409 });
    expect((await backendDemo.turma('t12a')).pontos).toBe(antes + aprovado.pontos!);
  });

  it('delegado não pode validar e rejeição exige motivo', async () => {
    const reg = await backendDemo.criarRegisto(delegado, { material: 'PILHAS', quantidade: 5, unidade: 'un', data: '2026-01-10' });
    await expect(backendDemo.validar(delegado, reg.id, 'APROVADO')).rejects.toMatchObject({ estado: 403 });
    await expect(backendDemo.validar(professor, reg.id, 'REJEITADO', '')).rejects.toMatchObject({ estado: 400 });
    const r = await backendDemo.validar(professor, reg.id, 'REJEITADO', 'Sem comprovativo');
    expect(r.pontos).toBeUndefined();
  });

  it('unidade incompatível é recusada', async () => {
    await expect(backendDemo.criarRegisto(delegado, { material: 'PILHAS', quantidade: 2, unidade: 'kg', data: '2026-01-10' })).rejects.toMatchObject({ estado: 400 });
  });

  it('delegado só vê registos da própria turma', async () => {
    const p = await backendDemo.registos(delegado, { tamanho: 500 });
    expect(p.itens.every((r) => r.turmaId === 't12a')).toBe(true);
  });

  it('o ranking começa com todas as turmas a 0 pontos', async () => {
    const r = await backendDemo.ranking();
    expect(r.entradas.every((e) => e.pontos === 0)).toBe(true);
  });

  it('efeito Kahoot: o líder pode ser ultrapassado e cair para 3.º lugar', async () => {
    const pend = (await backendDemo.registos(professor, { estado: 'PENDENTE', tamanho: 50 })).itens;
    const aprovar = (t: string) => backendDemo.validar(professor, pend.find((r) => r.turmaId === t)!.id, 'APROVADO');
    await aprovar('t12a'); // 50 pts
    expect((await backendDemo.ranking()).entradas[0].turmaId).toBe('t12a');
    await aprovar('t12b'); // 60 pts
    await aprovar('t12c'); // 80 pts
    const r = await backendDemo.ranking();
    expect(r.entradas.slice(0, 3).map((e) => e.turmaId)).toEqual(['t12c', 't12b', 't12a']);
    const lider = r.entradas[0];
    expect(lider.posicaoAnterior).toBe(3); // subiu 2 lugares nesta "ronda"
  }, 20000);

  it('quando uma turma atinge a meta ganha a ronda e tudo volta a 0', async () => {
    const reg = await backendDemo.criarRegisto(delegado, { material: 'PAPEL', quantidade: 100, unidade: 'kg', data: '2026-01-10' }); // 1000 pts
    await backendDemo.validar(professor, reg.id, 'APROVADO');
    const r = await backendDemo.ranking();
    expect(r.vencedores?.[0]).toMatchObject({ ronda: 1, turmaId: 't12a', pontos: 1000 });
    expect(r.ronda).toBe(2);
    expect(r.entradas.every((e) => e.pontos === 0)).toBe(true);
    // a ronda seguinte conta de novo a partir de 0
    const pend = (await backendDemo.registos(professor, { estado: 'PENDENTE', tamanho: 50 })).itens.find((x) => x.turmaId === 't12c')!;
    await backendDemo.validar(professor, pend.id, 'APROVADO');
    expect((await backendDemo.ranking()).entradas[0]).toMatchObject({ turmaId: 't12c', pontos: 80 });
  }, 20000);

  it('registo só com email da escola; só há um professor e um delegado por turma', async () => {
    await expect(backendDemo.registar({ nome: 'Ana Pereira', email: 'ana@gmail.com', palavraPasse: 'segura123', perfil: 'PROFESSOR' })).rejects.toMatchObject({ estado: 400 });
    await expect(backendDemo.registar({ nome: 'Ana Pereira', email: 'ana@demo.pt', palavraPasse: 'segura123', perfil: 'PROFESSOR' })).rejects.toMatchObject({ estado: 409 });
    const professores = (await Promise.all(['professor@demo.pt', 'professor2@demo.pt'].map((e) => backendDemo.login(e, 'demo123').then(() => e, () => null)))).filter(Boolean);
    expect(professores).toEqual(['professor@demo.pt']);
  }, 20000);

  it('há 4 delegados, um por turma, e uma turma não pode ter segundo delegado', async () => {
    const turmas = await backendDemo.turmas();
    const ids = ['delegado.12a@demo.pt', 'delegado.12b@demo.pt', 'delegado.12c@demo.pt', 'delegado.12d@demo.pt'];
    const vistos = new Set<string>();
    for (const e of ids) {
      const u = (await backendDemo.login(e, 'demo123')).utilizador;
      expect(u.perfil).toBe('DELEGADO');
      vistos.add(u.turmaId!);
    }
    expect(vistos.size).toBe(4);
    expect([...vistos].sort()).toEqual(turmas.map((t) => t.id).sort());
    await expect(backendDemo.registar({ nome: 'Rui Alves', email: 'rui@demo.pt', palavraPasse: 'segura123', perfil: 'DELEGADO', turmaId: 't12a' })).rejects.toMatchObject({ estado: 409 });
  }, 20000);

  it('sessão antiga de uma turma que já não existe é recusada com mensagem clara', async () => {
    const antigo = { id: 'u2', nome: 'Tiago Moreira', email: 'delegado.10b@demo.pt', perfil: 'DELEGADO' as const, turmaId: 't10b', turmaNome: '10.º B' };
    expect(backendDemo.sessaoValida(antigo)).toBe(false);
    await expect(backendDemo.criarRegisto(antigo, { material: 'PILHAS', quantidade: 12, unidade: 'un', data: '2026-12-09' }))
      .rejects.toMatchObject({ estado: 401, message: expect.stringContaining('entre novamente') });
    expect(backendDemo.sessaoValida(delegado)).toBe(true);
  }, 20000);
});
