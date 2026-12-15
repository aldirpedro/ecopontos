import { emModoDemo } from './env';

/** Dados da escola. O domínio do email institucional é configurável em
 *  VITE_DOMINIO_ESCOLA (ex.: o domínio Google Workspace da escola).
 *  ⚠ PENDENTE: confirmar o domínio real da Escola Profissional do Fundão. */
export const ESCOLA = {
  nome: 'Escola Profissional do Fundão',
  dominio: ((import.meta.env.VITE_DOMINIO_ESCOLA as string | undefined) || (emModoDemo ? 'demo.pt' : '')).replace(/^@/, '').toLowerCase(),
};

export function emailDaEscola(email: string) {
  const e = email.trim().toLowerCase();
  return Boolean(ESCOLA.dominio) && /^[^\s@]+@[^\s@]+$/.test(e) && e.endsWith('@' + ESCOLA.dominio);
}
