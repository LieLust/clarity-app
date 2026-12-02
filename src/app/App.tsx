import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { AppLayout } from '../layouts/AppLayout';
import { AccueilPage } from '../pages/AccueilPage';
import { CoffrePage } from '../pages/CoffrePage';
import { ReglagesPage } from '../pages/ReglagesPage';
import { LoginPage } from '../pages/LoginPage';

export function App() {
  const session = useSession();

  if (session.status === 'loading') {
    return <p className="p-6 text-sm text-slate-500">Chargement…</p>;
  }
  if (session.status !== 'authenticated') {
    return <LoginPage error={session.status === 'error'} />;
  }

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout login={session.login} />}>
          <Route path="/" element={<Navigate to="/accueil" replace />} />
          <Route path="/accueil" element={<AccueilPage />} />
          <Route path="/coffre" element={<CoffrePage />} />
          <Route path="/reglages" element={<ReglagesPage />} />
          <Route path="*" element={<Navigate to="/accueil" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
