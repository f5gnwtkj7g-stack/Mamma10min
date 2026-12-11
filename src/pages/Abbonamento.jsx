import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/ui.jsx';
import { startCheckout, updateProfile } from '../lib/api';
import { DEMO } from '../lib/supabase';
import { useAuth } from '../lib/auth';

export default function Abbonamento() {
  const { user, refresh } = useAuth();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const pay = async () => {
    setBusy(true); setErr('');
    try {
      const r = await startCheckout();
      if (r?.demo) { await updateProfile(user.id, { status: 'attiva', start_date: user.start_date || new Date().toISOString().slice(0, 10) }); await refresh(); nav('/oggi'); }
    } catch (e) { setErr('Il tuo abbonamento non è ancora pronto: Patrizia lo attiva dopo la consulenza. Scrivile per sapere quando.'); }
    setBusy(false);
  };

  const feats = ['Il tuo programma personalizzato, settimana per settimana', 'Video e schede sempre nuovi', 'Chat diretta con Patrizia', 'Rinnovo automatico, disdici quando vuoi'];
  return (
    <div className="app">
      <div className="page no-tabs">
        <Link to="/" className="back">← Indietro</Link>
        <div className="row"><img src="/img/logo.png" alt="" className="logo" style={{ width: 52, height: 52 }} /><h1 style={{ fontSize: 28 }}>Il tuo abbonamento</h1></div>
        {user?.status === 'in_attesa' && <div className="card cream">Patrizia ha preparato il tuo piano dopo la consulenza: completa il pagamento per iniziare.</div>}
        <div className="card" style={{ border: '2px solid var(--rose)' }}>
          <div className="row between" style={{ marginBottom: 10 }}>
            <strong style={{ fontSize: 17 }}>Il tuo piano personalizzato</strong>
            <span className="small muted" style={{ fontWeight: 700, textAlign: 'right' }}>{user?.price_label || <>prezzo concordato<br />in consulenza</>}</span>
          </div>
          <div className="stack" style={{ gap: 8 }}>
            {feats.map((t) => <div key={t} className="row" style={{ gap: 10 }}><Icon name="check" size={20} stroke="#2F7A62" strokeWidth={2.5} />{t}</div>)}
          </div>
        </div>
        <div className="row small muted"><Icon name="lock" size={16} />Pagamento sicuro con Stripe · carta, Apple Pay, Google Pay e PayPal</div>
        {err && <div className="card cream" role="alert">{err}</div>}
        <button className="btn btn-primary" onClick={pay} disabled={busy} style={{ marginTop: 'auto' }}>{busy ? 'Un attimo…' : 'Abbonati e inizia'}</button>
        <p className="small muted" style={{ textAlign: 'center', margin: 0 }}>L'abbonamento si rinnova ogni mese in automatico. Puoi disdire in qualsiasi momento dal tuo profilo.{DEMO ? ' (In modalità prova non paghi nulla.)' : ''}</p>
      </div>
    </div>
  );
}
