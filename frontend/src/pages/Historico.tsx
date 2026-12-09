import { useState } from 'react';
import { useDados } from '../hooks/useDados';
import { registoService } from '../services/registoService';
import { turmaService } from '../services/turmaService';
import { CabecalhoPagina } from '../components/Cabecalho';
import { ValidationTable } from '../components/ValidationTable';
import { Filtros } from '../components/Filtros';
import { Paginacao } from '../components/Paginacao';
import { Carregamento, ErroEstado, Vazio } from '../components/Estados';
import { useAuth } from '../context/AuthContext';
import { useTitulo } from '../hooks/useTitulo';
import type { FiltrosRegisto } from '../types';

export function Historico() {
  useTitulo('Histórico');
  const { utilizador } = useAuth();
  const professor = utilizador?.perfil === 'PROFESSOR';
  const [filtros, setFiltros] = useState<FiltrosRegisto>({ pagina: 1, tamanho: 10 });
  const lista = useDados(() => registoService.listar(filtros), [JSON.stringify(filtros)]);
  const turmas = useDados(() => (professor ? turmaService.listar() : Promise.resolve([])), [professor]);
  return (
    <div className="pagina">
      <CabecalhoPagina sobretitulo="Registos" titulo="Histórico de reciclagem"
        descricao={professor ? 'Todos os registos das quatro turmas e respetivas validações.' : `Registos da Turma ${utilizador?.turmaNome}. Abra um registo para ver detalhes ou o motivo de rejeição.`} />
      <section className="card painel">
        <Filtros filtros={filtros} aoMudar={setFiltros} turmas={turmas.dados ?? []} mostrarTurma={professor} />
        {lista.erro ? <ErroEstado mensagem={lista.erro} tentarNovamente={lista.recarregar} />
          : !lista.dados ? <Carregamento linhas={6} />
          : lista.dados.itens.length === 0 ? <Vazio titulo="Sem registos" texto="Não foram encontrados registos com estes filtros." />
          : <div className={lista.aCarregar ? 'a-atualizar' : ''}>
              <ValidationTable registos={lista.dados.itens} aoValidar={() => lista.recarregar(true)} podeValidar={professor} mostrarProfessor />
              <Paginacao pagina={lista.dados.pagina} total={lista.dados.total} tamanho={lista.dados.tamanho} aoMudar={(p) => setFiltros({ ...filtros, pagina: p })} />
            </div>}
      </section>
    </div>
  );
}
