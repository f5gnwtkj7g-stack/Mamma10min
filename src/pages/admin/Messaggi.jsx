import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AdminLayout, Icon } from '../../components/ui.jsx';
import { listMembers, listMessages, sendMessage, subscribeMessages } from '../../lib/api';
import LIB from '../../data/libreria.json';

export default function Messaggi() {
  const [params] = useSearchParams();
  const [members, setMembers] = useState([]);
  const [id, setId] = useState(params.get('m') || '');
  const [msgs, setMsgs] = useState([]);
  const [draft, setDraft] = useState('');
  useEffect(() => { listMembers().then((l) => { setMembers(l); if (!id && l[0]) setId(l[0].id); }); }, []); // eslint-disable-line
  const load = () => id && listMessages(id).then(setMsgs);
  useEffect(() => { load(); return id ? subscribeMessages(id, load) : undefined; }, [id]); // eslint-disable-line

  const send = async (text) => { if (!text.trim()) return; await sendMessage(id, text.trim(), true); setDraft(''); load(); };
  const m = members.find((x) => x.id === id);

  return (
    <AdminLayout title="Messaggi">
      <div className="row wrap" style={{ alignItems: 'stretch', gap: 16 }}>
        <section className="card stack" style={{ flex: '1 1 240px', maxWidth: 340, gap: 6 }}>
          <span className="label">Clienti</span>
          {members.map((x) => (
            <button key={x.id} onClick={() => setId(x.id)} className="row" style={{ textAlign: 'left', border: 0, borderRadius: 12, padding: 10, cursor: 'pointer', background: x.id === id ? 'var(--blush)' : 'transparent' }}>
              <span className="initial" style={{ width: 36, height: 36 }}>{(x.name || x.email)[0].toUpperCase()}</span>
              <span className="stack" style={{ gap: 0 }}><strong>{x.name || x.email}</strong><span className="small muted">{x.plan || ''}</span></span>
            </button>
          ))}
        </section>
        <section className="card stack" style={{ flex: '999 1 360px', minHeight: 420 }}>
          {m ? <>
            <div className="row"><span className="initial">{(m.name || m.email)[0].toUpperCase()}</span><div><strong>{m.name}</strong><div className="small muted">{m.email}</div></div></div>
            <div className="stack" style={{ flex: 1, gap: 8, padding: '8px 0', overflowY: 'auto', maxHeight: 460 }}>
              {msgs.length === 0 && <p className="muted small">Nessun messaggio ancora.</p>}
              {msgs.map((x) => <div key={x.id} className={'bubble ' + (x.from_admin ? 'me' : 'them')}>{x.text}</div>)}
            </div>
            <div className="row wrap" style={{ gap: 8 }}>
              <button className="chip" style={{ background: 'var(--blush)', border: 0 }} onClick={() => send('Ti ho preparato una nuova scheda: la trovi in Oggi!')}>+ Avvisa nuova scheda</button>
              <button className="chip" style={{ background: 'var(--blush)', border: 0 }} onClick={() => send('Prova questa variante: ' + LIB[Math.floor(Math.random() * LIB.length)].n)}>+ Suggerisci un esercizio</button>
            </div>
            <form className="row" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
              <label htmlFor="risp" className="sr-only">Rispondi</label>
              <input id="risp" className="input" style={{ borderRadius: 999 }} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Rispondi…" />
              <button aria-label="Invia" style={{ flex: 'none', width: 44, height: 44, borderRadius: '50%', border: 0, background: 'var(--rose)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon name="send" size={20} /></button>
            </form>
          </> : <p className="muted">Scegli una cliente.</p>}
        </section>
      </div>
    </AdminLayout>
  );
}
