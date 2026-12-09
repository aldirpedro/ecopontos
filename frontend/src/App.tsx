import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout } from './layouts/PublicLayout';
import { AppLayout } from './layouts/AppLayout';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { DelegadoDashboard } from './pages/DelegadoDashboard';
import { NovoRegisto } from './pages/NovoRegisto';
import { Validacao } from './pages/Validacao';
import { Ranking } from './pages/Ranking';
import { Historico } from './pages/Historico';
import { Registo } from './pages/Registo';
import { Utilizadores } from './pages/Utilizadores';
import { NaoEncontrado, SemPermissao } from './pages/NaoEncontrado';
import { Carregamento } from './components/Estados';
import type { Perfil } from './types';

/** Proteção de rotas na interface. As permissões reais são SEMPRE verificadas pelo backend. */
function Protegida({ perfis, children }: { perfis?: Perfil[]; children: ReactNode }) {
  const { utilizador, aVerificar } = useAuth();
  const local = useLocation();
  if (aVerificar && !utilizador) return <div className="pagina"><Carregamento /></div>;
  if (!utilizador) return <Navigate to="/login" replace state={{ de: local.pathname }} />;
  if (perfis && !perfis.includes(utilizador.perfil)) return <SemPermissao />;
  return <>{children}</>;
}

function RankingEntrada() {
  const { utilizador } = useAuth();
  return utilizador
    ? <AppLayout><Ranking /></AppLayout>
    : <PublicLayout><Ranking publico /></PublicLayout>;
}

export default function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
            </Route>
            <Route path="/ranking" element={<RankingEntrada />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registo" element={<Registo />} />
            <Route element={<Protegida><AppLayout /></Protegida>}>
              <Route path="/painel" element={<Dashboard />} />
              <Route path="/minha-turma" element={<Protegida perfis={['DELEGADO']}><DelegadoDashboard /></Protegida>} />
              <Route path="/registar" element={<Protegida perfis={['DELEGADO']}><NovoRegisto /></Protegida>} />
              <Route path="/validacao" element={<Protegida perfis={['PROFESSOR']}><Validacao /></Protegida>} />
              <Route path="/historico" element={<Historico />} />
              <Route path="/utilizadores" element={<Protegida perfis={['PROFESSOR']}><Utilizadores /></Protegida>} />
            </Route>
            <Route path="*" element={<PublicLayout><NaoEncontrado /></PublicLayout>} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  );
}
