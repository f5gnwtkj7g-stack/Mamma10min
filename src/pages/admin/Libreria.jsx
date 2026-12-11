import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout, Chips, VideoPlayer } from '../../components/ui.jsx';
import { driveEmbed } from '../../lib/protezione';
import LIB from '../../data/libreria.json';

const ZONE = ['Tutti', 'Riscaldamento', 'Addome', 'Core', 'Glutei', 'Gambe', 'Braccia', 'Dorsali', 'Total body', 'Defaticamento'];
const ATTREZZI = ['Qualsiasi', 'Corpo libero', 'Pesetti', 'Elastico', 'Sedia', 'Muro', 'Palla', 'Bastone', 'Corda'];

export default function Libreria() {
  const [q, setQ] = useState('');
  const [tag, setTag] = useState('Tutti');
  const [eq, setEq] = useState('Qualsiasi');
  const [play, setPlay] = useState(null);
  const items = LIB.filter((e) => (tag === 'Tutti' || e.tags.includes(tag)) && (eq === 'Qualsiasi' || e.eq === eq) && (!q || e.n.toLowerCase().includes(q.toLowerCase())));
  return (
    <AdminLayout title="Libreria esercizi">
      <p className="muted" style={{ margin: 0 }}>{LIB.length} esercizi con i tuoi video di Drive, già pronti. Per aggiungerne o modificarli, cambia il file <code>src/data/libreria.json</code> (o chiedi all'assistente di farlo).</p>
      <section className="card stack">
        <label htmlFor="cerca" className="sr-only">Cerca un esercizio</label>
        <input id="cerca" type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cerca un esercizio (es. plank, squat…)" />
        <Chips options={ZONE} value={tag} onChange={setTag} />
        <Chips rose options={ATTREZZI} value={eq} onChange={setEq} />
      </section>
      <div className="grid">
        {items.map((e) => (
          <article key={e.n} className="card stack" style={{ gap: 8 }}>
            <div className="row between" style={{ alignItems: 'flex-start' }}><strong style={{ fontSize: 16, lineHeight: 1.3 }}>{e.n}</strong>{e.v ? <button className="badge mint" style={{ border: 0, cursor: 'pointer' }} onClick={() => setPlay(e)}>▶ Guarda</button> : <span className="badge cream">Video da caricare</span>}</div>
            <div className="row wrap" style={{ gap: 6 }}>{e.tags.map((t) => <span key={t} className="badge" style={{ background: 'var(--blush)', color: 'var(--rose-dark)' }}>{t}</span>)}<span className="badge grey">{e.eq}</span></div>
            <div className="row between small muted"><span>{e.first === 'libreria' ? 'Solo in libreria' : 'Usato dal ' + e.first}</span><Link to={'/console/scheda?add=' + encodeURIComponent(e.n)} style={{ fontWeight: 800 }}>+ In una scheda</Link></div>
          </article>
        ))}
      </div>
      {play && <VideoPlayer src={play.v} embed={driveEmbed(play.v)} title={play.n} onClose={() => setPlay(null)} />}
    </AdminLayout>
  );
}
