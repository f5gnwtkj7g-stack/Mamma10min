import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Chips, TabBar, useToast } from '../components/ui.jsx';
import { useAuth } from '../lib/auth';
import { openBillingPortal, signOut, updateProfile } from '../lib/api';
import { DEMO, WHATSAPP } from '../lib/supabase';
import { ABITUDINI } from '../data/contenuti';

export default function Profilo() {
  const { user, refresh, devices, isAdmin } = useAuth();
  const nav = useNavigate();
  const [toast, show] = useToast();
  const [shared, setShared] = useState(false);
  const habit = user.habit || ABITUDINI[0];
  const active = user.status === 'attiva';

  const setHabit = async (h) => { await updateProfile(user.id, { habit: h }); await refresh(); show('Promemoria aggiornato'); };
  const share = async () => {
    const text = `Mi alleno 10 minuti al giorno con MAMMA 10 MIN.! Usa il mio codice ${user.referral_code} e abbiamo un mese scontato tutte e due: ${window.location.origin}`;
    try { if (navigator.share) await navigator.share({ title: 'MAMMA 10 MIN.', text }); else { await navigator.clipboard.writeText(text); show('Invito copiato: incollalo dove vuoi'); } setShared(true); } catch { /* annullato */ }
  };
  const billing = async () => {
    if (DEMO) { await updateProfile(user.id, { status: active ? 'disdetta' : 'attiva' }); await refresh(); show(active ? 'Abbonamento disdetto (prova)' : 'Abbonamento riattivato (prova)'); return; }
    await openBillingPortal();
  };
  const out = async () => { await signOut(); await refresh(); nav('/'); };

  return (
    <div className="app">
      <div className="page">
        <h1>Profilo</h1>
        <div className="row">
          <span className="initial" style={{ width: 60, height: 60, fontSize: 22 }}>{(user.name || user.email)[0].toUpperCase()}</span>
          <div><div style={{ fontSize: 18, fontWeight: 800 }}>{user.name}</div><div className="small muted">{user.email}</div></div>
        </div>
        {isAdmin && <Link to="/console" className="btn btn-dark">Apri la Console amministratore</Link>}

        <section className="card dark stack" style={{ gap: 8 }}>
          <div className="row between"><span className="eyebrow" style={{ color: '#F8DCE7' }}>Il tuo abbonamento</span><span className="badge pink">{active ? 'Attivo' : user.status === 'disdetta' ? 'Disdetto' : 'In attesa'}</span></div>
          <div className="serif" style={{ fontSize: 26 }}>{user.plan ? 'Piano ' + user.plan.toLowerCase() : 'Piano personalizzato'}</div>
          <div className="small muted">{active ? 'Si rinnova in automatico ogni mese.' : user.status === 'disdetta' ? 'Puoi allenarti fino alla fine del mese già pagato.' : 'Completa il pagamento per iniziare.'}</div>
        </section>

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <button onClick={billing} className="row between" style={{ width: '100%', background: 'none', border: 0, borderBottom: '1px solid var(--line)', padding: 16, fontSize: 16, fontWeight: 600, cursor: 'pointer' }}>Pagamento e fatture <span className="muted">Gestisci</span></button>
          <div className="row between" style={{ padding: 16, borderBottom: '1px solid var(--line)', fontWeight: 600 }}>Dispositivi collegati <span className="muted">{Math.min(devices, 2)} di 2</span></div>
          <Link to="/chat" className="row between" style={{ padding: 16, textDecoration: 'none', fontWeight: 600, borderBottom: WHATSAPP ? '1px solid var(--line)' : 0 }}><span className="row" style={{ gap: 10 }}><img src="/img/patrizia.jpg" alt="" style={{ width: 32, height: 32, borderRadius: '50%' }} />Scrivi a Patrizia</span><span className="muted">Chat</span></Link>
          {WHATSAPP && <a href={'https://wa.me/' + WHATSAPP} target="_blank" rel="noreferrer" className="row between" style={{ padding: 16, textDecoration: 'none', fontWeight: 600 }}>WhatsApp <span className="muted">Apri</span></a>}
        </div>
        {devices > 2 && <div className="card cream small">Questo account è collegato a più di 2 dispositivi. Patrizia riceverà un avviso.</div>}

        <section className="card stack">
          <strong style={{ fontSize: 16 }}>Promemoria: ricordamelo dopo…</strong>
          <span className="small muted" style={{ lineHeight: 1.45 }}>Non un orario fisso: scegli un gesto che fai ogni giorno.</span>
          <Chips rose options={ABITUDINI} value={habit} onChange={setHabit} />
          <div className="small" style={{ fontWeight: 700, background: 'var(--bg)', borderRadius: 12, padding: '10px 12px' }}>«{habit} → i tuoi 10 minuti!»</div>
        </section>

        <section className="card dark stack" style={{ gap: 8 }}>
          <span className="eyebrow" style={{ color: 'var(--pink)' }}>Porta un'amica</span>
          <span className="serif" style={{ fontSize: 22, lineHeight: 1.2 }}>Un mese scontato per te e per lei</span>
          <span className="small muted">Quando la tua amica si abbona con il tuo codice, ricevete entrambe lo sconto.</span>
          <div className="row">
            <span style={{ flex: 1, fontSize: 18, fontWeight: 800, letterSpacing: '0.08em', background: 'var(--plum-2)', borderRadius: 12, padding: '11px 12px', textAlign: 'center' }}>{user.referral_code || '—'}</span>
            <button className="btn btn-pink btn-small" style={{ borderRadius: 12 }} onClick={share}>{shared ? '✓ Inviato' : 'Condividi'}</button>
          </div>
        </section>

        <button className="btn btn-light" onClick={out}>Esci</button>
      </div>
      <TabBar />
      {toast}
    </div>
  );
}
