import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmail, signInWithProvider } from '../lib/api';
import { useAuth } from '../lib/auth';

export default function Accesso() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const { refresh } = useAuth();
  const nav = useNavigate();

  const go = async (fn) => {
    setErr('');
    try {
      const r = await fn();
      if (r?.linkSent) setSent(true);
      if (r?.demoLoggedIn) { await refresh(); nav('/'); }
    } catch (e) { setErr('Qualcosa non ha funzionato. Controlla l’email e riprova.'); }
  };

  if (sent) return (
    <div className="app"><div className="page no-tabs" style={{ alignItems: 'center', textAlign: 'center', paddingTop: 90 }}>
      <h1 style={{ fontSize: 28 }}>Controlla la posta</h1>
      <p style={{ margin: 0, lineHeight: 1.5 }}>Ti abbiamo mandato un link a <strong>{email}</strong>. Aprilo da questo telefono e sarai subito dentro.</p>
      <button className="back" style={{ alignSelf: 'center' }} onClick={() => setSent(false)}>Usa un'altra email</button>
    </div></div>
  );

  return (
    <div className="app">
      <div className="page no-tabs">
        <Link to="/" className="back">← Indietro</Link>
        <img src="/img/logo.png" alt="Logo MAMMA 10 MIN." style={{ width: 72, height: 72, borderRadius: '50%' }} />
        <h1>Bentornata!</h1>
        <p style={{ margin: 0, lineHeight: 1.5 }} className="muted">Entra con il tuo account, senza ricordare password.</p>
        <button className="btn" style={{ background: '#000', color: '#fff', fontSize: 16 }} onClick={() => go(() => signInWithProvider('apple'))}>Continua con Apple</button>
        <button className="btn btn-light" style={{ fontSize: 16 }} onClick={() => go(() => signInWithProvider('google'))}>Continua con Google</button>
        <div className="row small muted" style={{ fontWeight: 700 }} aria-hidden="true"><span style={{ flex: 1, height: 1, background: 'var(--line-2)' }} />oppure con la tua email<span style={{ flex: 1, height: 1, background: 'var(--line-2)' }} /></div>
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (email) go(() => signInWithEmail(email)); }}>
          <div className="field"><label htmlFor="a-mail">La tua email</label><input id="a-mail" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@esempio.it" autoComplete="email" required /></div>
          <button className="btn btn-primary">Inviami il link di accesso</button>
        </form>
        {err && <div className="card cream" role="alert">{err}</div>}
        <p className="small muted" style={{ textAlign: 'center' }}>Non sei ancora iscritta? <Link to="/consulenza" style={{ fontWeight: 800 }}>Prenota una consulenza</Link></p>
      </div>
    </div>
  );
}
