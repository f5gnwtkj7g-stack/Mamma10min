import React, { useState } from 'react';
import { TabBar } from '../components/ui.jsx';
import { getKudos, toggleKudo } from '../lib/api';
import { DIRETTA, POST_GRUPPO } from '../data/contenuti';

// Nota: in questa versione sfida, classifica e post sono esempi.
// Il README spiega come collegarli al database per renderli veri.
export default function Gruppo() {
  const [joined, setJoined] = useState(() => localStorage.getItem('m10_sfida') === '1');
  const [remind, setRemind] = useState(() => localStorage.getItem('m10_diretta') === '1');
  const [kudos, setKudos] = useState(getKudos());
  const join = () => { localStorage.setItem('m10_sfida', '1'); setJoined(true); };
  const rem = () => { const v = !remind; localStorage.setItem('m10_diretta', v ? '1' : '0'); setRemind(v); };
  const board = [['Elena', 5], ['Tu', 5], ['Sara', 4], ['Marta', 3], ['Anna', 1]];
  return (
    <div className="app">
      <div className="page">
        <h1>Gruppo mamme</h1>
        <section className="card dark stack">
          <span className="eyebrow" style={{ color: 'var(--pink)' }}>Sfida del mese</span>
          <span className="serif" style={{ fontSize: 26, lineHeight: 1.1 }}>21 giorni con Patrizia</span>
          <span className="small muted">{joined ? 48 : 47} mamme partecipano · 10 minuti al giorno, quando puoi</span>
          {joined ? <>
            <div className="row wrap" style={{ gap: 5 }}>{Array.from({ length: 21 }, (_, i) => <span key={i} style={{ width: 13, height: 13, borderRadius: 4, background: i < 11 ? 'var(--pink)' : i === 11 ? '#fff' : 'var(--plum-2)' }} />)}</div>
            <strong className="small">Sei al giorno 12 di 21</strong>
          </> : <button className="btn btn-pink btn-small" style={{ alignSelf: 'flex-start' }} onClick={join}>Partecipa alla sfida</button>}
        </section>

        <section className="card row">
          <img src="/img/patrizia.jpg" alt="Patrizia" className="avatar" style={{ width: 52, height: 52 }} />
          <div className="stack" style={{ flex: 1, gap: 2 }}><span className="eyebrow">Diretta settimanale</span><strong>{DIRETTA.giorno} · {DIRETTA.ora}</strong><span className="small muted">{DIRETTA.descrizione}</span></div>
          <button className={'btn btn-small ' + (remind ? 'btn-light' : 'btn-primary')} onClick={rem}>{remind ? '✓ Ricordato' : 'Ricordamelo'}</button>
        </section>

        <section className="card stack" style={{ gap: 8 }}>
          <div className="row between"><h2 style={{ fontSize: 20 }}>Chi c'è questa settimana</h2><span className="small muted">giorni allenati</span></div>
          {board.map(([name, d]) => <div key={name} className="row" style={{ padding: '6px 8px', borderRadius: 12, background: name === 'Tu' ? 'var(--blush)' : undefined }}><span className="initial" style={{ width: 34, height: 34 }}>{name[0]}</span><strong style={{ flex: 1 }}>{name}</strong><strong>{d}</strong></div>)}
          <span className="small muted">Nessuna gara: conta esserci, anche solo 1 giorno.</span>
        </section>

        <h2 style={{ fontSize: 20 }}>Dalle mamme</h2>
        {POST_GRUPPO.map((p) => (
          <article key={p.id} className="card stack">
            <div className="row"><span className="initial" style={{ width: 36, height: 36 }}>{p.name[0]}</span><div style={{ flex: 1 }}><strong>{p.name}</strong><div className="small muted">{p.when}</div></div></div>
            <p style={{ margin: 0, lineHeight: 1.45 }}>{p.text}</p>
            <button className={'chip ' + (kudos[p.id] ? 'on-rose' : '')} style={{ alignSelf: 'flex-start', color: kudos[p.id] ? '#fff' : 'var(--rose)' }} onClick={() => setKudos({ ...toggleKudo(p.id) })} aria-pressed={!!kudos[p.id]}>{kudos[p.id] ? '♥' : '♡'} Brava! · {p.n + (kudos[p.id] ? 1 : 0)}</button>
          </article>
        ))}
      </div>
      <TabBar />
    </div>
  );
}
