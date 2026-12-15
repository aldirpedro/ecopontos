import { useCallback, useState } from 'react';
import { Check, Eye, X } from 'lucide-react';
import type { Registo } from '../types';
import { ESTILO_MATERIAL } from '../config/materiais';
import { MaterialChip } from './MaterialIcon';
import { StatusBadge } from './StatusBadge';
import { Modal } from './Modal';
import { Spinner } from './Estados';
import { formatarData, formatarDataHora, formatarQuantidade } from '../utils/formatar';
import { validacaoService } from '../services/validacaoService';
import { mensagemErro } from '../services/erros';
import { useToast } from '../context/ToastContext';
import { rankingService } from '../services/rankingService';

type Acao = { tipo: 'aprovar' | 'rejeitar' | 'ver'; registo: Registo } | null;

export function ValidationTable({ registos, aoValidar = () => {}, podeValidar = true, mostrarProfessor = false }: { registos: Registo[]; aoValidar?: () => void; podeValidar?: boolean; mostrarProfessor?: boolean }) {
  const toast = useToast();
  const [acao, setAcao] = useState<Acao>(null);
  const [motivo, setMotivo] = useState('');
  const [aProcessar, setAProcessar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const fechar = useCallback(() => { if (!aProcessar) { setAcao(null); setMotivo(''); setErro(null); } }, [aProcessar]);

  async function confirmar() {
    if (!acao || aProcessar) return;
    if (acao.tipo === 'rejeitar' && motivo.trim().length < 5) { setErro('Indique um motivo com pelo menos 5 caracteres.'); return; }
    setAProcessar(true); setErro(null);
    try {
      if (acao.tipo === 'aprovar') {
        const r = await validacaoService.aprovar(acao.registo.id);
        toast('sucesso', `Registo ${r.id} aprovado${r.pontos ? ` (+${r.pontos} pts para a Turma ${r.turmaNome})` : ''}.`);
        const rk = await rankingService.obter().catch(() => null);
        const v = rk?.vencedores?.[0];
        if (v && v.data === r.validadoEm) toast('sucesso', `🏆 A Turma ${v.turmaNome} ganhou a Ronda ${v.ronda}! Todas as turmas voltam a 0.`);
      } else {
        const r = await validacaoService.rejeitar(acao.registo.id, motivo.trim());
        toast('info', `Registo ${r.id} rejeitado.`);
      }
      setAcao(null); setMotivo('');
      aoValidar();
    } catch (e) {
      setErro(mensagemErro(e));
    } finally {
      setAProcessar(false);
    }
  }

  const r = acao?.registo;
  return (
    <>
      <div className="tabela-wrap">
        <table className="tabela tabela-cartoes">
          <caption className="sr-only">Registos de reciclagem</caption>
          <thead>
            <tr>
              <th scope="col">Registo</th><th scope="col">Turma</th><th scope="col">Material</th><th scope="col">Quantidade</th>
              <th scope="col">Data</th><th scope="col">Delegado</th>{mostrarProfessor && <th scope="col">Validado por</th>}<th scope="col">Estado</th><th scope="col"><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {registos.map((x) => (
              <tr key={x.id}>
                <td data-rotulo="Registo"><code className="id-registo">{x.id}</code></td>
                <td data-rotulo="Turma"><strong>{x.turmaNome}</strong></td>
                <td data-rotulo="Material"><MaterialChip material={x.material} /></td>
                <td data-rotulo="Quantidade">{formatarQuantidade(x.quantidade, x.unidade)}</td>
                <td data-rotulo="Data">{formatarData(x.data)}</td>
                <td data-rotulo="Delegado">{x.delegadoNome}</td>
                {mostrarProfessor && <td data-rotulo="Validado por">{x.professorNome ?? <span className="texto-suave">—</span>}</td>}
                <td data-rotulo="Estado"><StatusBadge estado={x.estado} /></td>
                {(
                  <td className="celula-acoes">
                    <button className="icon-btn" onClick={() => setAcao({ tipo: 'ver', registo: x })} aria-label={`Ver detalhes do registo ${x.id}`} title="Detalhes"><Eye size={17} /></button>
                    {podeValidar && x.estado === 'PENDENTE' && <>
                      <button className="btn btn-sm btn-sucesso" onClick={() => setAcao({ tipo: 'aprovar', registo: x })} aria-label={`Aprovar registo ${x.id}`}><Check size={15} aria-hidden /> Aprovar</button>
                      <button className="btn btn-sm btn-perigo-suave" onClick={() => setAcao({ tipo: 'rejeitar', registo: x })} aria-label={`Rejeitar registo ${x.id}`}><X size={15} aria-hidden /> Rejeitar</button>
                    </>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal aberto={!!acao} aoFechar={fechar}
        titulo={acao?.tipo === 'aprovar' ? 'Aprovar registo?' : acao?.tipo === 'rejeitar' ? 'Rejeitar registo' : `Registo ${r?.id ?? ''}`}
        rodape={acao?.tipo === 'ver'
          ? (podeValidar && r?.estado === 'PENDENTE'
            ? <>
                <button className="btn btn-perigo-suave" onClick={() => setAcao({ tipo: 'rejeitar', registo: r })}><X size={15} aria-hidden /> Rejeitar</button>
                <button className="btn btn-sucesso" onClick={() => setAcao({ tipo: 'aprovar', registo: r })}><Check size={15} aria-hidden /> Aprovar</button>
              </>
            : <button className="btn btn-secundario" onClick={fechar}>Fechar</button>)
          : <>
              <button className="btn btn-secundario" onClick={fechar} disabled={aProcessar}>Cancelar</button>
              <button className={`btn ${acao?.tipo === 'aprovar' ? 'btn-sucesso' : 'btn-perigo'}`} onClick={confirmar} disabled={aProcessar} aria-busy={aProcessar}>
                {aProcessar ? <><Spinner /> A processar…</> : acao?.tipo === 'aprovar' ? 'Confirmar aprovação' : 'Confirmar rejeição'}
              </button>
            </>}>
        {r && (
          <>
            <dl className="lista-detalhes">
              <div><dt>Turma</dt><dd>{r.turmaNome}</dd></div>
              <div><dt>Delegado</dt><dd>{r.delegadoNome}</dd></div>
              <div><dt>Material</dt><dd><MaterialChip material={r.material} /></dd></div>
              <div><dt>Quantidade</dt><dd>{formatarQuantidade(r.quantidade, r.unidade)}</dd></div>
              <div><dt>Data da recolha</dt><dd>{formatarData(r.data)}</dd></div>
              <div><dt>Submetido</dt><dd>{formatarDataHora(r.criadoEm)}</dd></div>
              <div><dt>Estado</dt><dd><StatusBadge estado={r.estado} /></dd></div>
              {r.observacoes && <div><dt>Observações</dt><dd>{r.observacoes}</dd></div>}
              {r.professorNome && <div><dt>Validado por</dt><dd>{r.professorNome}{r.validadoEm && ` · ${formatarDataHora(r.validadoEm)}`}</dd></div>}
              {r.pontos !== undefined && <div><dt>Pontos</dt><dd><strong>+{r.pontos} pts</strong></dd></div>}
              {r.motivoRejeicao && <div><dt>Motivo da rejeição</dt><dd>{r.motivoRejeicao}</dd></div>}
            </dl>
            {acao?.tipo === 'aprovar' && <p className="alerta alerta-info">Ao aprovar, a recolha de {ESTILO_MATERIAL[r.material].curto.toLowerCase()} passa a contar para a pontuação da Turma {r.turmaNome}. Esta decisão não pode ser desfeita na interface.</p>}
            {acao?.tipo === 'rejeitar' && (
              <div className="campo">
                <label htmlFor="motivo">Motivo da rejeição <span className="obrigatorio" aria-hidden>*</span></label>
                <textarea id="motivo" rows={3} maxLength={300} value={motivo} onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ex.: a quantidade não corresponde à pesagem no ecoponto." aria-invalid={!!erro} />
                <p className="ajuda">O delegado poderá consultar este motivo.</p>
              </div>
            )}
            {erro && <p className="alerta alerta-erro" role="alert">{erro}</p>}
          </>
        )}
      </Modal>
    </>
  );
}
