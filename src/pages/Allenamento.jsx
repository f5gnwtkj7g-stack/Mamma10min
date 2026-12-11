import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon, Watermark } from '../components/ui.jsx';
import { useAuth } from '../lib/auth';
import { logWorkout } from '../lib/api';
import { ALLENAMENTO_GUIDATO as W } from '../data/contenuti';

const fmt = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

export default function Allenamento() {
  const { user } = useAuth();
  const [mode, setMode] = useState('idle'); // idle | live | done
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(W.ex[0].sec);
  const [paused, setPaused] = useState(false);
  const [baby, setBaby] = useState(false);
  const [done, setDone] = useState({});
  const st = useRef({});
  st.current = { mode, idx, left, paused, done };

  const ex = W.ex.map((e) => (baby ? { ...e, name: e.bn, tip: e.bt } : e));

  const next = () => {
    const s = st.current;
    const d = { ...s.done, [s.idx]: true };
    if (s.idx + 1 >= W.ex.length) { setDone(d); setMode('done'); logWorkout(user.id); }
    else { setDone(d); setIdx(s.idx + 1); setLeft(W.ex[s.idx + 1].sec); }
  };

  useEffect(() => {
    const t = setInterval(() => {
      const s = st.current;
      if (s.mode !== 'live' || s.paused) return;
      if (s.left > 1) setLeft(s.left - 1); else next();
    }, 1000);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => { setMode('live'); setIdx(0); setLeft(W.ex[0].sec); setPaused(false); setDone({}); };
  const cur = ex[idx];
  const n = Object.values(done).filter(Boolean).length;

  return (
    <div className="app" style={{ minHeight: '100vh' }}>
      <div className="page no-tabs" style={{ paddingBottom: 120 }}>
        <Link to="/piano" className="back">← Il mio piano</Link>
        <div className="video-box protected">
          <img src="/img/allenamento.jpg" alt="Video: squat sul tappetino" style={{ opacity: 0.85, objectPosition: '60% 35%' }} />
          <Watermark />
          {mode === 'idle' && <button onClick={start} aria-label="Avvia l'allenamento" style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 72, height: 72, borderRadius: '50%', border: 0, background: '#fff', color: 'var(--rose)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon name="play" size={30} /></button>}
          {mode === 'live' && <>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(59,35,48,0.1) 20%, rgba(59,35,48,0.9) 100%)' }} />
            <span className="badge pink" style={{ position: 'absolute', top: 12, left: 12 }}>Esercizio {idx + 1} di {ex.length}</span>
            <div className="row between" style={{ position: 'absolute', left: 16, right: 16, bottom: 14, color: '#fff', alignItems: 'flex-end' }}>
              <div className="stack" style={{ gap: 0 }}><strong style={{ fontSize: 20 }}>{cur.name}</strong><span className="small" style={{ color: '#F3E7EC' }}>{cur.tip}</span></div>
              <span style={{ fontSize: 40, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{fmt(left)}</span>
            </div>
            <div style={{ position: 'absolute', left: 0, bottom: 0, height: 5, background: 'var(--pink)', width: Math.round((1 - left / W.ex[idx].sec) * 100) + '%' }} />
          </>}
          {mode === 'done' && <div style={{ position: 'absolute', inset: 0, background: 'rgba(59,35,48,0.9)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, textAlign: 'center' }}><span className="serif" style={{ fontSize: 34 }}>Brava!</span><span>Hai fatto i tuoi 10 minuti di oggi.</span></div>}
        </div>

        <div className="eyebrow">{W.tag}</div>
        <h1 style={{ fontSize: 26 }}>{W.title}</h1>
        <p style={{ margin: 0, lineHeight: 1.5 }} className="muted">{W.intro}</p>

        <button className={'chip ' + (baby ? 'on-rose' : '')} style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => setBaby(!baby)} aria-pressed={baby}>
          <Icon name="baby" size={20} />{baby ? 'Bimbo in braccio: ON' : 'Bimbo in braccio'}
        </button>
        <span className="small muted" style={{ marginTop: -8 }}>Se lui vuole stare in braccio, gli esercizi cambiano in una versione da fare insieme.</span>

        <div className="row between"><h2 style={{ fontSize: 18 }}>La scheda</h2><span className="small" style={{ fontWeight: 700, color: '#2F7A62' }}>{n} di {ex.length} fatti</span></div>
        <div className="protected stack">
          <Watermark />
          {ex.map((e, i) => {
            const isDone = done[i]; const on = mode === 'live' && i === idx;
            return (
              <button key={i} onClick={() => setDone({ ...done, [i]: !done[i] })} className="row" style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 14, cursor: 'pointer', background: isDone ? 'var(--mint)' : on ? 'var(--blush)' : '#fff', border: on ? '2px solid var(--rose)' : '1px solid var(--line)' }}>
                <span className="dot" style={{ width: 36, height: 36, background: isDone ? '#2F7A62' : 'var(--blush)', color: isDone ? '#fff' : 'var(--rose-dark)' }}>{isDone ? '✓' : i + 1}</span>
                <span className="stack" style={{ flex: 1, gap: 2 }}><strong>{e.name}</strong><span className="small muted">{e.tip}</span></span>
                <strong className="small">{fmt(e.sec)}</strong>
              </button>
            );
          })}
        </div>
        <div className="card cream small" style={{ lineHeight: 1.5 }}><strong>Consiglio:</strong> se il bimbo si sveglia, metti in pausa. Riprendi da dove eri, conta lo stesso!</div>
      </div>

      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, background: '#fff', borderTop: '1px solid var(--line)', padding: '12px 20px max(24px, env(safe-area-inset-bottom))' }}>
        <div style={{ maxWidth: 440, margin: '0 auto' }}>
          {mode === 'idle' && <button className="btn btn-primary" onClick={start}>▶ Avvia allenamento · 10:00</button>}
          {mode === 'live' && <div className="row"><button className="btn" style={{ background: 'var(--blush)' }} onClick={() => setPaused(!paused)}>{paused ? '▶ Riprendi' : '❚❚ Pausa'}</button><button className="btn btn-primary" onClick={next}>Avanti →</button></div>}
          {mode === 'done' && <Link to="/oggi" className="btn btn-dark">Torna a Oggi</Link>}
        </div>
      </div>
    </div>
  );
}
