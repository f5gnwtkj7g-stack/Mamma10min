import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout, Chips, useToast } from '../../components/ui.jsx';
import { listMembers, listConsultations, createMember, saveMember } from '../../lib/api';
import { DEMO } from '../../lib/supabase';
import { currentWeek, TOTAL_WEEKS } from '../../lib/program';

const STATI = { attiva: ['Attiva', 'mint'], in_attesa: ['In attesa di pagamento', 'cream'], disdetta: ['Disdetta', 'grey'] };

export default function Iscritte() {
  const [members, setMembers] = useState([]);
  const [cons, setCons] = useState([]);
  const [f, setF] = useState('Tutte');
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState(null);
  const [toast, show] = useToast();
  const load = () => { listMembers().then(setMembers); listConsultations().then(setCons); };
  useEffect(load, []);

  const list = members.filter((m) => (f === 'Tutte' || (f === 'Attive' && m.status === 'attiva') || (f === 'In attesa' && m.status === 'in_attesa') || (f === 'Disdette' && m.status === 'disdetta'))
    && (!q || ((m.name || '') + m.email).toLowerCase().includes(q.toLowerCase())));

  const [err, setErr] = useState('');
  const NUOVA = { isNew: true, name: '', email: '', phone: '', plan: 'Personalizzato', status: 'in_attesa', price_label: '', stripe_price_id: '', start_date: '', week_duration_days: 7, notes: '' };
  const open = (m) => { setErr(''); setEdit({ ...m }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value });

  const saveEdit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const data = { ...edit, week_duration_days: Number(edit.week_duration_days) || 7 };
      if (edit.isNew) await createMember(data); else await saveMember(data);
      setEdit(null); load(); show(edit.isNew ? 'Nuova iscritta creata' : 'Iscritta aggiornata');
    } catch (x) { setErr(x.message || 'Non sono riuscita a salvare'); }
  };
  const lockEmail = edit && !edit.isNew && !edit.invited && !DEMO;

  return (
    <AdminLayout title="Iscritte" actions={<div className="row" style={{ gap: 8 }}><button className="btn btn-primary btn-small" style={{ borderRadius: 14 }} onClick={() => open(NUOVA)}>+ Nuova iscritta</button><Link to="/console/scheda" className="btn btn-light btn-small" style={{ borderRadius: 14 }}>+ Scheda rapida</Link></div>}>
      <div className="kpis">
        {[['Iscritte attive', members.filter((m) => m.status === 'attiva').length], ['In attesa di pagamento', members.filter((m) => m.status === 'in_attesa').length], ['Consulenze nuove', cons.filter((c) => c.status === 'nuova').length], ['Totale iscritte', members.length]].map(([l, v]) => (
          <div key={l} className="card"><div className="small muted">{l}</div><div style={{ fontSize: 28, fontWeight: 800 }}>{v}</div></div>
        ))}
      </div>

      {edit && (
        <form className="card stack" onSubmit={saveEdit}>
          <h2>{edit.isNew ? 'Nuova iscritta' : 'Modifica ' + (edit.name || edit.email)}</h2>
          <div className="grid">
            <div className="field"><label htmlFor="e-name">Nome e cognome</label><input id="e-name" className="input" value={edit.name || ''} onChange={set('name')} placeholder="Es. Giulia Rossi" required /></div>
            <div className="field"><label htmlFor="e-email">Email (quella con cui entrerà)</label><input id="e-email" type="email" className="input" value={edit.email || ''} onChange={set('email')} placeholder="nome@email.it" required disabled={lockEmail} />{lockEmail && <span className="small muted">È già entrata con questa email: non si può cambiare da qui.</span>}</div>
            <div className="field"><label htmlFor="e-phone">Telefono</label><input id="e-phone" type="tel" className="input" value={edit.phone || ''} onChange={set('phone')} placeholder="+39 …" /></div>
            <div className="field"><label htmlFor="e-plan">Piano</label><select id="e-plan" className="input" value={edit.plan || 'Personalizzato'} onChange={set('plan')}><option>Personalizzato</option><option>Base</option><option>Premium</option></select></div>
            <div className="field"><label htmlFor="e-status">Stato</label><select id="e-status" className="input" value={edit.status} onChange={set('status')}><option value="in_attesa">In attesa di pagamento</option><option value="attiva">Attiva</option><option value="disdetta">Disdetta</option></select></div>
            <div className="field"><label htmlFor="e-price">Prezzo concordato (lo vede la cliente)</label><input id="e-price" className="input" value={edit.price_label || ''} onChange={set('price_label')} placeholder="Es. 29 € al mese" /></div>
            <div className="field"><label htmlFor="e-start">Inizio programma</label><input id="e-start" type="date" className="input" value={edit.start_date || ''} onChange={set('start_date')} /></div>
            <div className="field"><label htmlFor="e-wd">Durata di ogni settimana (giorni)</label><input id="e-wd" type="number" min="1" max="31" className="input" value={edit.week_duration_days || 7} onChange={set('week_duration_days')} /></div>
            <div className="field"><label htmlFor="e-sp">Codice prezzo Stripe (facoltativo)</label><input id="e-sp" className="input" value={edit.stripe_price_id || ''} onChange={set('stripe_price_id')} placeholder="price_…" /></div>
          </div>
          <div className="field"><label htmlFor="e-notes">Note private (le vedi solo tu)</label><textarea id="e-notes" className="input" rows={3} value={edit.notes || ''} onChange={set('notes')} placeholder="Es. bimbo di 4 mesi, diastasi 2 dita, preferisce la sera" /></div>
          {edit.isNew && !DEMO && <p className="small muted" style={{ margin: 0 }}>Quando entrerà per la prima volta con questa email, troverà già piano, prezzo e programma che hai impostato qui.</p>}
          {err && <p className="small" role="alert" style={{ margin: 0, color: '#B3261E', fontWeight: 700 }}>{err}</p>}
          <div className="row"><button className="btn btn-primary btn-small">{edit.isNew ? 'Crea iscritta' : 'Salva'}</button><button type="button" className="btn btn-light btn-small" onClick={() => setEdit(null)}>Annulla</button></div>
        </form>
      )}

      <section className="card stack">
        <div className="row wrap">
          <label htmlFor="q" className="sr-only">Cerca un'iscritta</label>
          <input id="q" type="search" className="input" style={{ flex: '1 1 220px', width: 'auto' }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cerca per nome o email" />
          <Chips options={['Tutte', 'Attive', 'In attesa', 'Disdette']} value={f} onChange={setF} />
        </div>
        <div className="table-wrap">
          <table style={{ minWidth: 760 }}>
            <thead><tr><th>ISCRITTA</th><th>PIANO</th><th>STATO</th><th>PROGRAMMA</th><th>PREZZO</th><th></th></tr></thead>
            <tbody>
              {list.map((m) => {
                const cw = currentWeek(m);
                const [label, color] = STATI[m.status] || [m.status, 'grey'];
                return (
                  <tr key={m.id}>
                    <td><div className="row" style={{ gap: 10 }}><span className="initial" style={{ width: 36, height: 36 }}>{(m.name || m.email)[0].toUpperCase()}</span><div><strong>{m.name}</strong><div className="small muted">{m.email}</div>{m.invited && <span className="badge cream" style={{ marginTop: 4 }}>Creata da te · non ancora entrata</span>}</div></div></td>
                    <td>{m.plan || '—'}</td>
                    <td><span className={'badge ' + color}>{label}</span></td>
                    <td><strong>{cw.week ? `Settimana ${cw.week} di ${TOTAL_WEEKS}` : 'Non iniziato'}</strong><div className="progress" style={{ width: 120, marginTop: 5 }}><div style={{ width: Math.round((cw.week / TOTAL_WEEKS) * 100) + '%' }} /></div></td>
                    <td className="small">{m.price_label || '—'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="back small" style={{ padding: '10px 6px', fontWeight: 800 }} onClick={() => open(m)}>Modifica</button>
                      {!m.invited && <><Link to={'/console/settimane?m=' + m.id} className="small" style={{ fontWeight: 800, padding: '10px 6px' }}>Settimane</Link>
                      <Link to={'/console/messaggi?m=' + m.id} className="small" style={{ fontWeight: 800, padding: '10px 6px' }}>Chat</Link></>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <p className="muted small">Nessuna iscritta con questi filtri.</p>}
      </section>
      {toast}
    </AdminLayout>
  );
}
