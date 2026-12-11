import React, { useEffect, useState, useCallback } from 'react';
import { AuthCtx, useAuth } from './lib/auth';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { getUser, onAuthChange, registerDevice, signInWithEmail, signOut, resetDemo } from './lib/api';
import { DEMO, ADMIN_EMAIL } from './lib/supabase';
import { VERSIONE } from './versione';

import Benvenuta from './pages/Benvenuta.jsx';
import Consulenza from './pages/Consulenza.jsx';
import Accesso from './pages/Accesso.jsx';
import Abbonamento from './pages/Abbonamento.jsx';
import Oggi from './pages/Oggi.jsx';
import Piano from './pages/Piano.jsx';
import Allenamento from './pages/Allenamento.jsx';
import Percorsi from './pages/Percorsi.jsx';
import Gruppo from './pages/Gruppo.jsx';
import Chat from './pages/Chat.jsx';
import Profilo from './pages/Profilo.jsx';
import Iscritte from './pages/admin/Iscritte.jsx';
import Libreria from './pages/admin/Libreria.jsx';
import Settimane from './pages/admin/Settimane.jsx';
import SchedaRapida from './pages/admin/SchedaRapida.jsx';
import Messaggi from './pages/admin/Messaggi.jsx';
import Consulenze from './pages/admin/Consulenze.jsx';
import Contabilita from './pages/admin/Contabilita.jsx';
import Ricevuta from './pages/Ricevuta.jsx';


export default function App() {
  const [user, setUser] = useState(undefined); // undefined = sto caricando
  const [devices, setDevices] = useState(1);

  const refresh = useCallback(async () => {
    const u = await getUser();
    setUser(u);
    if (u) { const r = await registerDevice(u); setDevices(r.count); }
  }, []);

  useEffect(() => { refresh(); return onAuthChange(refresh); }, [refresh]);

  const ctx = { user, refresh, devices, isAdmin: !!user && (user.role === 'admin' || user.email?.toLowerCase() === ADMIN_EMAIL) };
  if (user === undefined) return <div className="app"><div className="page no-tabs muted">Caricamento…</div></div>;

  return (
    <AuthCtx.Provider value={ctx}>
      <div style={{ background: '#3B2330', color: '#F8DCE7', fontSize: 11, fontWeight: 700, textAlign: 'center', padding: '4px 8px' }}>Ultimo aggiornamento: {VERSIONE}</div>
      {DEMO && <DemoBanner />}
      <Routes>
        <Route path="/" element={user ? <Navigate to={ctx.isAdmin ? '/console' : '/oggi'} /> : <Benvenuta />} />
        <Route path="/consulenza" element={<Consulenza />} />
        <Route path="/accesso" element={<Accesso />} />
        <Route path="/abbonamento" element={<Protected><Abbonamento /></Protected>} />
        <Route path="/oggi" element={<Member><Oggi /></Member>} />
        <Route path="/piano" element={<Member><Piano /></Member>} />
        <Route path="/allenamento" element={<Member><Allenamento /></Member>} />
        <Route path="/percorsi" element={<Member><Percorsi /></Member>} />
        <Route path="/gruppo" element={<Member><Gruppo /></Member>} />
        <Route path="/chat" element={<Member><Chat /></Member>} />
        <Route path="/profilo" element={<Protected><Profilo /></Protected>} />
        <Route path="/console" element={<Admin><Iscritte /></Admin>} />
        <Route path="/console/libreria" element={<Admin><Libreria /></Admin>} />
        <Route path="/console/settimane" element={<Admin><Settimane /></Admin>} />
        <Route path="/console/scheda" element={<Admin><SchedaRapida /></Admin>} />
        <Route path="/console/messaggi" element={<Admin><Messaggi /></Admin>} />
        <Route path="/console/consulenze" element={<Admin><Consulenze /></Admin>} />
        <Route path="/console/contabilita" element={<Admin><Contabilita /></Admin>} />
        <Route path="/console/ricevuta/:id" element={<Admin><Ricevuta /></Admin>} />
        <Route path="/ricevuta/:id" element={<Protected><Ricevuta /></Protected>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AuthCtx.Provider>
  );
}

function Protected({ children }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user) return <Navigate to="/accesso" state={{ from: loc.pathname }} />;
  return children;
}

// L'area abbonate si apre solo con abbonamento attivo
function Member({ children }) {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/accesso" />;
  if (!isAdmin && user.status !== 'attiva') return <Navigate to="/abbonamento" />;
  return children;
}

function Admin({ children }) {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/accesso" />;
  if (!isAdmin) return <Navigate to="/oggi" />;
  return children;
}

function DemoBanner() {
  const { refresh } = useAuth();
  const asAdmin = async () => { await signInWithEmail(ADMIN_EMAIL); await refresh(); window.location.hash = '#/console'; };
  const asMember = async () => { await signInWithEmail('giulia@esempio.it'); await refresh(); window.location.hash = '#/oggi'; };
  const out = async () => { await signOut(); await refresh(); window.location.hash = '#/'; };
  const reset = async () => { resetDemo(); await refresh(); window.location.hash = '#/'; };
  return (
    <div className="demo-banner">
      Modalità prova (dati finti) · <button onClick={asMember}>entra come cliente</button> · <button onClick={asAdmin}>entra come Patrizia</button> · <button onClick={out}>esci</button> · <button onClick={reset}>azzera</button>
    </div>
  );
}
