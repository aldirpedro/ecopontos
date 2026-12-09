import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

type Tipo = 'sucesso' | 'erro' | 'info';
interface Toast { id: number; tipo: Tipo; texto: string }
const Ctx = createContext<(tipo: Tipo, texto: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const fechar = (id: number) => setToasts((t) => t.filter((x) => x.id !== id));
  const mostrar = useCallback((tipo: Tipo, texto: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, tipo, texto }]);
    setTimeout(() => fechar(id), 5000);
  }, []);
  const Icone = { sucesso: CheckCircle2, erro: AlertTriangle, info: Info };
  return (
    <Ctx.Provider value={mostrar}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => {
          const I = Icone[t.tipo];
          return (
            <div key={t.id} className={`toast toast-${t.tipo}`}>
              <I size={18} aria-hidden />
              <span>{t.texto}</span>
              <button className="icon-btn" onClick={() => fechar(t.id)} aria-label="Fechar notificação"><X size={16} /></button>
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(Ctx);
