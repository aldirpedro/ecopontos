import { useState } from 'react';
import { CheckCircle2, Clock3, XCircle } from 'lucide-react';
import { useDados } from '../hooks/useDados';
import { registoService } from '../services/registoService';
import { turmaService } from '../services/turmaService';
import { CabecalhoPagina } from '../components/Cabecalho';
import { ValidationTable } from '../components/ValidationTable';
import { Filtros } from '../components/Filtros';
import { Paginacao } from '../components/Paginacao';
import { Carregamento, ErroEstado, Vazio } from '../components/Estados';
import { DashboardStats } from '../components/DashboardStats';
import { useTitulo } from '../hooks/useTitulo';
import type { EstadoRegisto, FiltrosRegisto } from '../types';

const SEPARADORES: { estado: EstadoRegisto | ''; texto: string }[] = [
  { estado: 'PENDENTE', texto: 'Pendentes' },
  { estado: 'APROVADO', texto: 'Aprovados' },
  { estado: 'REJEITADO', texto: 'Rejeitados' },
  { estado: '', texto: 'Todos' },
];

export function Validacao() {
  useTitulo('Validação');
  const [filtros, setFiltros] = useState<FiltrosRegisto>({ estado: 'PENDENTE', pagina: 1, tamanho: 8 });
  const lista = useDados(() => registoService.listar(filtros), [JSON.stringify(filtros)]);
  const resumo = useDados(() => turmaService.resumo());
  const turmas = useDados(() => turmaService.listar());
  const recarregar = () => { lista.recarregar(true); resumo.recarregar(true); };

  return (
    <div className="pagina">
      <CabecalhoPagina sobretitulo="Painel da professora" titulo="Validação de registos"
        descricao="Confirme as recolhas submetidas pelos delegados. Apenas registos aprovados contam para a pontuação." />

      {resumo.dados && (
        <DashboardStats stats={[
          { rotulo: 'Pendentes', valor: resumo.dados.registosPendentes, detalhe: 'Requerem a sua ação', Icone: Clock3, tom: 'ambar' },
          { rotulo: 'Aprovados', valor: resumo.dados.registosAprovados, detalhe: 'Contam para o ranking', Icone: CheckCircle2, tom: 'verde' },
          { rotulo: 'Rejeitados', valor: resumo.dados.registosRejeitados, detalhe: 'Com motivo registado', Icone: XCircle, tom: 'vermelho' },
        ]} />
      )}

      <section className="card painel" aria-label="Lista de registos">
        <div className="separadores" role="tablist" aria-label="Estado dos registos">
          {SEPARADORES.map((s) => (
            <button key={s.texto} role="tab" aria-selected={filtros.estado === s.estado} className={`separador ${filtros.estado === s.estado ? 'ativo' : ''}`}
              onClick={() => setFiltros({ ...filtros, estado: s.estado, pagina: 1 })}>
              {s.texto}
              {s.estado === 'PENDENTE' && !!resumo.dados?.registosPendentes && <span className="contador">{resumo.dados.registosPendentes}</span>}
            </button>
          ))}
        </div>
        <Filtros filtros={filtros} aoMudar={setFiltros} turmas={turmas.dados ?? []} mostrarEstado={false} />
        {lista.erro ? <ErroEstado mensagem={lista.erro} tentarNovamente={lista.recarregar} />
          : !lista.dados ? <Carregamento linhas={6} />
          : lista.dados.itens.length === 0
            ? <Vazio titulo={filtros.estado === 'PENDENTE' ? 'Tudo em dia!' : 'Sem resultados'} texto={filtros.estado === 'PENDENTE' ? 'Não há registos pendentes de validação.' : 'Ajuste os filtros para encontrar registos.'} />
            : <div className={lista.aCarregar ? 'a-atualizar' : ''}>
                <ValidationTable registos={lista.dados.itens} aoValidar={recarregar} mostrarProfessor={filtros.estado !== 'PENDENTE'} />
                <Paginacao pagina={lista.dados.pagina} total={lista.dados.total} tamanho={lista.dados.tamanho} aoMudar={(p) => setFiltros({ ...filtros, pagina: p })} />
              </div>}
      </section>
    </div>
  );
}
