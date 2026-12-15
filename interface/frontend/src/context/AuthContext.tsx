import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Utilizador } from '../types';
import { authService } from '../services/authService';
import { definirAoExpirar } from '../services/apiClient';

interface AuthCtx {
  utilizador: Utilizador | null;
  aVerificar: boolean;
  entrar: (email: string, pw: string) => Promise<Utilizador>;
  sair: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [utilizador, setUtilizador] = useState<Utilizador | null>(authService.utilizadorAtual());
  const [aVerificar, setAVerificar] = useState(true);

  useEffect(() => {
    definirAoExpirar(() => { authService.limparLocal(); setUtilizador(null); });
    authService.validarSessao().then((u) => setUtilizador(u)).finally(() => setAVerificar(false));
  }, []);

  const entrar = useCallback(async (email: string, pw: string) => {
    const u = await authService.login(email, pw);
    setUtilizador(u);
    return u;
  }, []);

  const sair = useCallback(async () => {
    await authService.logout();
    setUtilizador(null);
  }, []);

  return <Ctx.Provider value={{ utilizador, aVerificar, entrar, sair }}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth fora do AuthProvider');
  return c;
}
