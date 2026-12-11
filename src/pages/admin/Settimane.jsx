import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AdminLayout, Chips, useToast } from '../../components/ui.jsx';
import { listMembers, updateProfile } from '../../lib/api';
import { dayNumber, weekStatus, TOTAL_WEEKS } from '../../lib/program';

const DURATE = [['3 giorni', 3], ['1 settimana', 7], ['2 settimane', 14], ['4 settimane', 28]];
const LABEL = { visibile: ['Visibile', 'mint'], in_arrivo: ['In arrivo', 'cream'], oscurata: ['Oscurata', 'dark'], completata: ['Completata', 'pink'] };

export default function Settimane() {
  const [params] = useSearchParams();
  const [members, setMembers] = useState([]);
  const [id, setId] = useState(params.get('m') || '');
  const [extra, setExtra] = useState(0); // giorni simulati in avanti (solo anteprima)
  const [toast, show] = useToast();
  const load = () => listMembers().then((l) => { setMembers(l); if (!id && l[0]) setId(l[0].id); });
  useEffect(() => { load(); }, []); // eslint-disable-line

  const m = members.find((x) => x.id === id);
  if (!m) return <AdminLayout title="Settimane e timer"><p className="muted">Nessuna iscritta selezionata.</p></AdminLayout>;
  const dur = Number(m.week_duration_days || 7);
  const day = dayNumber(m.start_date) + extra;
  const save = async (patch) => { await updateProfile(m.id, patch); await load(); show('Salvato'); };

  return (
    <AdminLayout title="Settimane e timer" eyebrow={'Programma di ' + (m.name || m.email)}
      actions={<button className="btn btn-dark btn-small" style={{ borderRadius: 14 }} onClick={() => setExtra(extra + dur)}>Prova: fai passare {DURATE.find((d) => d[1] === dur)?.[0] || dur + ' giorni'} →</button>}>
      <p className="muted" style={{ margin: 0, maxWidth: 680 }}>Ogni settimana resta visibile per il tempo che scegli. Allo scadere si oscura e si sblocca da sola la successiva.</p>
      <section className="card row wrap" style={{ gap: 18, alignItems: 'flex-end' }}>
        <div className="field"><label htmlFor="s-m">Iscritta</label><select id="s-m" className="input" value={id} onChange={(e) => { setId(e.target.value); setExtra(0); }}>{members.map((x) => <option key={x.id} value={x.id}>{x.name || x.email}</option>)}</select></div>
        <div className="field"><label htmlFor="s-start">Inizio programma</label><input id="s-start" type="date" className="input" value={m.start_date || ''} onChange={(e) => save({ start_date: e.target.value || null })} /></div>
        <div className="field"><span className="label">Durata di ogni settimana</span><Chips options={DURATE.map((d) => d[0])} value={DURATE.find((d) => d[1] === dur)?.[0]} onChange={(l) => save({ week_duration_days: DURATE.find((d) => d[0] === l)[1] })} /></div>
        <div className="field"><span className="label">Settimane passate</span><Chips options={['Oscura', 'Lascia visibili']} value={m.past_mode === 'keep' ? 'Lascia visibili' : 'Oscura'} onChange={(l) => save({ past_mode: l === 'Oscura' ? 'hide' : 'keep' })} /></div>
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div className="small muted">{extra ? 'Anteprima: giorno' : 'Oggi è il giorno'}</div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{Math.max(day, 0)}</div>
          {extra > 0 && <button className="back small" style={{ color: 'var(--rose-dark)', fontWeight: 800 }} onClick={() => setExtra(0)}>Torna a oggi</button>}
        </div>
      </section>
      {!m.start_date && <div className="card cream">Imposta la data di inizio: da quel giorno parte il timer della Settimana 1.</div>}
      <div className="grid">
        {Array.from({ length: TOTAL_WEEKS }, (_, i) => {
          const w = weekStatus(i + 1, day, dur, m.past_mode);
          const [l, c] = LABEL[w.status];
          return (
            <article key={i} className="card stack" style={{ gap: 6, border: w.status === 'visibile' ? '2px solid var(--rose)' : undefined, opacity: w.status === 'oscurata' ? 0.55 : 1 }}>
              <div className="row between"><strong style={{ fontSize: 17 }}>Settimana {i + 1}</strong><span className={'badge ' + c}>{l}</span></div>
              <span className="small muted">Mese {Math.ceil((i + 1) / 4)} · Allenamenti A, B, C</span>
              <strong className="small">{w.status === 'visibile' ? `Si oscura tra ${w.daysLeft} ${w.daysLeft === 1 ? 'giorno' : 'giorni'}` : w.status === 'in_arrivo' ? `Si sblocca tra ${w.daysUntil} ${w.daysUntil === 1 ? 'giorno' : 'giorni'}` : `Giorni ${i * dur + 1}–${(i + 1) * dur}`}</strong>
              <div className="progress"><div style={{ width: (w.status === 'visibile' ? Math.round(w.progress * 100) : w.status === 'in_arrivo' ? 0 : 100) + '%' }} /></div>
            </article>
          );
        })}
      </div>
      {toast}
    </AdminLayout>
  );
}
