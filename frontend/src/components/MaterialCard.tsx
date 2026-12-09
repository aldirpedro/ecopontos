import type { MaterialId, Unidade } from '../types';
import { ESTILO_MATERIAL, NOME_UNIDADE } from '../config/materiais';
import { ArteMaterial } from './Ilustracoes';
import { MaterialIcon } from './MaterialIcon';
import { formatarQuantidade } from '../utils/formatar';
import { ShieldAlert } from 'lucide-react';

export function MaterialCard({ material, nome, unidade, total, pendente }: {
  material: MaterialId; nome: string; unidade: Unidade; total?: number; pendente?: number;
}) {
  const e = ESTILO_MATERIAL[material];
  const comTotais = total !== undefined;
  return (
    <article className="card material-card" style={{ ['--cor-material' as string]: e.cor }}>
      {!comTotais && (
        <figure className="material-card-arte" aria-label={`Ilustração: ${e.fotografia}`}>
          <ArteMaterial material={material} />
        </figure>
      )}
      <div className="material-card-corpo">
        <div className="material-card-cabecalho">
          <span className="material-card-icone" style={{ background: e.corFundo, color: e.cor }}><MaterialIcon material={material} size={20} /></span>
          <div>
            <h3>{nome}</h3>
            <p className="texto-suave">Registado em {NOME_UNIDADE[unidade]}</p>
          </div>
        </div>
        {comTotais ? (
          <div className="material-card-totais">
            <strong>{formatarQuantidade(total!, unidade)}</strong>
            <span className="texto-suave">aprovados</span>
            {!!pendente && <span className="texto-suave"> · {formatarQuantidade(pendente, unidade)} pendentes</span>}
          </div>
        ) : (
          <>
            <p>{e.descricao}</p>
            {material === 'PILHAS' && (
              <p className="aviso-seguranca"><ShieldAlert size={16} aria-hidden /> Nunca deitar pilhas no lixo comum. Entregar apenas no pilhão.</p>
            )}
          </>
        )}
      </div>
      <span className="material-card-faixa" aria-hidden />
    </article>
  );
}
