import { useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, CheckCircle2, Info, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Material, MaterialId, Registo } from '../types';
import { ESTILO_MATERIAL, NOME_UNIDADE } from '../config/materiais';
import { MaterialIcon } from './MaterialIcon';
import { Modal } from './Modal';
import { Spinner } from './Estados';
import { StatusBadge } from './StatusBadge';
import { paraNumero, validarQuantidade } from '../utils/validacao';
import { formatarData, formatarQuantidade, hojeISO } from '../utils/formatar';
import { registoService } from '../services/registoService';
import { mensagemErro } from '../services/erros';
import { useToast } from '../context/ToastContext';

export function RegistrationForm({ materiais, turmaNome, delegadoNome }: { materiais: Material[]; turmaNome: string; delegadoNome: string }) {
  const toast = useToast();
  const [material, setMaterial] = useState<MaterialId | ''>('');
  const [quantidade, setQuantidade] = useState('');
  const [data, setData] = useState(hojeISO());
  const [observacoes, setObservacoes] = useState('');
  const [tocado, setTocado] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [aEnviar, setAEnviar] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [criado, setCriado] = useState<Registo | null>(null);

  const mat = materiais.find((m) => m.id === material);
  const erroQtd = validarQuantidade(quantidade, mat);
  const erroData = !data ? 'Indique a data da recolha.' : data > hojeISO() ? 'A data não pode ser futura.' : null;
  const erroMaterial = material ? null : 'Selecione o material recolhido.';
  const valido = !erroQtd && !erroData && !erroMaterial;
  const obsMax = 300;

  const resumo = useMemo(() => mat && !erroQtd ? formatarQuantidade(paraNumero(quantidade), mat.unidade) : '', [mat, quantidade, erroQtd]);

  function submeter(e: FormEvent) {
    e.preventDefault();
    setTocado(true);
    if (!valido) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setErroEnvio(null);
    setConfirmar(true);
  }

  async function enviar() {
    if (aEnviar || !mat) return; // previne submissões duplicadas
    setAEnviar(true);
    setErroEnvio(null);
    try {
      const r = await registoService.criar({ material: mat.id, quantidade: paraNumero(quantidade), unidade: mat.unidade, data, observacoes: observacoes.trim() || undefined });
      setCriado(r);
      setConfirmar(false);
      toast('sucesso', `Registo ${r.id} submetido. Aguarda validação da professora.`);
    } catch (err) {
      setErroEnvio(mensagemErro(err));
    } finally {
      setAEnviar(false);
    }
  }

  function novo() {
    setCriado(null); setMaterial(''); setQuantidade(''); setObservacoes(''); setData(hojeISO()); setTocado(false);
  }

  if (criado) {
    return (
      <div className="card sucesso-registo" role="status">
        <div className="sucesso-icone"><CheckCircle2 size={40} aria-hidden /></div>
        <h2>Registo submetido com sucesso!</h2>
        <p>O registo <strong>{criado.id}</strong> de {formatarQuantidade(criado.quantidade, criado.unidade)} de {ESTILO_MATERIAL[criado.material].curto.toLowerCase()} foi enviado e está a aguardar validação.</p>
        <StatusBadge estado={criado.estado} />
        <p className="texto-suave">Os pontos só são atribuídos depois de a professora aprovar o registo.</p>
        <div className="acoes-centro">
          <button className="btn btn-primario" onClick={novo}>Registar outro material</button>
          <Link className="btn btn-secundario" to="/historico">Ver histórico</Link>
        </div>
      </div>
    );
  }

  return (
    <form className="card formulario" onSubmit={submeter} noValidate>
      <div className="form-contexto">
        <Info size={16} aria-hidden />
        <span>A registar em nome da <strong>Turma {turmaNome}</strong> por <strong>{delegadoNome}</strong>. A turma é definida pela sua sessão.</span>
      </div>

      <fieldset className="campo">
        <legend>Material recolhido <span className="obrigatorio" aria-hidden>*</span></legend>
        <div className="seletor-material" role="radiogroup" aria-invalid={tocado && !!erroMaterial} aria-describedby={tocado && erroMaterial ? 'erro-material' : undefined}>
          {materiais.map((m) => {
            const e = ESTILO_MATERIAL[m.id];
            return (
              <label key={m.id} className={`opcao-material ${material === m.id ? 'selecionado' : ''}`} style={{ ['--cor-material' as string]: e.cor, ['--fundo-material' as string]: e.corFundo }}>
                <input type="radio" name="material" value={m.id} checked={material === m.id}
                  onChange={() => { setMaterial(m.id); if (quantidade && !m.decimal) setQuantidade(String(Math.round(paraNumero(quantidade)) || '')); }} />
                <span className="opcao-icone"><MaterialIcon material={m.id} size={22} /></span>
                <span className="opcao-nome">{e.curto}</span>
                <span className="opcao-unidade">{m.unidade === 'kg' ? 'em kg' : 'em unidades'}</span>
              </label>
            );
          })}
        </div>
        {tocado && erroMaterial && <p className="erro-campo" id="erro-material">{erroMaterial}</p>}
      </fieldset>

      <div className="grelha-2">
        <div className="campo">
          <label htmlFor="quantidade">Quantidade <span className="obrigatorio" aria-hidden>*</span></label>
          <div className="input-sufixo">
            <input id="quantidade" inputMode={mat?.decimal === false ? 'numeric' : 'decimal'} autoComplete="off"
              placeholder={mat ? (mat.decimal ? 'Ex.: 3,5' : 'Ex.: 12') : 'Escolha primeiro o material'}
              value={quantidade} disabled={!mat}
              onChange={(e) => setQuantidade(e.target.value)} onBlur={() => setTocado(true)}
              aria-invalid={tocado && !!mat && !!erroQtd} aria-describedby="ajuda-qtd erro-qtd" />
            <span className="sufixo" aria-hidden>{mat ? mat.unidade : '—'}</span>
          </div>
          <p className="ajuda" id="ajuda-qtd">{mat ? `Unidade: ${NOME_UNIDADE[mat.unidade]}${mat.decimal ? ' · aceita decimais' : ' · apenas números inteiros'}` : 'A unidade é definida automaticamente pelo material.'}</p>
          {tocado && mat && erroQtd && <p className="erro-campo" id="erro-qtd">{erroQtd}</p>}
        </div>
        <div className="campo">
          <label htmlFor="data">Data da recolha <span className="obrigatorio" aria-hidden>*</span></label>
          <div className="input-icone">
            <CalendarDays size={16} aria-hidden />
            <input id="data" type="date" value={data} max={hojeISO()} onChange={(e) => setData(e.target.value)} aria-invalid={tocado && !!erroData} aria-describedby="erro-data" />
          </div>
          {tocado && erroData && <p className="erro-campo" id="erro-data">{erroData}</p>}
        </div>
      </div>

      <div className="campo">
        <label htmlFor="obs">Observações <span className="texto-suave">(opcional)</span></label>
        <textarea id="obs" rows={3} maxLength={obsMax} value={observacoes} onChange={(e) => setObservacoes(e.target.value)} placeholder="Ex.: recolha feita no ecoponto do bloco B." />
        <p className="ajuda contador-caracteres">{observacoes.length}/{obsMax}</p>
      </div>

      <div className="form-acoes">
        <p className="texto-suave">O registo ficará <strong>pendente</strong> até ser validado pela professora.</p>
        <button type="submit" className="btn btn-primario btn-grande"><Send size={17} aria-hidden /> Rever e submeter</button>
      </div>

      <Modal aberto={confirmar} titulo="Confirmar registo" aoFechar={() => !aEnviar && setConfirmar(false)}
        rodape={<>
          <button className="btn btn-secundario" onClick={() => setConfirmar(false)} disabled={aEnviar}>Corrigir</button>
          <button className="btn btn-primario" onClick={enviar} disabled={aEnviar} aria-busy={aEnviar}>
            {aEnviar ? <><Spinner /> A enviar…</> : 'Confirmar e enviar'}
          </button>
        </>}>
        {mat && (
          <dl className="lista-detalhes">
            <div><dt>Turma</dt><dd>{turmaNome}</dd></div>
            <div><dt>Material</dt><dd><span className="material-inline"><MaterialIcon material={mat.id} size={16} style={{ color: ESTILO_MATERIAL[mat.id].cor }} /> {mat.nome}</span></dd></div>
            <div><dt>Quantidade</dt><dd>{resumo}</dd></div>
            <div><dt>Data</dt><dd>{formatarData(data)}</dd></div>
            {observacoes.trim() && <div><dt>Observações</dt><dd>{observacoes.trim()}</dd></div>}
          </dl>
        )}
        {erroEnvio && <p className="alerta alerta-erro" role="alert">{erroEnvio}</p>}
      </Modal>
    </form>
  );
}
