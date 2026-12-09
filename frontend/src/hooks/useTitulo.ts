import { useEffect } from 'react';
export function useTitulo(t: string) {
  useEffect(() => { document.title = `${t} · Eco Pontos`; }, [t]);
}
