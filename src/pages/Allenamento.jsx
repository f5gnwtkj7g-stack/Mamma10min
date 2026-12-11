import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon, Watermark } from '../components/ui.jsx';
import { useAuth } from '../lib/auth';
import { logWorkout, bestVideo } from '../lib/api';
import { driveEmbed } from '../lib/protezione';
import { PIANO, prettyDetail } from '../lib/program';
import { ALLENAMENTO_GUIDATO } from '../data/contenuti';

const fmt = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const BABY_TIP = 'Con il bimbo: rallenta, tienilo vicino al petto o sdraiato accanto a te';

// secondi di un esercizio: se il dettaglio dice 40" o 1' uso quello,
// altrimenti divido la durata del blocco per il numero di esercizi
function secondsFor(e, block) {
  const s = /(\d+)\s*"/.exec(e.d || ''); if (s) return Number(s[1]);
  const m = /(\d+)\s*'/.exec(e.d || ''); if (m) return Number(m[1]) * 60;
  const mins = parseInt(block.dur, 10) || 1;
  return Math.max(20, Math.round((mins * 60) / Math.max(1, block.ex.length)));
}

function buildFromPlan(m, w) {
  const wo = PIANO[m]?.workouts[w];
  if (!wo) return null;
  const ex = [];
  wo.blocks.forEach((b) => b.ex.forEach((e) => ex.push({ name: e.n, tip: [b.title, prettyDetail(e.d)].filter(Boolean).join(' · '), sec: secondsFor(e, b), v: e.v, f: e.f, bn: e.n, bt: BABY_TIP })));
  return { title: `${PIANO[m].label} · ${wo.name}`, tag: 'Il tuo piano', intro: 'Segui il video: il timer passa da solo all’esercizio successivo. Alla fine 5 minuti di stretching.', ex };
}

// Video dell'esercizio a metà schermo
function ExerciseVideo({ ex, name }) {
  const [url, setUrl] = useState('');
  useEffect(() => { let ok = true; setUrl(''); bestVideo(ex).then((r) => ok && setUrl(r.url)); return () => { ok = false; }; }, [ex]);
  const embed = driveEmbed(url);
  if (!url) return (
    <>
      <img src="/img/allenamento.jpg" alt="" style={{ opacity: 0.6, objectPosition: '60% 35%' }} />
      <span className="badge pink" style={{ position: 'absolute', left: 12, bottom: 12 }}>Video in arrivo per «{name}»</span>
    </>
  );
  if (embed) return (
    <>
      <iframe key={embed} src={embed} title={'Video: ' + name} allow="autoplay; fullscreen" sandbox="allow-scripts allow-same-origin allow-presentation" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
      {/* copre il pulsante "apri in Drive" del lettore */}
      <div aria-hidden="true" style={{ position: 'absolute', top: 0, right: 0, width: 90, height: 70, zIndex: 3 }} />
    </>
  );
  return <video key={url} src={url} autoPlay muted loop playsInline controlsList="nodownload noplaybackrate noremoteplayback" disablePictureInPicture disableRemotePlayback onContextMenu={(e) => e.preventDefault()} />;
}

export default function Allenamento() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const W = useMemo(() => {
    const m = params.get('m'), w = params.get('w');
    return (m !== null && w !== null && buildFromPlan(Number(m), Number(w))) || ALLENAMENTO_GUIDATO;
  }, [params]);

  const [mode, setMode] = useState('idle'); // idle | live | done
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(W.ex[0].sec);
  const [paused, setPaused] = useState(false);
  const [baby, setBaby] = useState(false);
  const [done, setDone] = useState({});
  const st = useRef({});
  st.current = { mode, idx, left, paused, done, W };

  const ex = W.ex.map((e) => (baby ? { ...e, name: e.bn || e.name, tip: e.bt || BABY_TIP } : e));

  const next = () => {
    const s = st.current;
    const d = { ...s.done, [s.idx]: true };
    setDone(d);
    if (s.idx + 1 >= s.W.ex.length) { setMode('done'); logWorkout(user.id); }
    else { setIdx(s.idx + 1); setLeft(s.W.ex[s.idx + 1].sec); }
  };

  useEffect(() => {
    const t = setInterval(() => {
      const s = st.current;
      if (s.mode !== 'live' || s.paused) return;
      if (s.left > 1) setLeft(s.left - 1); else next();
    }, 1000);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => { setMode('live'); setIdx(0); setLeft(W.ex[0].sec); setPaused(false); setDone({}); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const cur = ex[idx];
  const n = Object.values(done).filter(Boolean).length;

  return (
    <div className="app" style={{ minHeight: '100vh' }}>
      {/* Durante l'allenamento il video occupa la metà alta dello schermo e resta fisso */}
      {mode === 'live' && (
        <div className="protected" style={{ position: 'sticky', top: 0, zIndex: 15, background: 'var(--ink)' }}>
          <div style={{ position: 'relative', height: '50vh', minHeight: 220, overflow: 'hidden' }}>
            <ExerciseVideo ex={W.ex[idx]} name={cur.name} />
            <Watermark />
            <span className="badge pink" style={{ position: 'absolute', top: 12, left: 12, zIndex: 4 }}>Esercizio {idx + 1} di {ex.length}</span>
          </div>
          <div className="row between" style={{ padding: '10px 16px', color: '#fff', alignItems: 'flex-end' }}>
            <div className="stack" style={{ gap: 0, minWidth: 0 }}><strong style={{ fontSize: 18 }}>{cur.name}</strong><span className="small" style={{ color: '#F3E7EC' }}>{cur.tip}</span></div>
            <span style={{ fontSize: 34, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{fmt(left)}</span>
          </div>
          <div style={{ height: 5, background: 'var(--plum-2)' }}><div style={{ height: 5, background: 'var(--pink)', width: Math.round((1 - left / W.ex[idx].sec) * 100) + '%' }} /></div>
        </div>
      )}

      <div className="page no-tabs" style={{ paddingBottom: 120 }}>
        {mode !== 'live' && <>
          <Link to="/piano" className="back">← Il mio piano</Link>
          <div className="video-box protected">
            <img src="/img/allenamento.jpg" alt="Allenamento sul tappetino" style={{ opacity: 0.85, objectPosition: '60% 35%' }} />
            <Watermark />
            {mode === 'idle' && <button onClick={start} aria-label="Avvia l'allenamento" style={{ position: 'absolute', zIndex: 4, left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 72, height: 72, borderRadius: '50%', border: 0, background: '#fff', color: 'var(--rose)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon name="play" size={30} /></button>}
            {mode === 'done' && <div style={{ position: 'absolute', inset: 0, zIndex: 4, background: 'rgba(59,35,48,0.9)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, textAlign: 'center' }}><span className="serif" style={{ fontSize: 34 }}>Brava!</span><span>Hai fatto i tuoi 10 minuti di oggi.</span></div>}
          </div>
          <div className="eyebrow">{W.tag}</div>
          <h1 style={{ fontSize: 26 }}>{W.title}</h1>
          <p style={{ margin: 0, lineHeight: 1.5 }} className="muted">{W.intro}</p>
        </>}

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
              <button key={i} onClick={() => { if (mode === 'live') { setIdx(i); setLeft(W.ex[i].sec); } else setDone({ ...done, [i]: !done[i] }); }} className="row" style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 14, cursor: 'pointer', background: isDone ? 'var(--mint)' : on ? 'var(--blush)' : '#fff', border: on ? '2px solid var(--rose)' : '1px solid var(--line)' }}>
                <span className="dot" style={{ width: 36, height: 36, flex: 'none', background: isDone ? '#2F7A62' : 'var(--blush)', color: isDone ? '#fff' : 'var(--rose-dark)' }}>{isDone ? '✓' : i + 1}</span>
                <span className="stack" style={{ flex: 1, gap: 2, minWidth: 0 }}><strong>{e.name}</strong><span className="small muted">{e.tip}</span></span>
                <strong className="small">{fmt(e.sec)}</strong>
              </button>
            );
          })}
        </div>
        <div className="card cream small" style={{ lineHeight: 1.5 }}><strong>Consiglio:</strong> se il bimbo si sveglia, metti in pausa. Riprendi da dove eri, conta lo stesso!</div>
      </div>

      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 20, background: '#fff', borderTop: '1px solid var(--line)', padding: '12px 20px max(24px, env(safe-area-inset-bottom))' }}>
        <div style={{ maxWidth: 440, margin: '0 auto' }}>
          {mode === 'idle' && <button className="btn btn-primary" onClick={start}>▶ Avvia allenamento</button>}
          {mode === 'live' && <div className="row"><button className="btn" style={{ background: 'var(--blush)' }} onClick={() => setPaused(!paused)}>{paused ? '▶ Riprendi' : '❚❚ Pausa'}</button><button className="btn btn-primary" onClick={next}>Avanti →</button></div>}
          {mode === 'done' && <Link to="/oggi" className="btn btn-dark">Torna a Oggi</Link>}
        </div>
      </div>
    </div>
  );
}
