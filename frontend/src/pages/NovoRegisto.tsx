import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDados } from '../hooks/useDados';
import { materialService } from '../services/materialService';
import { RegistrationForm } from '../components/RegistrationForm';
import { CabecalhoPagina } from '../components/Cabecalho';
import { Carregamento, ErroEstado } from '../components/Estados';
import { useTitulo } from '../hooks/useTitulo';

export function NovoRegisto() {
  useTitulo('Registar material');
  const { utilizador } = useAuth();
  const materiais = useDados(() => materialService.listar());
  return (
    <div className="pagina pagina-estreita">
      <CabecalhoPagina sobretitulo="Novo registo" titulo="Registar material reciclável" descricao="Indique o material recolhido pela turma. A professora irá validar o registo." />
      {materiais.erro ? <ErroEstado mensagem={materiais.erro} tentarNovamente={materiais.recarregar} />
        : !materiais.dados ? <Carregamento linhas={5} />
        : <RegistrationForm materiais={materiais.dados} turmaNome={utilizador!.turmaNome ?? ''} delegadoNome={utilizador!.nome} />}
      <aside className="dica-seguranca">
        <ShieldAlert size={18} aria-hidden />
        <p><strong>Pilhas:</strong> contar as unidades sem as abrir nem misturar com outros resíduos e entregá-las sempre no pilhão.</p>
      </aside>
    </div>
  );
}
