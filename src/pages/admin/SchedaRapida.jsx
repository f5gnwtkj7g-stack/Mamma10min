import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AdminLayout, Chips, useToast } from '../../components/ui.jsx';
import { createScheda, listMembers, uploadVideo } from '../../lib/api';
import LIB from '../../data/libreria.json';

const METODI = ['Libero', 'EMOM', 'AMRAP', 'Tabata 20" / 10"', 'Circuito', 'Piramide', 'Ladder'];
const DURATE = [['3 giorni', 3], ['1 settimana', 7], ['2 settimane', 14], ['4 settimane', 28]];
const emptyRow = () => ({ n: '', d: '', note: '', v: '' });
const startBlocks = () => [
  { title: 'Riscaldamento', dur: '2 min', method: 'Libero', ex: [emptyRow(), emptyRow(), emptyRow()] },
  { title: 'Lavoro principale', dur: '12 min', method: 'EMOM', ex: [emptyRow(), emptyRow(), emptyRow(), emptyRow()] },
  { title: 'Defaticamento', dur: '1 min', method: 'Libero', ex: [emptyRow()] }
];
const TINTS = ['var(--blush)', 'var(--cream)', 'var(--mint)'];

export default function SchedaRapida() {
  const [params] = useSearchParams();
  const [members, setMembers] = useState([]);
  const [who, setWho] = useState('all');
  const [title, setTitle] = useState('');
  const [from, setFrom] = useState(new Date().toISOString().slice(0, 10));
  const [dur, setDur] = useState('1 settimana');
  const [blocks, setBlocks] = useState(startBlocks);
  const [done, setDone] = useState(false);
  const [templates, setTemplates] = useState(() => { try { return JSON.parse(localStorage.getItem('m10_modelli')) || []; } catch { return []; } });
  const [toast, show] = useToast();
  const fileFor = useRef(null);

  useEffect(() => { listMembers().then(setMembers); }, []);
  useEffect(() => { // arrivo dalla libreria con "+ In una scheda"
    const add = params.get('add');
    if (add) setBlocks((b) => b.map((x, i) => (i === 1 ? { ...x, ex: [{ ...emptyRow(), n: add }, ...x.ex.slice(0, -1)] } : x)));
  }, [params]);

  const upd = (bi, patch) => setBlocks(blocks.map((b, i) => (i === bi ? { ...b, ...patch } : b)));
  const updRow = (bi, ri, patch) => upd(bi, { ex: blocks[bi].ex.map((r, i) => (i === ri ? { ...r, ...patch } : r)) });

  const pickVideo = (bi, ri) => { fileFor.current = [bi, ri]; document.getElementById('video-file').click(); };
  const onFile = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const [bi, ri] = fileFor.current; show('Carico il video…');
    try { const { path } = await uploadVideo(file); updRow(bi, ri, { v: path }); show('Video caricato'); } catch { show('Caricamento non riuscito'); }
    e.target.value = '';
  };

  const payload = () => ({
    title: title || 'Scheda senza titolo',
    audience: who === 'all' ? 'all' : who === 'premium' ? 'premium' : 'member',
    member_id: who === 'all' || who === 'premium' ? null : who,
    visible_from: from,
    duration_days: DURATE.find((d) => d[0] === dur)[1],
    blocks: blocks.map((b) => ({ title: b.title, dur: b.dur, method: b.method === 'Libero' ? [] : [b.method], notes: [], ex: b.ex.filter((r) => r.n.trim()).map((r) => ({ n: r.n.trim(), d: [r.d, r.note].filter(Boolean).join(' · '), v: r.v })) }))
  });

  const saveTemplate = () => {
    const t = [{ name: title || 'Modello ' + (templates.length + 1), blocks }, ...templates].slice(0, 20);
    setTemplates(t); localStorage.setItem('m10_modelli', JSON.stringify(t)); show('Salvata come modello');
  };
  const assign = async () => {
    const p = payload();
    if (!p.blocks.some((b) => b.ex.length)) { show('Scrivi almeno un esercizio'); return; }
    try { await createScheda(p); setDone(true); } catch { show('Non sono riuscita a salvare'); }
  };

  if (done) return (
    <AdminLayout title="Crea scheda rapida">
      <section className="card stack" style={{ padding: 32, alignItems: 'flex-start' }}>
        <h2 style={{ fontSize: 28 }}>Scheda assegnata!</h2>
        <p style={{ margin: 0 }}>La vedrà nella schermata Oggi dal {from} per {dur}, poi si oscurerà da sola.</p>
        <div className="row wrap"><button className="btn btn-dark btn-small" onClick={() => { setDone(false); setBlocks(startBlocks()); setTitle(''); }}>Crea un'altra scheda</button><Link to="/console/settimane" style={{ fontWeight: 800 }}>Vedi le settimane →</Link></div>
      </section>
    </AdminLayout>
  );

  return (
    <AdminLayout title="Crea scheda rapida">
      <p className="muted" style={{ margin: 0 }}>Compila i campi: mentre scrivi il nome dell'esercizio ti suggerisco quelli della libreria.</p>
      <datalist id="libreria">{LIB.map((e) => <option key={e.n} value={e.n} />)}</datalist>
      <input id="video-file" type="file" accept="video/*" hidden onChange={onFile} />

      {templates.length > 0 && <section className="card row wrap"><span className="label">I tuoi modelli:</span>{templates.map((t, i) => <button key={i} className="chip" onClick={() => { setBlocks(t.blocks); setTitle(t.name); }}>{t.name}</button>)}</section>}

      <section className="card grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <div className="field"><label htmlFor="r-who">Per chi è</label>
          <select id="r-who" className="input" value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="all">Tutte le abbonate</option><option value="premium">Solo Premium</option>
            {members.map((m) => <option key={m.id} value={m.id}>{m.name || m.email}</option>)}
          </select></div>
        <div className="field"><label htmlFor="r-title">Titolo della scheda</label><input id="r-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Es. Glutei e addome · settimana 5" /></div>
        <div className="field"><label htmlFor="r-from">Visibile dal</label><input id="r-from" type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div className="field"><span className="label">Per quanto tempo</span><Chips options={DURATE.map((d) => d[0])} value={dur} onChange={setDur} /></div>
      </section>

      {blocks.map((b, bi) => (
        <section key={bi} className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="row between wrap" style={{ padding: '14px 18px', background: TINTS[bi] }}>
            <input aria-label="Nome del blocco" className="input" style={{ width: 'auto', flex: '1 1 200px', fontWeight: 800, fontSize: 17 }} value={b.title} onChange={(e) => upd(bi, { title: e.target.value })} />
            <div className="row wrap">
              <label className="small" style={{ fontWeight: 700 }}>Metodo <select className="input" style={{ width: 'auto', marginLeft: 6, padding: 9 }} value={b.method} onChange={(e) => upd(bi, { method: e.target.value })}>{METODI.map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="small" style={{ fontWeight: 700 }}>Durata <input className="input" style={{ width: 80, marginLeft: 6, padding: 9 }} value={b.dur} onChange={(e) => upd(bi, { dur: e.target.value })} /></label>
            </div>
          </div>
          <div className="stack" style={{ padding: '12px 18px 16px', gap: 8 }}>
            {b.ex.map((r, ri) => (
              <div key={ri} className="row wrap" style={{ gap: 8 }}>
                <span className="num">{ri + 1}</span>
                <input list="libreria" aria-label="Esercizio" className="input" style={{ flex: '3 1 220px', width: 'auto', minWidth: 0 }} value={r.n} onChange={(e) => { const n = e.target.value; const hit = LIB.find((x) => x.n.toLowerCase() === n.trim().toLowerCase()); updRow(bi, ri, hit?.v && !r.v ? { n, v: hit.v } : { n }); }} placeholder="Esercizio" />
                <input aria-label="Ripetizioni o tempo" className="input" style={{ flex: '1 1 110px', width: 'auto', minWidth: 0 }} value={r.d} onChange={(e) => updRow(bi, ri, { d: e.target.value })} placeholder="Rip. / tempo" />
                <input aria-label="Note" className="input" style={{ flex: '2 1 160px', width: 'auto', minWidth: 0 }} value={r.note} onChange={(e) => updRow(bi, ri, { note: e.target.value })} placeholder="Note (facoltative)" />
                <button type="button" className={'chip ' + (r.v ? 'on-rose' : '')} onClick={() => pickVideo(bi, ri)}>{r.v ? 'Video ✓' : '+ Video'}</button>
              </div>
            ))}
            <button type="button" className="chip" style={{ alignSelf: 'flex-start', background: 'var(--blush)', border: 0 }} onClick={() => upd(bi, { ex: [...b.ex, emptyRow()] })}>+ Aggiungi riga</button>
          </div>
        </section>
      ))}
      <div className="row wrap" style={{ justifyContent: 'flex-end' }}>
        <button className="btn btn-light btn-small" style={{ borderRadius: 14, padding: '14px 20px' }} onClick={saveTemplate}>Salva come modello</button>
        <button className="btn btn-primary btn-small" style={{ borderRadius: 14, padding: '14px 24px' }} onClick={assign}>Salva e assegna</button>
      </div>
      {toast}
    </AdminLayout>
  );
}
