/** Backend SIMULADO para o modo de demonstração.
 *  Reproduz no navegador as regras que o servidor real deve aplicar
 *  (permissões, estados, cálculo único de pontos), apenas para efeitos de demonstração.
 *  Os dados ficam no localStorage deste navegador. */
import type {
  NovoUtilizador, PedidoRegisto, Vencedor,
  EntradaRanking, FiltrosRegisto, Material, NovoRegisto, Pagina, PontoEvolucao, Ranking,
  Registo, Resumo, Sessao, Turma, Utilizador,
} from '../types';
import { MATERIAIS, materialPorId } from '../config/materiais';
import { ErroApi } from '../services/erros';
import { emitir } from '../utils/realtime';
import { gerarRegistosDemo, pontosDemo, TURMAS_DEMO, UTILIZADORES_DEMO, type UtilizadorDemo } from './dadosDemo';
import { emailDaEscola, ESCOLA } from '../config/escola';

const CHAVE = 'eco-pontos-demo-v5';
interface Estado {
  registos: Registo[]; seq: number; atualizadoEm: string;
  /** Classificação antes da última aprovação (para o efeito Kahoot ▲▼). */
  anterior?: Record<string, { posicao: number; pontos: number }>;
  /** Pedidos de registo (demo: palavra-passe guardada em claro APENAS localmente). */
  pedidos?: (PedidoRegisto & { palavraPasse: string })[];
  /** Ronda atual (começa em 1) e vencedores das rondas anteriores. */
  ronda?: number;
  vencedores?: Vencedor[];
}

let estado: Estado | null = null;

function carregar(): Estado {
  if (estado) return estado;
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) estado = JSON.parse(bruto) as Estado;
  } catch { /* armazenamento indisponível */ }
  if (!estado) {
    const registos = gerarRegistosDemo();
    estado = { registos, seq: registos.length + 1, atualizadoEm: new Date().toISOString() };
  }
  return estado;
}

function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* ignorar */ }
}

// Sincroniza alterações feitas noutro separador
try {
  window.addEventListener('storage', (e) => {
    if (e.key === CHAVE) { estado = null; }
  });
} catch { /* ignorar */ }

const latencia = (ms = 250 + Math.random() * 250) => new Promise((r) => setTimeout(r, ms));

/** Contas ativas: as de demonstração + pedidos aprovados. */
function contas(): UtilizadorDemo[] {
  const aprovadas = (carregar().pedidos ?? []).filter((p) => p.estado === 'APROVADO').map((p): UtilizadorDemo => ({
    id: p.id, nome: p.nome, email: p.email, perfil: p.perfil, turmaId: p.turmaId, turmaNome: p.turmaNome, palavraPasse: p.palavraPasse,
  }));
  return [...UTILIZADORES_DEMO, ...aprovadas];
}

function semSegredo(c: UtilizadorDemo): Utilizador {
  const { palavraPasse: _p, ...u } = c; void _p;
  return u;
}

/** A sessão só é válida se a conta ainda existir com os mesmos dados (ex.: as turmas podem ter mudado). */
function contaAtual(u: Utilizador | null) {
  return u ? contas().find((c) => c.id === u.id && c.email === u.email && (c.turmaId ?? null) === (u.turmaId ?? null)) : undefined;
}

function exigir(u: Utilizador | null): Utilizador {
  if (!u) throw new ErroApi(401, 'Inicie sessão para continuar.');
  if (!contaAtual(u)) throw new ErroApi(401, 'A sua sessão já não é válida (os dados da competição foram atualizados). Saia e entre novamente.');
  return u;
}

const rondaAtual = () => carregar().ronda ?? 1;
/** Só contam os registos aprovados na ronda atual. */
const daRonda = (r: Registo) => r.estado === 'APROVADO' && (r.ronda ?? 1) === rondaAtual();

function pontosTurma(id: string) {
  return carregar().registos
    .filter((r) => r.turmaId === id && daRonda(r))
    .reduce((s, r) => s + (r.pontos ?? 0), 0);
}

function turmasComPontos(): Turma[] {
  return TURMAS_DEMO.map((t) => ({ ...t, pontos: pontosTurma(t.id) }));
}

function ultimoAprovado(id: string) {
  const datas = carregar().registos.filter((r) => r.turmaId === id && daRonda(r)).map((r) => r.validadoEm ?? '');
  return datas.sort().pop() ?? '';
}

function calcularRanking(): EntradaRanking[] {
  return turmasComPontos().sort((a, b) =>
    b.pontos - a.pontos
    // Desempate PROVISÓRIO (decisão pendente): quem atingiu a pontuação primeiro, depois nome
    || ultimoAprovado(a.id).localeCompare(ultimoAprovado(b.id))
    || a.nome.localeCompare(b.nome))
    .map((t, i) => ({ posicao: i + 1, turmaId: t.id, turmaNome: t.nome, pontos: t.pontos, meta: t.meta, ultimaContribuicao: ultimoAprovado(t.id) || undefined }));
}

export const backendDemo = {
  /** Usado ao abrir a aplicação: descarta sessões de contas/turmas que já não existem. */
  sessaoValida: (u: Utilizador | null) => !!contaAtual(u),

  async login(email: string, palavraPasse: string): Promise<Sessao> {
    await latencia(600);
    const conta = contas().find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    const pedido = carregar().pedidos?.find((x) => x.email === email.trim().toLowerCase() && x.estado !== 'APROVADO');
    if (!conta && pedido && pedido.palavraPasse === palavraPasse) {
      throw new ErroApi(403, pedido.estado === 'PENDENTE' ? 'A sua conta ainda aguarda aprovação de um professor.' : 'O seu pedido de registo foi recusado. Fale com a direção da escola.');
    }
    if (!conta || conta.palavraPasse !== palavraPasse) throw new ErroApi(401, 'Email ou palavra-passe incorretos.');
    return { utilizador: semSegredo(conta) };
  },

  async registar(novo: NovoUtilizador): Promise<PedidoRegisto> {
    await latencia(700);
    const email = novo.email.trim().toLowerCase();
    if (!emailDaEscola(email)) throw new ErroApi(400, `Só são aceites emails da escola (@${ESCOLA.dominio}).`);
    if (novo.nome.trim().length < 3) throw new ErroApi(400, 'Indique o nome completo.');
    if (novo.palavraPasse.length < 8) throw new ErroApi(400, 'A palavra-passe deve ter pelo menos 8 caracteres.');
    if (novo.perfil === 'DELEGADO' && !TURMAS_DEMO.some((t) => t.id === novo.turmaId)) throw new ErroApi(400, 'Escolha a turma.');
    const s = carregar();
    s.pedidos ??= [];
    if (contas().some((c) => c.email === email) || s.pedidos.some((p) => p.email === email && p.estado !== 'RECUSADO'))
      throw new ErroApi(409, 'Já existe uma conta ou pedido com este email.');
    const turma = TURMAS_DEMO.find((t) => t.id === novo.turmaId);
    // Só há um professor na competição
    if (novo.perfil === 'PROFESSOR' && (contas().some((c) => c.perfil === 'PROFESSOR')
      || s.pedidos.some((p) => p.perfil === 'PROFESSOR' && p.estado === 'PENDENTE')))
      throw new ErroApi(409, 'A competição já tem professor(a) responsável. Só é necessário um.');
    // Cada turma tem um só delegado (4 turmas = 4 delegados)
    if (novo.perfil === 'DELEGADO' && (contas().some((c) => c.perfil === 'DELEGADO' && c.turmaId === turma!.id)
      || s.pedidos.some((p) => p.perfil === 'DELEGADO' && p.turmaId === turma!.id && p.estado === 'PENDENTE')))
      throw new ErroApi(409, `A Turma ${turma!.nome} já tem delegado(a). Cada turma só pode ter um.`);
    const pedido = {
      id: `P-${String(s.pedidos.length + 1).padStart(3, '0')}`, nome: novo.nome.trim(), email, perfil: novo.perfil,
      ...(novo.perfil === 'DELEGADO' && { turmaId: turma!.id, turmaNome: turma!.nome }),
      criadoEm: new Date().toISOString(), estado: 'PENDENTE' as const, palavraPasse: novo.palavraPasse,
    };
    s.pedidos.unshift(pedido);
    guardar();
    emitir({ tipo: 'ATUALIZACAO' });
    const { palavraPasse: _p, ...publico } = pedido; void _p;
    return publico;
  },

  async pedidos(u: Utilizador | null): Promise<PedidoRegisto[]> {
    await latencia();
    const user = exigir(u);
    if (user.perfil !== 'PROFESSOR') throw new ErroApi(403, 'Apenas professores podem gerir contas.');
    return (carregar().pedidos ?? []).map(({ palavraPasse: _p, ...p }) => { void _p; return p; });
  },

  async decidirPedido(u: Utilizador | null, id: string, decisao: 'APROVADO' | 'RECUSADO'): Promise<PedidoRegisto> {
    await latencia(500);
    const user = exigir(u);
    if (user.perfil !== 'PROFESSOR') throw new ErroApi(403, 'Apenas professores podem gerir contas.');
    const p = carregar().pedidos?.find((x) => x.id === id);
    if (!p) throw new ErroApi(404, 'Pedido não encontrado.');
    if (p.estado !== 'PENDENTE') throw new ErroApi(409, 'Este pedido já foi decidido.');
    p.estado = decisao;
    p.decididoPor = user.nome;
    guardar();
    emitir({ tipo: 'ATUALIZACAO' });
    const { palavraPasse: _p, ...publico } = p; void _p;
    return publico;
  },

  async turmas(): Promise<Turma[]> {
    await latencia();
    return turmasComPontos();
  },

  async turma(id: string): Promise<Turma> {
    await latencia();
    const t = turmasComPontos().find((x) => x.id === id);
    if (!t) throw new ErroApi(404, 'Turma não encontrada.');
    return t;
  },

  async materiais(): Promise<Material[]> {
    await latencia(100);
    return MATERIAIS;
  },

  async registos(u: Utilizador | null, f: FiltrosRegisto): Promise<Pagina<Registo>> {
    await latencia();
    const user = exigir(u);
    let lista = [...carregar().registos];
    // Regra de permissão: delegado só vê a própria turma
    if (user.perfil === 'DELEGADO') lista = lista.filter((r) => r.turmaId === user.turmaId);
    else if (f.turmaId) lista = lista.filter((r) => r.turmaId === f.turmaId);
    if (f.material) lista = lista.filter((r) => r.material === f.material);
    if (f.estado) lista = lista.filter((r) => r.estado === f.estado);
    if (f.de) lista = lista.filter((r) => r.data >= f.de!);
    if (f.ate) lista = lista.filter((r) => r.data <= f.ate!);
    if (f.pesquisa) {
      const q = f.pesquisa.toLowerCase();
      lista = lista.filter((r) =>
        [r.id, r.turmaNome, r.delegadoNome, r.professorNome ?? '', materialPorId(r.material).nome, r.observacoes ?? '']
          .some((c) => c.toLowerCase().includes(q)));
    }
    lista.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
    const tamanho = f.tamanho ?? 10;
    const pagina = Math.max(1, f.pagina ?? 1);
    return { itens: lista.slice((pagina - 1) * tamanho, pagina * tamanho), total: lista.length, pagina, tamanho };
  },

  async criarRegisto(u: Utilizador | null, novo: NovoRegisto): Promise<Registo> {
    await latencia(700);
    const user = exigir(u);
    if (user.perfil !== 'DELEGADO' || !user.turmaId) throw new ErroApi(403, 'Apenas delegados podem registar materiais.');
    const mat = MATERIAIS.find((m) => m.id === novo.material);
    if (!mat || mat.unidade !== novo.unidade) throw new ErroApi(400, 'Unidade incompatível com o material.');
    if (!(novo.quantidade > 0) || (!mat.decimal && !Number.isInteger(novo.quantidade)))
      throw new ErroApi(400, 'Quantidade inválida.');
    const s = carregar();
    const turma = TURMAS_DEMO.find((t) => t.id === user.turmaId)!;
    const registo: Registo = {
      id: `R-${String(s.seq++).padStart(4, '0')}`,
      turmaId: turma.id, // obtida do utilizador autenticado, nunca do formulário
      turmaNome: turma.nome,
      material: novo.material,
      quantidade: novo.quantidade,
      unidade: novo.unidade,
      data: novo.data,
      criadoEm: new Date().toISOString(),
      observacoes: novo.observacoes?.trim() || undefined,
      estado: 'PENDENTE',
      delegadoNome: user.nome,
    };
    s.registos.unshift(registo);
    s.atualizadoEm = new Date().toISOString();
    guardar();
    emitir({ tipo: 'REGISTO_CRIADO' });
    return registo;
  },

  async validar(u: Utilizador | null, id: string, decisao: 'APROVADO' | 'REJEITADO', motivo?: string): Promise<Registo> {
    await latencia(600);
    const user = exigir(u);
    if (user.perfil !== 'PROFESSOR') throw new ErroApi(403, 'Apenas professores podem validar registos.');
    const s = carregar();
    const r = s.registos.find((x) => x.id === id);
    if (!r) throw new ErroApi(404, 'Registo não encontrado.');
    // Garante que cada registo só é contabilizado uma vez
    if (r.estado !== 'PENDENTE') throw new ErroApi(409, 'Este registo já foi validado.');
    if (decisao === 'REJEITADO' && !motivo?.trim()) throw new ErroApi(400, 'Indique o motivo da rejeição.');
    if (decisao === 'APROVADO') {
      // Guarda a classificação antes desta aprovação ("ronda" do Kahoot)
      s.anterior = Object.fromEntries(calcularRanking().map((e) => [e.turmaId, { posicao: e.posicao, pontos: e.pontos }]));
    }
    r.estado = decisao;
    r.professorNome = user.nome;
    r.validadoEm = new Date().toISOString();
    if (decisao === 'APROVADO') { r.pontos = pontosDemo(r.material, r.quantidade); r.ronda = rondaAtual(); }
    else r.motivoRejeicao = motivo!.trim();
    s.atualizadoEm = r.validadoEm;
    if (decisao === 'APROVADO') {
      // Fim de ronda: a 1.ª turma que atinge a meta ganha; depois todas voltam a 0.
      const lider = calcularRanking()[0];
      if (lider && lider.pontos >= lider.meta) {
        s.vencedores = [{ ronda: rondaAtual(), turmaId: lider.turmaId, turmaNome: lider.turmaNome, pontos: lider.pontos, data: r.validadoEm }, ...(s.vencedores ?? [])];
        s.ronda = rondaAtual() + 1;
        s.anterior = undefined;
      }
    }
    guardar();
    emitir({ tipo: 'REGISTO_VALIDADO' });
    return { ...r };
  },

  async ranking(): Promise<Ranking> {
    await latencia();
    const anterior = carregar().anterior;
    const entradas = calcularRanking().map((e) => ({
      ...e,
      posicaoAnterior: anterior?.[e.turmaId]?.posicao ?? e.posicao,
      pontosAnteriores: anterior?.[e.turmaId]?.pontos ?? e.pontos,
    }));
    return { entradas, atualizadoEm: carregar().atualizadoEm, ronda: rondaAtual(), vencedores: carregar().vencedores ?? [] };
  },

  async resumo(u: Utilizador | null): Promise<Resumo> {
    await latencia();
    exigir(u);
    const regs = carregar().registos;
    return {
      totalPontos: regs.filter(daRonda).reduce((s, r) => s + (r.pontos ?? 0), 0),
      totalRegistos: regs.length,
      registosPendentes: regs.filter((r) => r.estado === 'PENDENTE').length,
      registosAprovados: regs.filter((r) => r.estado === 'APROVADO').length,
      registosRejeitados: regs.filter((r) => r.estado === 'REJEITADO').length,
      turmasParticipantes: TURMAS_DEMO.length,
      porMaterial: MATERIAIS.map((m) => ({
        material: m.id,
        unidade: m.unidade,
        quantidadeAprovada: Math.round(regs.filter((r) => r.material === m.id && r.estado === 'APROVADO').reduce((s, r) => s + r.quantidade, 0) * 10) / 10,
        quantidadePendente: Math.round(regs.filter((r) => r.material === m.id && r.estado === 'PENDENTE').reduce((s, r) => s + r.quantidade, 0) * 10) / 10,
      })),
    };
  },

  async evolucao(dias = 14): Promise<PontoEvolucao[]> {
    await latencia();
    const regs = carregar().registos.filter((r) => daRonda(r) && r.validadoEm);
    const pontos: PontoEvolucao[] = [];
    for (let i = dias - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i); d.setHours(23, 59, 59, 999);
      const valores: Record<string, number> = {};
      for (const t of TURMAS_DEMO)
        valores[t.id] = regs.filter((r) => r.turmaId === t.id && new Date(r.validadoEm!) <= d).reduce((s, r) => s + (r.pontos ?? 0), 0);
      pontos.push({ data: d.toISOString().slice(0, 10), valores });
    }
    return pontos;
  },

  repor() {
    try { localStorage.removeItem(CHAVE); } catch { /* ignorar */ }
    estado = null;
    emitir({ tipo: 'ATUALIZACAO' });
  },
};
