import { useState } from 'react';
import { Check, GraduationCap, Users, X } from 'lucide-react';
import { useDados } from '../hooks/useDados';
import { utilizadorService } from '../services/utilizadorService';
import { turmaService } from '../services/turmaService';
import { CabecalhoPagina } from '../components/Cabecalho';
import { Carregamento, ErroEstado, Spinner, Vazio } from '../components/Estados';
import { Modal } from '../components/Modal';
import { useTitulo } from '../hooks/useTitulo';
import { useToast } from '../context/ToastContext';
import { mensagemErro } from '../services/erros';
import { formatarDataHora } from '../utils/formatar';
import { ESCOLA } from '../config/escola';
import type { PedidoRegisto } from '../types';

const ESTADO = { PENDENTE: ['Pendente', 'badge-pendente'], APROVADO: ['Aprovado', 'badge-aprovado'], RECUSADO: ['Recusado', 'badge-rejeitado'] } as const;

export function Utilizadores() {
  useTitulo('Contas');
  const toast = useToast();
  const [ver, setVer] = useState<'PENDENTE' | 'TODOS'>('PENDENTE');
  const lista = useDados(() => utilizadorService.pedidos());
  const turmas = useDados(() => turmaService.listar());
  const [acao, setAcao] = useState<{ tipo: 'aprovar' | 'recusar'; p: PedidoRegisto } | null>(null);
  const [aProcessar, setAProcessar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const itens = (lista.dados ?? []).filter((p) => ver === 'TODOS' || p.estado === 'PENDENTE');
  const pendentes = (lista.dados ?? []).filter((p) => p.estado === 'PENDENTE').length;
  const delegadoAtual = acao?.p.turmaId ? turmas.dados?.find((t) => t.id === acao.p.turmaId)?.delegadoNome : undefined;

  async function confirmar() {
    if (!acao || aProcessar) return;
    setAProcessar(true); setErro(null);
    try {
      if (acao.tipo === 'aprovar') { await utilizadorService.aprovar(acao.p.id); toast('sucesso', `Conta de ${acao.p.nome} ativada.`); }
      else { await utilizadorService.recusar(acao.p.id); toast('info', `Pedido de ${acao.p.nome} recusado.`); }
      setAcao(null); lista.recarregar(true);
    } catch (e) { setErro(mensagemErro(e)); }
    finally { setAProcessar(false); }
  }

  return (
    <div className="pagina">
      <CabecalhoPagina sobretitulo="Gestão de acessos" titulo="Contas da escola"
        descricao={`Confirme quem se registou com o email @${ESCOLA.dominio}. Só depois da aprovação a conta pode entrar.`} />
      <section className="card painel">
        <div className="separadores" role="tablist">
          <button role="tab" aria-selected={ver === 'PENDENTE'} className={`separador ${ver === 'PENDENTE' ? 'ativo' : ''}`} onClick={() => setVer('PENDENTE')}>
            Por aprovar {!!pendentes && <span className="contador">{pendentes}</span>}
          </button>
          <button role="tab" aria-selected={ver === 'TODOS'} className={`separador ${ver === 'TODOS' ? 'ativo' : ''}`} onClick={() => setVer('TODOS')}>Todos os pedidos</button>
        </div>
        {lista.erro ? <ErroEstado mensagem={lista.erro} tentarNovamente={lista.recarregar} />
          : !lista.dados ? <Carregamento />
          : itens.length === 0 ? <Vazio titulo={ver === 'PENDENTE' ? 'Nenhum pedido por aprovar' : 'Ainda não há pedidos'} texto="Os novos registos feitos com o email da escola aparecem aqui." />
          : (
            <div className="tabela-wrap">
              <table className="tabela tabela-cartoes">
                <thead><tr><th>Nome</th><th>Email</th><th>Perfil pedido</th><th>Pedido em</th><th>Estado</th><th><span className="sr-only">Ações</span></th></tr></thead>
                <tbody>
                  {itens.map((p) => (
                    <tr key={p.id}>
                      <td data-rotulo="Nome"><strong>{p.nome}</strong></td>
                      <td data-rotulo="Email">{p.email}</td>
                      <td data-rotulo="Perfil">
                        <span className="material-inline">{p.perfil === 'PROFESSOR' ? <><GraduationCap size={16} aria-hidden /> Professor(a)</> : <><Users size={16} aria-hidden /> Delegado(a) · {p.turmaNome}</>}</span>
                      </td>
                      <td data-rotulo="Pedido em">{formatarDataHora(p.criadoEm)}</td>
                      <td data-rotulo="Estado"><span className={`badge ${ESTADO[p.estado][1]}`}>{ESTADO[p.estado][0]}</span></td>
                      <td className="celula-acoes">
                        {p.estado === 'PENDENTE' && <>
                          <button className="btn btn-sm btn-sucesso" onClick={() => setAcao({ tipo: 'aprovar', p })}><Check size={15} aria-hidden /> Aprovar</button>
                          <button className="btn btn-sm btn-perigo-suave" onClick={() => setAcao({ tipo: 'recusar', p })}><X size={15} aria-hidden /> Recusar</button>
                        </>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </section>
      <Modal aberto={!!acao} titulo={acao?.tipo === 'aprovar' ? 'Aprovar conta?' : 'Recusar pedido?'} aoFechar={() => !aProcessar && setAcao(null)}
        rodape={<>
          <button className="btn btn-secundario" onClick={() => setAcao(null)} disabled={aProcessar}>Cancelar</button>
          <button className={`btn ${acao?.tipo === 'aprovar' ? 'btn-sucesso' : 'btn-perigo'}`} onClick={confirmar} disabled={aProcessar}>
            {aProcessar ? <><Spinner /> A processar…</> : acao?.tipo === 'aprovar' ? 'Aprovar conta' : 'Recusar pedido'}
          </button>
        </>}>
        {acao && <>
          <p><strong>{acao.p.nome}</strong> ({acao.p.email}) pediu acesso como <strong>{acao.p.perfil === 'PROFESSOR' ? 'professor(a)' : `delegado(a) da Turma ${acao.p.turmaNome}`}</strong>.</p>
          {acao.tipo === 'aprovar' && acao.p.perfil === 'PROFESSOR' && <p className="alerta alerta-info">Os professores podem aprovar registos e contas. Confirme que esta pessoa é docente da escola.</p>}
          {acao.tipo === 'aprovar' && delegadoAtual && <p className="alerta alerta-info">A Turma {acao.p.turmaNome} já tem delegado(a): {delegadoAtual}. Confirme com o diretor de turma antes de aprovar.</p>}
          {erro && <p className="alerta alerta-erro" role="alert">{erro}</p>}
        </>}
      </Modal>
    </div>
  );
}
