/** Tipos partilhados do frontend Eco Pontos.
 *  NOTA: espelham a proposta de contrato descrita em docs/ENDPOINTS.md.
 *  Devem ser ajustados quando os DTOs reais do backend Jakarta EE estiverem definidos. */

export type Perfil = 'DELEGADO' | 'PROFESSOR';
export type EstadoRegisto = 'PENDENTE' | 'APROVADO' | 'REJEITADO';
export type MaterialId = 'PAPEL' | 'PLASTICO' | 'VIDRO' | 'PILHAS';
export type Unidade = 'kg' | 'un';

export interface Utilizador {
  id: string;
  nome: string;
  email: string;
  perfil: Perfil;
  /** Apenas para delegados: turma que representam. */
  turmaId?: string;
  turmaNome?: string;
}

export interface Sessao {
  utilizador: Utilizador;
  /** Opcional: só existe se o backend usar tokens (ex.: JWT). Com sessão por cookie fica vazio. */
  token?: string;
}

export interface Turma {
  id: string;
  nome: string;
  ano: string;
  delegadoNome: string;
  meta: number;
  /** Pontos validados, calculados pelo servidor. */
  pontos: number;
}

export interface Material {
  id: MaterialId;
  nome: string;
  unidade: Unidade;
  /** true = aceita decimais (kg); false = apenas inteiros (un). */
  decimal: boolean;
}

export interface Registo {
  id: string;
  turmaId: string;
  turmaNome: string;
  material: MaterialId;
  quantidade: number;
  unidade: Unidade;
  /** Data da recolha (AAAA-MM-DD). */
  data: string;
  /** Momento da submissão (ISO 8601). */
  criadoEm: string;
  observacoes?: string;
  estado: EstadoRegisto;
  delegadoNome: string;
  professorNome?: string;
  validadoEm?: string;
  motivoRejeicao?: string;
  /** Pontos atribuídos pelo servidor (apenas quando APROVADO). */
  pontos?: number;
  /** Ronda da competição em que o registo foi aprovado. */
  ronda?: number;
}

export interface NovoRegisto {
  material: MaterialId;
  quantidade: number;
  unidade: Unidade;
  data: string;
  observacoes?: string;
}

export interface FiltrosRegisto {
  turmaId?: string;
  material?: MaterialId | '';
  estado?: EstadoRegisto | '';
  de?: string;
  ate?: string;
  pesquisa?: string;
  pagina?: number;
  tamanho?: number;
}

export interface Pagina<T> {
  itens: T[];
  total: number;
  pagina: number;
  tamanho: number;
}

export interface EntradaRanking {
  posicao: number;
  turmaId: string;
  turmaNome: string;
  pontos: number;
  meta: number;
  /** Posição antes da última validação aprovada (para mostrar ▲▼, estilo Kahoot). */
  posicaoAnterior?: number;
  /** Pontos antes da última validação aprovada. */
  pontosAnteriores?: number;
  /** Data da última contribuição aprovada (ISO), para assinalar turmas paradas. */
  ultimaContribuicao?: string;
}

export interface Vencedor {
  ronda: number;
  turmaId: string;
  turmaNome: string;
  pontos: number;
  data: string;
}

export interface Ranking {
  entradas: EntradaRanking[];
  atualizadoEm: string;
  /** Ronda atual. Quando uma turma atinge a meta, ganha a ronda e todas voltam a 0. */
  ronda?: number;
  /** Vencedores das rondas anteriores (mais recente primeiro). */
  vencedores?: Vencedor[];
}

export interface TotalMaterial {
  material: MaterialId;
  unidade: Unidade;
  quantidadeAprovada: number;
  quantidadePendente: number;
}

export interface Resumo {
  totalPontos: number;
  totalRegistos: number;
  registosPendentes: number;
  registosAprovados: number;
  registosRejeitados: number;
  turmasParticipantes: number;
  porMaterial: TotalMaterial[];
}

export interface PontoEvolucao {
  data: string;
  /** Pontos acumulados por turma nesse dia. */
  valores: Record<string, number>;
}

export type EstadoPedido = 'PENDENTE' | 'APROVADO' | 'RECUSADO';

export interface NovoUtilizador {
  nome: string;
  email: string;
  palavraPasse: string;
  perfil: Perfil;
  /** Obrigatório para delegados. */
  turmaId?: string;
}

/** Pedido de criação de conta, aprovado por um professor. */
export interface PedidoRegisto {
  id: string;
  nome: string;
  email: string;
  perfil: Perfil;
  turmaId?: string;
  turmaNome?: string;
  criadoEm: string;
  estado: EstadoPedido;
  decididoPor?: string;
}
