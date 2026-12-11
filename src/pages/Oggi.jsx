import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon, TabBar } from '../components/ui.jsx';
import { useAuth } from '../lib/auth';
import { listLogs, listSchedeFor, updateProfile } from '../lib/api';
import { currentWeek, monthOfWeek } from '../lib/program';
import { CONSIGLI, ALLENAMENTI_VELOCI, DIRETTA } from '../data/contenuti';

const iso = (d) => d.toISOString().slice(0, 10);

export default function Oggi() {
  const { user, refresh } = useAuth();
  const [logs, setLogs] = useState([]);
  const [schede, setSchede] = useState([]);
  const [open, setOpen] = useState({});
  useEffect(() => { listLogs(user.id).then(setLogs); listSchedeFor(user).then(setSchede); }, [user]);

  // ultimi 7 giorni (lunedì → domenica della settimana corrente)
  const now = new Date();
  const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return iso(d); });
  const todayIso = iso(now);
  const done = new Set([...logs, ...(user.jolly_used ? [user.jolly_used] : [])]);

  // serie: giorni consecutivi fino a ieri (oggi conta se già fatto)
  let streak = 0; const d = new Date(now);
  if (!done.has(todayIso)) d.setDate(d.getDate() - 1);
  while (done.has(iso(d))) { streak++; d.setDate(d.getDate() - 1); }

  // jolly: 1 a settimana, per l'ultimo giorno saltato di questa settimana
  const missed = week.filter((x) => x < todayIso && !done.has(x)).pop();
  const jollyThisWeek = user.jolly_used && week.includes(user.jolly_used);
  const useJolly = async () => { await updateProfile(user.id, { jolly_used: jollyThisWeek ? null : missed }); await refresh(); };

  const cw = currentWeek(user);
  const month = cw.week ? monthOfWeek(cw.week) : null;

  return (
    <div className="app">
      <div className="page">
        <header className="row between">
          <div className="row">
            <img src="/img/logo.png" alt="MAMMA 10 MIN." className="logo" />
            <div><div className="small muted">Ciao {user.name?.split(' ')[0] || ''}</div><h1>I tuoi 10 minuti</h1></div>
          </div>
          <Link to="/profilo" aria-label="Profilo" className="initial" style={{ width: 44, height: 44, textDecoration: 'none' }}>{(user.name || user.email)[0].toUpperCase()}</Link>
        </header>

        <Link to="/piano" style={{ position: 'relative', display: 'block', height: 200, borderRadius: 22, overflow: 'hidden', textDecoration: 'none', color: '#fff', background: 'var(--ink)' }}>
          <img src="/img/allenamento.jpg" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '60% 35%' }} />
          <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(59,35,48,0) 20%, rgba(59,35,48,0.92) 100%)' }} />
          <span className="badge pink" style={{ position: 'absolute', top: 14, left: 14 }}>{cw.week ? `IL TUO PIANO · SETTIMANA ${cw.week}` : 'IL TUO PIANO'}</span>
          <span style={{ position: 'absolute', left: 16, right: 70, bottom: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="serif" style={{ fontSize: 24, lineHeight: 1.1 }}>{month ? `${month.label} · Allenamenti A, B, C` : 'Il programma parte presto'}</span>
            <span style={{ fontSize: 13, color: '#F3E7EC' }}>{cw.week ? `Visibile ancora ${cw.dur - ((cw.day - 1) % cw.dur)} giorni` : 'Patrizia lo sta preparando'}</span>
          </span>
          <span style={{ position: 'absolute', right: 16, bottom: 16, width: 48, height: 48, borderRadius: '50%', background: '#fff', color: 'var(--rose)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="play" /></span>
        </Link>

        <section className="card stack">
          <div className="row between">
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1 }}>{streak} <span style={{ fontSize: 15, fontWeight: 700 }}>giorni di fila</span></div>
              <div className="small muted">{logs.length} allenamenti fatti in tutto</div>
            </div>
            <Icon name="flame" size={34} fill="var(--pink)" stroke="var(--rose)" strokeWidth={1.6} />
          </div>
          <div className="row between">
            {week.map((x, i) => {
              const st = x === user.jolly_used ? 'jolly' : logs.includes(x) ? 'done' : x === todayIso ? 'today' : x < todayIso ? 'miss' : 'future';
              const style = { done: { background: 'var(--rose)', color: '#fff' }, jolly: { background: 'var(--pink)' }, today: { background: '#fff', color: 'var(--rose)', border: '2px solid var(--rose)' }, miss: { background: '#F3EAEE', color: 'var(--muted-2)' }, future: { background: '#fff', border: '1px solid var(--line-2)' } }[st];
              return <div key={x} className="stack" style={{ alignItems: 'center', gap: 4 }}><span className="dot" style={style}>{st === 'done' ? '✓' : st === 'jolly' ? 'J' : ''}</span><span className="small muted" style={{ fontSize: 11, fontWeight: 700 }}>{'LMMGVSD'[i]}</span></div>;
            })}
          </div>
          {(missed || jollyThisWeek) && (
            <div className="row between" style={{ background: 'var(--bg)', borderRadius: 12, padding: '8px 10px' }}>
              <span className="small">{jollyThisWeek ? 'Jolly usato: la serie è salva.' : 'Hai saltato un giorno? Hai 1 jolly questa settimana.'}</span>
              <button className={'btn btn-small ' + (jollyThisWeek ? 'btn-light' : 'btn-primary')} onClick={useJolly}>{jollyThisWeek ? 'Annulla' : 'Usa il jolly'}</button>
            </div>
          )}
        </section>

        <Link to="/gruppo" className="card dark row" style={{ textDecoration: 'none' }}>
          <img src="/img/patrizia.jpg" alt="" className="avatar" />
          <span className="stack" style={{ flex: 1, gap: 2 }}><span className="eyebrow" style={{ color: 'var(--pink)' }}>Diretta settimanale</span><strong>{DIRETTA.giorno} ore {DIRETTA.ora} con Patrizia</strong></span>
          <span className="small" style={{ color: '#F8DCE7', fontWeight: 800 }}>Dettagli →</span>
        </Link>

        <Link to="/percorsi" className="card row" style={{ textDecoration: 'none' }}>
          <span className="initial" style={{ width: 44, height: 44 }}><Icon name="heart" stroke="var(--rose)" /></span>
          <span className="stack" style={{ flex: 1, gap: 2 }}><strong>Percorsi dopo il parto</strong><span className="small muted">Per fasi, con il check della diastasi</span></span>
          <span style={{ color: 'var(--rose-dark)', fontSize: 18 }}>→</span>
        </Link>

        {schede.length > 0 && <>
          <h2>Schede da Patrizia per te</h2>
          {schede.map((s) => <Link key={s.id} to={'/piano?scheda=' + s.id} className="card row" style={{ textDecoration: 'none' }}><span className="initial"><Icon name="play" size={18} /></span><span className="stack" style={{ gap: 2 }}><strong>{s.title}</strong><span className="small muted">Visibile per {s.duration_days} giorni dal {s.visible_from}</span></span></Link>)}
        </>}

        <h2>Allenamenti veloci</h2>
        {ALLENAMENTI_VELOCI.map((w) => (
          <a key={w.title} href={w.url} target="_blank" rel="noreferrer" className="card row" style={{ textDecoration: 'none' }}>
            <span className="initial" style={{ width: 64, height: 64, borderRadius: 12 }}><Icon name="play" /></span>
            <span className="stack" style={{ gap: 3 }}><span className="small" style={{ fontWeight: 800, color: 'var(--rose-dark)' }}>{w.cat}</span><strong style={{ fontSize: 16 }}>{w.title}</strong><span className="small muted">{w.meta}</span></span>
          </a>
        ))}

        <h2>I consigli di Patrizia</h2>
        {CONSIGLI.map((t, i) => (
          <article key={t.title} className="card stack">
            <div className="row"><img src="/img/patrizia.jpg" alt="" style={{ width: 34, height: 34, borderRadius: '50%' }} /><strong style={{ fontSize: 16, lineHeight: 1.3 }}>{t.title}</strong></div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-line' }}>{open[i] ? t.full : t.short}</p>
            <div className="row between">
              <button className="back" style={{ color: 'var(--rose-dark)', fontWeight: 800 }} onClick={() => setOpen({ ...open, [i]: !open[i] })}>{open[i] ? 'Chiudi' : 'Leggi tutto'}</button>
              <a href={t.url} target="_blank" rel="noreferrer" className="small" style={{ fontWeight: 700 }}>Guarda su Instagram →</a>
            </div>
          </article>
        ))}
      </div>
      <TabBar />
    </div>
  );
}
