import { Search, X } from 'lucide-react';
import type { FiltrosRegisto, Turma } from '../types';
import { MATERIAIS } from '../config/materiais';

export function Filtros({ filtros, aoMudar, turmas, mostrarTurma = true, mostrarEstado = true }: {
  filtros: FiltrosRegisto; aoMudar: (f: FiltrosRegisto) => void; turmas?: Turma[]; mostrarTurma?: boolean; mostrarEstado?: boolean;
}) {
  const set = (p: Partial<FiltrosRegisto>) => aoMudar({ ...filtros, ...p, pagina: 1 });
  const ativos = Boolean(filtros.turmaId || filtros.material || (mostrarEstado && filtros.estado) || filtros.de || filtros.ate || filtros.pesquisa);
  return (
    <div className="filtros" role="search">
      <div className="input-icone filtro-pesquisa">
        <Search size={16} aria-hidden />
        <input type="search" placeholder="Pesquisar por ID, delegado, professor…" aria-label="Pesquisar registos"
          value={filtros.pesquisa ?? ''} onChange={(e) => set({ pesquisa: e.target.value })} />
      </div>
      {mostrarTurma && turmas && (
        <select aria-label="Filtrar por turma" value={filtros.turmaId ?? ''} onChange={(e) => set({ turmaId: e.target.value || undefined })}>
          <option value="">Todas as turmas</option>
          {turmas.map((t) => <option key={t.id} value={t.id}>Turma {t.nome}</option>)}
        </select>
      )}
      <select aria-label="Filtrar por material" value={filtros.material ?? ''} onChange={(e) => set({ material: e.target.value as FiltrosRegisto['material'] })}>
        <option value="">Todos os materiais</option>
        {MATERIAIS.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
      </select>
      {mostrarEstado && (
        <select aria-label="Filtrar por estado" value={filtros.estado ?? ''} onChange={(e) => set({ estado: e.target.value as FiltrosRegisto['estado'] })}>
          <option value="">Todos os estados</option>
          <option value="PENDENTE">Pendente</option>
          <option value="APROVADO">Aprovado</option>
          <option value="REJEITADO">Rejeitado</option>
        </select>
      )}
      <label className="filtro-data"><span>De</span><input type="date" value={filtros.de ?? ''} onChange={(e) => set({ de: e.target.value || undefined })} /></label>
      <label className="filtro-data"><span>Até</span><input type="date" value={filtros.ate ?? ''} onChange={(e) => set({ ate: e.target.value || undefined })} /></label>
      {ativos && (
        <button className="btn btn-fantasma btn-sm" onClick={() => aoMudar({ pagina: 1, tamanho: filtros.tamanho, ...(mostrarEstado ? {} : { estado: filtros.estado }) })}>
          <X size={15} aria-hidden /> Limpar
        </button>
      )}
    </div>
  );
}
