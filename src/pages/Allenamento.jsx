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
  return { title: `${PIANO[m].label} · ${wo.name}`, tag: 'Il tuo piano', intro: 'Ogni esercizio parte a tutto schermo con il timer sopra al video. Finito il tempo, ti chiedo se sei pronta per il prossimo. Alla fine 5 minuti di stretching.', ex };
}

// Da un link Drive ricavo il file video diretto, da riprodurre con il NOSTRO lettore.
// Se Google non lo consegna, si passa al lettore di Drive come riserva.
function driveDirect(url) {
  const m = /drive\.google\.com\/file\/d\/([^/]+)/.exec(url || '');
  return m ? `https://drive.usercontent.google.com/download?id=${m[1]}&export=download&confirm=t` : '';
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
  const [running, setRunning] = useState(false); // video + timer in corso
  const [baby, setBaby] = useState(false);
  const [done, setDone] = useState({});
  const [src, setSrc] = useState({ url: '', drive: false, page: '' });
  const [fallback, setFallback] = useState(false); // lettore di Drive di riserva
  const [between, setBetween] = useState(false); // pausa tra un esercizio e l'altro
  const video = useRef(null);
  const st = useRef({});
  st.current = { mode, idx, left, running, done, W, fallback, src, between };

  const ex = W.ex.map((e) => (baby ? { ...e, name: e.bn || e.name, tip: e.bt || BABY_TIP } : e));
  const cur = ex[idx];

  // carico il video dell'esercizio corrente
  useEffect(() => {
    if (mode !== 'live') return undefined;
    let ok = true;
    setFallback(false);
    bestVideo(W.ex[idx]).then((r) => {
      if (!ok) return;
      setSrc(r.drive ? { url: driveDirect(r.url) || r.url, drive: true, page: r.url } : { url: r.url, drive: false, page: '' });
    });
    return () => { ok = false; };
  }, [idx, mode, W]);

  // il video segue il pulsante play/pausa del sito
  useEffect(() => {
    const v = video.current; if (!v) return;
    if (running) v.play().catch(() => setRunning(false)); else v.pause(); // se il telefono blocca l'avvio, mostro il play rosa
  }, [running, src]);

  const next = () => {
    const s = st.current;
    const d = { ...s.done, [s.idx]: true };
    setDone(d);
    if (s.idx + 1 >= s.W.ex.length) { setMode('done'); setRunning(false); logWorkout(user.id); }
    else { setRunning(false); setBetween(true); } // chiude il video e chiede conferma per il prossimo
  };

  // timer: scorre solo mentre l'allenamento è in corso E il video sta davvero andando
  useEffect(() => {
    const t = setInterval(() => {
      const s = st.current;
      if (s.mode !== 'live' || !s.running || s.between) return;
      const v = video.current;
      const usingOurPlayer = s.src.url && !s.fallback;
      if (usingOurPlayer && v && (v.paused || v.readyState < 3)) return; // video in caricamento: aspetto
      if (s.left > 1) setLeft(s.left - 1); else next();
    }, 1000);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const goNext = () => { const s = st.current; setBetween(false); setIdx(s.idx + 1); setLeft(s.W.ex[s.idx + 1].sec); setRunning(true); };
  const start = () => { setBetween(false); setMode('live'); setIdx(0); setLeft(W.ex[0].sec); setDone({}); setRunning(true); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const n = Object.values(done).filter(Boolean).length;
  const embed = fallback && src.drive ? driveEmbed(src.page) : '';

  return (
    <div className="app" style={{ minHeight: '100vh' }}>
      {mode === 'live' && (
        <div className="protected" style={{ position: 'fixed', inset: 0, zIndex: 50, background: '#000', color: '#fff' }}>
          {!between && <>
            {!src.url && <img src="/img/allenamento.jpg" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />}
            {src.url && !embed && (
              <video ref={video} src={src.url} playsInline loop preload="auto" controls={false}
                controlsList="nodownload noplaybackrate noremoteplayback" disablePictureInPicture disableRemotePlayback
                onContextMenu={(e) => e.preventDefault()} onError={() => { setFallback(true); setRunning(false); }}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
            )}
            {embed && <>
              <iframe key={embed} src={embed} title={'Video: ' + cur.name} allow="autoplay; fullscreen" sandbox="allow-scripts allow-same-origin allow-presentation" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, zIndex: 1 }} />
              <div aria-hidden="true" style={{ position: 'absolute', top: 0, right: 0, width: 72, height: 72, zIndex: 4, background: '#000', transform: 'translateZ(0)' }} />
            </>}
            <Watermark light />
            <span className="badge pink" style={{ position: 'absolute', top: 'max(14px, env(safe-area-inset-top))', left: 14, zIndex: 6 }}>Esercizio {idx + 1} di {ex.length}</span>
            {/* il NOSTRO play: tocco sul video = pausa / riprendi (solo con il nostro lettore) */}
            {!embed && (running
              ? <button onClick={() => setRunning(false)} aria-label="Metti in pausa" style={{ position: 'absolute', inset: 0, zIndex: 5, border: 0, background: 'transparent', cursor: 'pointer' }} />
              : <button onClick={() => setRunning(true)} aria-label="Avvia video e timer" style={{ position: 'absolute', inset: 0, zIndex: 5, border: 0, background: 'rgba(59,35,48,0.35)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ width: 84, height: 84, borderRadius: '50%', background: '#fff', color: 'var(--rose)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="play" size={36} /></span>
                </button>)}
            {/* timer in basso, sopra al video */}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 7, padding: '40px 16px max(18px, env(safe-area-inset-bottom))', background: 'linear-gradient(transparent, rgba(30,15,22,0.92) 45%)' }}>
              <div className="row between" style={{ alignItems: 'flex-end', marginBottom: 8 }}>
                <div className="stack" style={{ gap: 0, minWidth: 0 }}><strong style={{ fontSize: 18 }}>{cur.name}</strong><span className="small" style={{ color: '#F3E7EC' }}>{cur.tip}</span></div>
                <span style={{ fontSize: 44, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{fmt(left)}</span>
              </div>
              <div style={{ height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.2)', marginBottom: 12 }}><div style={{ height: 5, borderRadius: 3, background: 'var(--pink)', width: Math.round((1 - left / W.ex[idx].sec) * 100) + '%' }} /></div>
              {embed && <div className="small" style={{ marginBottom: 8, color: '#F8DCE7' }}>Avvia il video toccandolo, poi premi «Avvia timer».</div>}
              <div className="row" style={{ gap: 8 }}>
                <button className="btn" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', flex: 'none', width: 52, padding: 0 }} onClick={() => { setRunning(false); setMode('idle'); }} aria-label="Esci">✕</button>
                <button className="btn" style={{ background: 'var(--blush)' }} onClick={() => setRunning(!running)}>{running ? '❚❚ Pausa' : (embed && left === W.ex[idx].sec ? '▶ Avvia timer' : '▶ Riprendi')}</button>
                <button className="btn btn-primary" onClick={next}>Fatto →</button>
              </div>
            </div>
          </>}
          {between && (
            <div style={{ position: 'absolute', inset: 0, background: 'var(--ink)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center' }}>
              <span style={{ width: 64, height: 64, borderRadius: '50%', background: '#2F7A62', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>✓</span>
              <span className="serif" style={{ fontSize: 30 }}>Brava!</span>
              <span style={{ color: '#F3E7EC' }}>Prossimo esercizio ({idx + 2} di {ex.length})</span>
              <strong style={{ fontSize: 22 }}>{ex[idx + 1]?.name}</strong>
              <span className="small" style={{ color: '#F3E7EC' }}>{ex[idx + 1]?.tip} · {fmt(W.ex[idx + 1]?.sec || 0)}</span>
              <button className="btn btn-primary" style={{ maxWidth: 320, marginTop: 10 }} onClick={goNext}>▶ Inizia</button>
              <button className="btn" style={{ maxWidth: 320, background: 'rgba(255,255,255,0.14)', color: '#fff' }} onClick={() => { setBetween(false); setMode('idle'); }}>Fermati qui</button>
            </div>
          )}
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
          {mode === 'done' && <Link to="/oggi" className="btn btn-dark">Torna a Oggi</Link>}
        </div>
      </div>
    </div>
  );
}
