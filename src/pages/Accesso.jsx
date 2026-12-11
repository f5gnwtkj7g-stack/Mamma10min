import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithPassword, signInWithProvider } from '../lib/api';
import { useAuth } from '../lib/auth';
import { WHATSAPP } from '../lib/supabase';

// Accesso: email + password (la password provvisoria te la manda Patrizia) oppure Google
export default function Accesso() {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const { refresh } = useAuth();
  const nav = useNavigate();

  const enter = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await signInWithPassword(email, pw); await refresh(); nav('/'); }
    catch (x) { setErr(x.message || 'Email o password non corrette'); }
    finally { setBusy(false); }
  };
  const google = async () => {
    setErr('');
    try { const r = await signInWithProvider('google'); if (r?.demoLoggedIn) { await refresh(); nav('/'); } }
    catch { setErr('Non sono riuscita ad aprire Google. Riprova.'); }
  };
  const forgot = WHATSAPP
    ? 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Ciao Patrizia, ho dimenticato la password di MAMMA 10 MIN. La mia email è ' + (email || '…'))
    : null;

  return (
    <div className="app">
      <div className="page no-tabs">
        <Link to="/" className="back">← Indietro</Link>
        <img src="/img/logo.png" alt="Logo MAMMA 10 MIN." style={{ width: 72, height: 72, borderRadius: '50%' }} />
        <h1>Bentornata!</h1>
        <p style={{ margin: 0, lineHeight: 1.5 }} className="muted">Entra con l’email e la password che ti ha mandato Patrizia.</p>

        <form className="stack" onSubmit={enter}>
          <div className="field"><label htmlFor="a-mail">La tua email</label><input id="a-mail" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@esempio.it" autoComplete="email" required /></div>
          <div className="field">
            <label htmlFor="a-pw">Password</label>
            <div className="row" style={{ gap: 8 }}>
              <input id="a-pw" type={show ? 'text' : 'password'} className="input" style={{ flex: 1 }} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required />
              <button type="button" className="btn btn-light btn-small" style={{ flex: 'none', width: 'auto' }} onClick={() => setShow(!show)} aria-pressed={show}>{show ? 'Nascondi' : 'Mostra'}</button>
            </div>
          </div>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Entro…' : 'Entra'}</button>
        </form>
        {err && <div className="card cream" role="alert">{err}</div>}

        <div className="row small muted" style={{ fontWeight: 700 }} aria-hidden="true"><span style={{ flex: 1, height: 1, background: 'var(--line-2)' }} />oppure<span style={{ flex: 1, height: 1, background: 'var(--line-2)' }} /></div>
        <button className="btn btn-light" style={{ fontSize: 16 }} onClick={google}>Continua con Google</button>
        <p className="small muted" style={{ margin: 0, lineHeight: 1.5, textAlign: 'center' }}>Con Google usa lo stesso indirizzo email che hai dato a Patrizia.</p>

        <p className="small" style={{ textAlign: 'center', margin: 0 }}>
          Password dimenticata? {forgot ? <a href={forgot} target="_blank" rel="noreferrer" style={{ fontWeight: 800 }}>Scrivi a Patrizia su WhatsApp</a> : <strong>Scrivi a Patrizia: te ne manda una nuova.</strong>}
        </p>
        <p className="small muted" style={{ textAlign: 'center' }}>Non sei ancora iscritta? <Link to="/consulenza" style={{ fontWeight: 800 }}>Prenota una consulenza</Link></p>
      </div>
    </div>
  );
}
