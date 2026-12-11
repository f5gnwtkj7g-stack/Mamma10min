import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon, TabBar, Watermark, VideoPlayer } from '../components/ui.jsx';
import { driveEmbed } from '../lib/protezione';
import { useAuth } from '../lib/auth';
import { listSchedeFor, videoUrl, bestVideo } from '../lib/api';
import { PIANO, currentWeek, weeksFor, totalMinutes, prettyDetail } from '../lib/program';

const TINTS = ['var(--blush)', 'var(--cream)', 'var(--mint)'];

function VideoButton({ ex, name }) {
  const [url, setUrl] = useState('');
  const [open, setOpen] = useState(false);
  useEffect(() => { (ex.f || /^https?:/.test(ex.v || '') ? bestVideo(ex).then((r) => setUrl(r.url)) : videoUrl(ex.v).then(setUrl)); }, [ex]);
  if (!url) return <span className="badge grey">Video a breve</span>;
  const embed = driveEmbed(url);
  return <>
    <button onClick={() => setOpen(true)} aria-label={'Guarda il video di ' + name} className="btn btn-primary btn-small" style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '9px 11px', fontSize: 12, width: 'auto' }}><Icon name="play" size={12} />Video</button>
    {open && <VideoPlayer src={url} embed={embed} title={name} onClose={() => setOpen(false)} />}
  </>;
}

export function WorkoutBlocks({ blocks }) {
  return (
    <div className="protected stack" style={{ gap: 12 }}>
      <Watermark />
      {blocks.map((b, bi) => (
        <section key={bi} className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="block-head" style={{ background: TINTS[bi % 3] }}>
            <div className="row between"><strong style={{ fontSize: 16 }}>{b.title}</strong><span className="small" style={{ fontWeight: 800, color: 'var(--rose-dark)' }}>{b.dur}</span></div>
            {b.method?.length > 0 && <span className="small" style={{ fontWeight: 700 }}>{b.method.join(' · ')}</span>}
            {(b.notes || []).map((n) => <span key={n} className="small muted">• {n}</span>)}
          </div>
          {b.ex.map((e, i) => (
            <div key={i} className="ex-row">
              <span className="num">{i + 1}</span>
              <span className="stack" style={{ flex: 1, minWidth: 0, gap: 0 }}><strong style={{ fontSize: 15, lineHeight: 1.3 }}>{e.n}</strong>{e.d && <span className="small muted">{prettyDetail(e.d)}</span>}</span>
              <VideoButton ex={e} name={e.n} />
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

export default function Piano() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const cw = currentWeek(user);
  const weeks = weeksFor(user);
  const visibleMonths = [...new Set(weeks.filter((w) => w.status === 'visibile' || w.status === 'completata').map((w) => w.month))];
  const [m, setM] = useState(visibleMonths.length ? visibleMonths[visibleMonths.length - 1] - 1 : 0);
  const [w, setW] = useState(0);
  const [custom, setCustom] = useState(null);

  useEffect(() => {
    const id = params.get('scheda');
    if (id) listSchedeFor(user).then((list) => setCustom(list.find((s) => s.id === id) || null));
  }, [params, user]);

  if (custom) return (
    <div className="app"><div className="page">
      <Link to="/oggi" className="back">← Oggi</Link>
      <div className="eyebrow">Scheda da Patrizia</div>
      <h1>{custom.title}</h1>
      <WorkoutBlocks blocks={custom.blocks} />
    </div><TabBar /></div>
  );

  const unlocked = visibleMonths.includes(m + 1);
  const mo = PIANO[m];
  const wo = mo.workouts[w];
  const thisWeek = weeks[cw.week - 1];

  return (
    <div className="app">
      <div className="page">
        <header className="row">
          <img src="/img/logo.png" alt="MAMMA 10 MIN." className="logo" />
          <div><div className="eyebrow">Preparato da Patrizia per te</div><h1>Il mio piano</h1></div>
        </header>
        <p className="small muted" style={{ margin: 0, lineHeight: 1.5 }}>Programma personalizzato di 4 mesi. Ogni mese hai 3 allenamenti: A, B e C.</p>
        {thisWeek && <div className="card row between"><span><strong>Settimana {cw.week}</strong> di {weeks.length}</span><span className="badge mint">Visibile ancora {thisWeek.daysLeft} {thisWeek.daysLeft === 1 ? 'giorno' : 'giorni'}</span></div>}

        <div className="chips scroll">
          {PIANO.map((x, i) => {
            const open = visibleMonths.includes(i + 1);
            return <button key={x.label} className={'chip ' + (i === m ? 'on' : '')} onClick={() => { setM(i); setW(0); }} aria-pressed={i === m} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{!open && <Icon name="lock" size={14} />}{x.label}</button>;
          })}
        </div>

        {!unlocked ? (
          <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', padding: 28 }}>
            <Icon name="lock" size={34} stroke="var(--rose)" />
            <strong>{mo.label} non è ancora visibile</strong>
            <span className="small muted">Si sblocca da solo quando arrivi alle sue settimane. Intanto concentrati su quella di adesso!</span>
          </div>
        ) : (<>
          <div className="row" style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 14, padding: 4, gap: 4 }}>
            {mo.workouts.map((x, i) => <button key={x.name} className="chip" style={{ flex: 1, border: 0, borderRadius: 10, background: i === w ? 'var(--rose)' : 'transparent', color: i === w ? '#fff' : 'var(--ink)', fontWeight: 800 }} onClick={() => setW(i)} aria-pressed={i === w}>{x.name.replace('Allenamento ', '')}</button>)}
          </div>
          <div className="row between"><h2>{mo.label} · {wo.name}</h2><span className="badge dark" style={{ fontSize: 13 }}>{totalMinutes(wo)} min</span></div>
          <WorkoutBlocks blocks={wo.blocks} />
          <div className="card cream"><strong>Alla fine:</strong> dedica 5 minuti allo stretching e al rilassamento.</div>
          <Link to={`/allenamento?m=${m}&w=${w}`} className="btn btn-primary">▶ Inizia l'allenamento guidato</Link>
        </>)}
      </div>
      <TabBar />
    </div>
  );
}
