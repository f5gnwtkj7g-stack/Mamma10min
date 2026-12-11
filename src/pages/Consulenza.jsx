import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Chips } from '../components/ui.jsx';
import { createConsultation } from '../lib/api';

export default function Consulenza() {
  const [f, setF] = useState({ name: '', email: '', phone: '', time_per_day: '10 minuti', days_per_week: '3 volte', goals: ['Tornare in forma'], mode: 'WhatsApp', notes: '' });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (v) => setF({ ...f, [k]: v?.target ? v.target.value : v });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.name || !f.email) { setErr('Scrivi almeno nome ed email.'); return; }
    setBusy(true); setErr('');
    try { await createConsultation(f); setSent(true); } catch (x) { setErr('Non sono riuscita a inviare: riprova tra poco.'); }
    setBusy(false);
  };

  if (sent) return (
    <div className="app"><div className="page no-tabs" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <img src="/img/logo.png" alt="Logo MAMMA 10 MIN." style={{ width: 120, height: 120, borderRadius: '50%' }} />
      <h1 style={{ fontSize: 32 }}>Richiesta inviata!</h1>
      <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>Ti scriverò per fissare la consulenza e preparare il tuo preventivo su misura.</p>
      <strong style={{ color: 'var(--rose-dark)' }}>— Patrizia</strong>
      <Link to="/" className="btn btn-dark" style={{ marginTop: 14 }}>Torna all'inizio</Link>
    </div></div>
  );

  return (
    <div className="app">
      <form className="page no-tabs" onSubmit={submit}>
        <Link to="/" className="back">← Indietro</Link>
        <div className="row">
          <img src="/img/patrizia.jpg" alt="Patrizia" className="avatar" style={{ width: 56, height: 56 }} />
          <div><div className="eyebrow">Gratuita · senza impegno</div><h1 style={{ fontSize: 28 }}>Prenota la tua consulenza</h1></div>
        </div>
        <p style={{ margin: 0, lineHeight: 1.5 }}>Raccontami i tuoi tempi e le tue esigenze: ti preparo un preventivo personalizzato.</p>
        <div className="field"><label htmlFor="c-nome">Nome</label><input id="c-nome" className="input" value={f.name} onChange={set('name')} placeholder="Il tuo nome" autoComplete="name" /></div>
        <div className="field"><label htmlFor="c-mail">Email</label><input id="c-mail" type="email" className="input" value={f.email} onChange={set('email')} placeholder="nome@esempio.it" autoComplete="email" /></div>
        <div className="field"><label htmlFor="c-tel">Telefono / WhatsApp</label><input id="c-tel" type="tel" className="input" value={f.phone} onChange={set('phone')} placeholder="Il tuo numero" autoComplete="tel" /></div>
        <span className="label">Quanto tempo hai al giorno?</span>
        <Chips options={['10 minuti', '20 minuti', '30 minuti o più']} value={f.time_per_day} onChange={set('time_per_day')} />
        <span className="label">Quante volte a settimana?</span>
        <Chips options={['2 volte', '3 volte', '4 o più']} value={f.days_per_week} onChange={set('days_per_week')} />
        <span className="label">Cosa vorresti migliorare? <span className="muted" style={{ fontWeight: 600 }}>(anche più di una)</span></span>
        <Chips multi rose options={['Tornare in forma', 'Pancia dopo il parto', 'Postura e schiena', 'Più energia', 'Gambe e glutei']} value={f.goals} onChange={set('goals')} />
        <span className="label">Come preferisci fare la consulenza?</span>
        <Chips options={['WhatsApp', 'Telefono', 'Videochiamata', 'Dal vivo a Livigno']} value={f.mode} onChange={set('mode')} />
        <div className="field"><label htmlFor="c-note">Vuoi dirmi altro?</label><textarea id="c-note" className="input" value={f.notes} onChange={set('notes')} placeholder="Es. ho partorito 4 mesi fa, ho mal di schiena…" /></div>
        {err && <div className="card cream" role="alert">{err}</div>}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Invio…' : 'Richiedi la consulenza gratuita'}</button>
      </form>
    </div>
  );
}
