import React, { useEffect, useRef, useState } from 'react';
import { Icon, TabBar } from '../components/ui.jsx';
import { useAuth } from '../lib/auth';
import { listMessages, sendMessage, subscribeMessages } from '../lib/api';
import { DEMO } from '../lib/supabase';

export default function Chat() {
  const { user } = useAuth();
  const [msgs, setMsgs] = useState([]);
  const [draft, setDraft] = useState('');
  const end = useRef(null);
  const load = () => listMessages(user.id).then(setMsgs);
  useEffect(() => { load(); return subscribeMessages(user.id, load); }, [user.id]); // eslint-disable-line
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = async (e) => {
    e.preventDefault();
    const t = draft.trim(); if (!t) return;
    setDraft('');
    await sendMessage(user.id, t, false);
    await load();
    if (DEMO) setTimeout(async () => { await sendMessage(user.id, 'Ricevuto! Ti rispondo appena metto a letto i bimbi.', true); load(); }, 1500);
  };

  return (
    <div className="app">
      <header className="row" style={{ position: 'sticky', top: 0, zIndex: 5, background: 'rgba(255,255,255,0.95)', borderBottom: '1px solid var(--line)', padding: '16px 20px 12px' }}>
        <img src="/img/patrizia.jpg" alt="Patrizia" className="avatar" />
        <div><h1 style={{ fontSize: 22 }}>Patrizia</h1><div className="small muted">La tua coach · di solito risponde in giornata</div></div>
      </header>
      <div className="page" style={{ paddingTop: 16, paddingBottom: 180, gap: 10 }}>
        {msgs.length === 0 && <p className="muted small" style={{ textAlign: 'center' }}>Scrivi il tuo primo messaggio a Patrizia.</p>}
        {msgs.map((m) => <div key={m.id} className={'bubble ' + (m.from_admin ? 'them' : 'me')}>{m.text}</div>)}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="row" style={{ position: 'fixed', left: 0, right: 0, bottom: 78, background: '#fff', borderTop: '1px solid var(--line)', padding: '10px 12px', justifyContent: 'center' }}>
        <div className="row" style={{ maxWidth: 456, width: '100%', gap: 8 }}>
          <label htmlFor="msg" className="sr-only">Scrivi un messaggio</label>
          <input id="msg" className="input" style={{ borderRadius: 999, background: 'var(--bg)' }} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Scrivi a Patrizia…" />
          <button aria-label="Invia" style={{ flex: 'none', width: 44, height: 44, borderRadius: '50%', border: 0, background: 'var(--rose)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon name="send" size={20} /></button>
        </div>
      </form>
      <TabBar />
    </div>
  );
}
