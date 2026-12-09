import type { Registo } from '../types';
import { MaterialIcon } from './MaterialIcon';
import { StatusBadge } from './StatusBadge';
import { ESTILO_MATERIAL } from '../config/materiais';
import { formatarDataHora, formatarQuantidade } from '../utils/formatar';

export function ListaAtividade({ registos }: { registos: Registo[] }) {
  return (
    <ul className="atividade">
      {registos.map((r) => {
        const e = ESTILO_MATERIAL[r.material];
        const quando = r.validadoEm ?? r.criadoEm;
        return (
          <li key={r.id}>
            <span className="atividade-icone" style={{ background: e.corFundo, color: e.cor }}><MaterialIcon material={r.material} size={17} /></span>
            <div className="atividade-texto">
              <p>
                <strong>Turma {r.turmaNome}</strong> · {formatarQuantidade(r.quantidade, r.unidade)} de {e.curto.toLowerCase()}
                {r.estado === 'APROVADO' && r.pontos !== undefined && <span className="ganho"> +{r.pontos} pts</span>}
              </p>
              <small className="texto-suave">
                {r.estado === 'PENDENTE' ? `Submetido por ${r.delegadoNome}` : `${r.estado === 'APROVADO' ? 'Aprovado' : 'Rejeitado'} por ${r.professorNome}`} · {formatarDataHora(quando)}
              </small>
            </div>
            <StatusBadge estado={r.estado} />
          </li>
        );
      })}
    </ul>
  );
}
