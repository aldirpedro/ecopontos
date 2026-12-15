/** Erro apresentável ao utilizador, sem detalhes técnicos sensíveis. */
export class ErroApi extends Error {
  constructor(public estado: number, mensagem: string) {
    super(mensagem);
    this.name = 'ErroApi';
  }
}

export function mensagemParaEstado(estado: number): string {
  if (estado === 0) return 'Não foi possível contactar o servidor. Verifique a ligação e tente novamente.';
  if (estado === 400 || estado === 422) return 'Os dados enviados não são válidos. Reveja o formulário.';
  if (estado === 401) return 'A sua sessão expirou ou as credenciais estão incorretas.';
  if (estado === 403) return 'Não tem permissão para realizar esta operação.';
  if (estado === 404) return 'O recurso pedido não foi encontrado.';
  if (estado === 409) return 'Este registo já foi processado por outra pessoa.';
  if (estado >= 500) return 'Ocorreu um erro no servidor. Tente novamente dentro de momentos.';
  return 'Ocorreu um erro inesperado.';
}

export const mensagemErro = (e: unknown) =>
  e instanceof ErroApi ? e.message : 'Ocorreu um erro inesperado. Tente novamente.';
