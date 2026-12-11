import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout, Chips, useToast } from '../../components/ui.jsx';
import { listMembers, listConsultations, updateProfile } from '../../lib/api';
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

  const saveEdit = async (e) => {
    e.preventDefault();
    const { id, plan, status, price_label, stripe_price_id, start_date } = edit;
    await updateProfile(id, { plan, status, price_label, stripe_price_id, start_date: start_date || null });
    setEdit(null); load(); show('Iscritta aggiornata');
  };

  return (
    <AdminLayout title="Iscritte" actions={<Link to="/console/scheda" className="btn btn-primary btn-small" style={{ borderRadius: 14 }}>+ Crea scheda rapida</Link>}>
      <div className="kpis">
        {[['Iscritte attive', members.filter((m) => m.status === 'attiva').length], ['In attesa di pagamento', members.filter((m) => m.status === 'in_attesa').length], ['Consulenze nuove', cons.filter((c) => c.status === 'nuova').length], ['Totale iscritte', members.length]].map(([l, v]) => (
          <div key={l} className="card"><div className="small muted">{l}</div><div style={{ fontSize: 28, fontWeight: 800 }}>{v}</div></div>
        ))}
      </div>

      {edit && (
        <form className="card stack" onSubmit={saveEdit}>
          <h2>Modifica {edit.name || edit.email}</h2>
          <div className="grid">
            <div className="field"><label htmlFor="e-plan">Piano</label><select id="e-plan" className="input" value={edit.plan || ''} onChange={(e) => setEdit({ ...edit, plan: e.target.value })}><option>Personalizzato</option><option>Base</option><option>Premium</option></select></div>
            <div className="field"><label htmlFor="e-status">Stato</label><select id="e-status" className="input" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}><option value="in_attesa">In attesa di pagamento</option><option value="attiva">Attiva</option><option value="disdetta">Disdetta</option></select></div>
            <div className="field"><label htmlFor="e-price">Prezzo concordato (testo per la cliente)</label><input id="e-price" className="input" value={edit.price_label || ''} onChange={(e) => setEdit({ ...edit, price_label: e.target.value })} placeholder="Es. 29 € al mese" /></div>
            <div className="field"><label htmlFor="e-sp">Codice prezzo Stripe (price_…)</label><input id="e-sp" className="input" value={edit.stripe_price_id || ''} onChange={(e) => setEdit({ ...edit, stripe_price_id: e.target.value })} placeholder="price_123…" /></div>
            <div className="field"><label htmlFor="e-start">Inizio programma</label><input id="e-start" type="date" className="input" value={edit.start_date || ''} onChange={(e) => setEdit({ ...edit, start_date: e.target.value })} /></div>
          </div>
          <div className="row"><button className="btn btn-primary btn-small">Salva</button><button type="button" className="btn btn-light btn-small" onClick={() => setEdit(null)}>Annulla</button></div>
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
                    <td><div className="row" style={{ gap: 10 }}><span className="initial" style={{ width: 36, height: 36 }}>{(m.name || m.email)[0].toUpperCase()}</span><div><strong>{m.name}</strong><div className="small muted">{m.email}</div></div></div></td>
                    <td>{m.plan || '—'}</td>
                    <td><span className={'badge ' + color}>{label}</span></td>
                    <td><strong>{cw.week ? `Settimana ${cw.week} di ${TOTAL_WEEKS}` : 'Non iniziato'}</strong><div className="progress" style={{ width: 120, marginTop: 5 }}><div style={{ width: Math.round((cw.week / TOTAL_WEEKS) * 100) + '%' }} /></div></td>
                    <td className="small">{m.price_label || '—'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="back small" style={{ padding: '10px 6px', fontWeight: 800 }} onClick={() => setEdit(m)}>Modifica</button>
                      <Link to={'/console/settimane?m=' + m.id} className="small" style={{ fontWeight: 800, padding: '10px 6px' }}>Settimane</Link>
                      <Link to={'/console/messaggi?m=' + m.id} className="small" style={{ fontWeight: 800, padding: '10px 6px' }}>Chat</Link>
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
