import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AdminLayout, Chips, useToast } from '../../components/ui.jsx';
import { listMembers, listConsultations, createMember, saveMember, tempPassword, resetMemberPassword, createPayment } from '../../lib/api';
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
  const [params, setParams] = useSearchParams();

  const list = members.filter((m) => (f === 'Tutte' || (f === 'Attive' && m.status === 'attiva') || (f === 'In attesa' && m.status === 'in_attesa') || (f === 'Disdette' && m.status === 'disdetta'))
    && (!q || ((m.name || '') + m.email).toLowerCase().includes(q.toLowerCase())));

  const [err, setErr] = useState('');
  const [cred, setCred] = useState(null);   // credenziali appena create, da mandare alla cliente
  const [pay, setPay] = useState(null);     // pagamento da registrare
  const nav = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const credText = (c) => `Ciao ${c.name || ''}! Ecco come entrare in MAMMA 10 MIN.:\n${window.location.origin}\nEmail: ${c.email}\nPassword: ${c.password}\n\nDopo il primo accesso puoi cambiarla dal Profilo. A presto!`;
  const waTo = (phone, text) => { const d = (phone || '').replace(/[^\d]/g, '').replace(/^00/, ''); return 'https://wa.me/' + (d && d.length <= 10 ? '39' + d : d) + '?text=' + encodeURIComponent(text); };
  const newPassword = async (m) => {
    const pw = tempPassword();
    if (!window.confirm(`Creare una nuova password per ${m.name || m.email}?\nLa vecchia smetterà di funzionare.`)) return;
    try { await resetMemberPassword(m.id, pw); setCred({ ...m, password: pw, reset: true }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    catch (x) { show(x.message); }
  };
  const openPay = (m) => { setEdit(null); setPay({ m, amount: '', paid_at: today, method: 'Bonifico', months: 1, description: 'Abbonamento MAMMA 10 MIN. · piano ' + (m.plan || 'Personalizzato').toLowerCase() }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  useEffect(() => { const id = params.get('paga'); const m = id && members.find((x) => x.id === id); if (m) { openPay(m); setParams({}, { replace: true }); } }, [members]); // eslint-disable-line react-hooks/exhaustive-deps
  const savePay = async (e) => {
    e.preventDefault();
    try { const r = await createPayment(pay.m, pay); setPay(null); nav('/console/ricevuta/' + r.id); }
    catch (x) { show(x.message || 'Non sono riuscita a registrare il pagamento'); }
  };
  const NUOVA = () => ({ isNew: true, password: tempPassword(), name: '', email: '', phone: '', plan: 'Personalizzato', status: 'in_attesa', price_label: '', stripe_price_id: '', start_date: '', week_duration_days: 7, notes: '' });
  const open = (m) => { setErr(''); setEdit({ ...m }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value });

  const saveEdit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const data = { ...edit, week_duration_days: Number(edit.week_duration_days) || 7 };
      if (edit.isNew) { await createMember(data); setCred({ name: data.name, email: data.email.trim().toLowerCase(), phone: data.phone, password: data.password }); }
      else await saveMember(data);
      setEdit(null); load(); show(edit.isNew ? 'Nuova iscritta creata' : 'Iscritta aggiornata');
    } catch (x) { setErr(x.message || 'Non sono riuscita a salvare'); }
  };
  const lockEmail = edit && !edit.isNew && !edit.invited && !DEMO;

  return (
    <AdminLayout title="Iscritte" actions={<div className="row" style={{ gap: 8 }}><button className="btn btn-primary btn-small" style={{ borderRadius: 14 }} onClick={() => { setPay(null); setCred(null); open(NUOVA()); }}>+ Nuova iscritta</button><Link to="/console/scheda" className="btn btn-light btn-small" style={{ borderRadius: 14 }}>+ Scheda rapida</Link></div>}>
      <div className="kpis">
        {[['Iscritte attive', members.filter((m) => m.status === 'attiva').length], ['In attesa di pagamento', members.filter((m) => m.status === 'in_attesa').length], ['Consulenze nuove', cons.filter((c) => c.status === 'nuova').length], ['Totale iscritte', members.length]].map(([l, v]) => (
          <div key={l} className="card"><div className="small muted">{l}</div><div style={{ fontSize: 28, fontWeight: 800 }}>{v}</div></div>
        ))}
      </div>

      {cred && (
        <section className="card stack" style={{ border: '2px solid var(--rose)' }}>
          <h2>{cred.reset ? 'Nuova password per ' : 'Account pronto per '}{cred.name || cred.email}</h2>
          <div className="small" style={{ background: 'var(--bg)', borderRadius: 12, padding: '12px 14px', lineHeight: 1.6 }}>Email: <strong>{cred.email}</strong><br />Password: <strong style={{ letterSpacing: '0.04em' }}>{cred.password}</strong></div>
          <a className="btn btn-primary" href={waTo(cred.phone, credText(cred))} target="_blank" rel="noreferrer">Manda i dati su WhatsApp</a>
          <button className="btn btn-light" onClick={async () => { try { await navigator.clipboard.writeText(credText(cred)); show('Messaggio copiato'); } catch { show('Copia non riuscita'); } }}>Copia il messaggio</button>
          <button className="back small" style={{ alignSelf: 'flex-start' }} onClick={() => setCred(null)}>Chiudi</button>
        </section>
      )}

      {pay && (
        <form className="card stack" onSubmit={savePay}>
          <h2>Registra pagamento · {pay.m.name || pay.m.email}</h2>
          {pay.m.paid_until && <p className="small muted" style={{ margin: 0 }}>Ora è pagato fino al <strong>{new Date(pay.m.paid_until + 'T12:00:00').toLocaleDateString('it-IT')}</strong>: il nuovo periodo parte dal giorno dopo.</p>}
          <div className="grid">
            <div className="field"><label htmlFor="p-amount">Importo (€)</label><input id="p-amount" type="number" inputMode="decimal" min="0" step="0.01" className="input" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} placeholder="Es. 39" required /></div>
            <div className="field"><label htmlFor="p-date">Data del pagamento</label><input id="p-date" type="date" className="input" value={pay.paid_at} onChange={(e) => setPay({ ...pay, paid_at: e.target.value })} required /></div>
            <div className="field"><label htmlFor="p-method">Metodo</label><select id="p-method" className="input" value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}><option>Bonifico</option><option>Contanti</option><option>Satispay</option><option>PayPal</option><option>Carta</option><option>Altro</option></select></div>
            <div className="field"><label htmlFor="p-months">Mesi pagati</label><select id="p-months" className="input" value={pay.months} onChange={(e) => setPay({ ...pay, months: Number(e.target.value) })}>{[1, 2, 3, 4, 6, 12].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'mese' : 'mesi'}</option>)}</select></div>
          </div>
          <div className="field"><label htmlFor="p-desc">Descrizione sulla ricevuta</label><input id="p-desc" className="input" value={pay.description} onChange={(e) => setPay({ ...pay, description: e.target.value })} /></div>
          <div className="row"><button className="btn btn-primary btn-small">Registra e crea ricevuta</button><button type="button" className="btn btn-light btn-small" onClick={() => setPay(null)}>Annulla</button></div>
        </form>
      )}

      {edit && (
        <form className="card stack" onSubmit={saveEdit}>
          <h2>{edit.isNew ? 'Nuova iscritta' : 'Modifica ' + (edit.name || edit.email)}</h2>
          <div className="grid">
            <div className="field"><label htmlFor="e-name">Nome e cognome</label><input id="e-name" className="input" value={edit.name || ''} onChange={set('name')} placeholder="Es. Giulia Rossi" required /></div>
            <div className="field"><label htmlFor="e-email">Email (quella con cui entrerà)</label><input id="e-email" type="email" className="input" value={edit.email || ''} onChange={set('email')} placeholder="nome@email.it" required disabled={lockEmail} />{lockEmail && <span className="small muted">È già entrata con questa email: non si può cambiare da qui.</span>}</div>
            {edit.isNew && <div className="field"><label htmlFor="e-pw">Password provvisoria</label><div className="row" style={{ gap: 8 }}><input id="e-pw" className="input" style={{ flex: 1 }} value={edit.password} onChange={set('password')} minLength={8} required /><button type="button" className="btn btn-light btn-small" style={{ width: 'auto', flex: 'none' }} onClick={() => setEdit({ ...edit, password: tempPassword() })}>Nuova</button></div><span className="small muted">Gliela mandi tu su WhatsApp: poi potrà cambiarla.</span></div>}
            <div className="field"><label htmlFor="e-phone">Telefono (per WhatsApp)</label><input id="e-phone" type="tel" className="input" value={edit.phone || ''} onChange={set('phone')} placeholder="+39 …" /></div>
            <div className="field"><label htmlFor="e-plan">Piano</label><select id="e-plan" className="input" value={edit.plan || 'Personalizzato'} onChange={set('plan')}><option>Personalizzato</option><option>Base</option><option>Premium</option></select></div>
            <div className="field"><label htmlFor="e-status">Stato</label><select id="e-status" className="input" value={edit.status} onChange={set('status')}><option value="in_attesa">In attesa di pagamento</option><option value="attiva">Attiva</option><option value="disdetta">Disdetta</option></select></div>
            <div className="field"><label htmlFor="e-price">Prezzo concordato (lo vede la cliente)</label><input id="e-price" className="input" value={edit.price_label || ''} onChange={set('price_label')} placeholder="Es. 29 € al mese" /></div>
            <div className="field"><label htmlFor="e-start">Inizio programma</label><input id="e-start" type="date" className="input" value={edit.start_date || ''} onChange={set('start_date')} /></div>
            <div className="field"><label htmlFor="e-wd">Durata di ogni settimana (giorni)</label><input id="e-wd" type="number" min="1" max="31" className="input" value={edit.week_duration_days || 7} onChange={set('week_duration_days')} /></div>
            {!edit.isNew && <div className="field"><label htmlFor="e-paid">Pagato fino al</label><input id="e-paid" type="date" className="input" value={edit.paid_until || ''} onChange={set('paid_until')} /><span className="small muted">Si aggiorna da solo quando registri un pagamento.</span></div>}
            <div className="field"><label htmlFor="e-sp">Codice prezzo Stripe (facoltativo)</label><input id="e-sp" className="input" value={edit.stripe_price_id || ''} onChange={set('stripe_price_id')} placeholder="price_…" /></div>
          </div>
          <div className="field"><label htmlFor="e-notes">Note private (le vedi solo tu)</label><textarea id="e-notes" className="input" rows={3} value={edit.notes || ''} onChange={set('notes')} placeholder="Es. bimbo di 4 mesi, diastasi 2 dita, preferisce la sera" /></div>
          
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
          <table style={{ minWidth: 900 }}>
            <thead><tr><th>ISCRITTA</th><th>PIANO</th><th>STATO</th><th>PROGRAMMA</th><th>PAGATO FINO AL</th><th></th></tr></thead>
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
                    <td className="small">{m.paid_until ? (() => { const d = Math.round((new Date(m.paid_until + 'T12:00:00') - new Date()) / 864e5); return <><strong>{new Date(m.paid_until + 'T12:00:00').toLocaleDateString('it-IT')}</strong><div className={d < 0 ? '' : 'muted'} style={d < 0 ? { color: '#8C1D18', fontWeight: 700 } : {}}>{d < 0 ? `scaduto da ${-d} gg` : d <= 7 ? `scade tra ${d} gg` : m.price_label || ''}</div></>; })() : <span className="muted">{m.price_label || '—'}</span>}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="back small" style={{ padding: '10px 6px', fontWeight: 800 }} onClick={() => { setPay(null); open(m); }}>Modifica</button>
                      {!m.invited && <button className="back small" style={{ padding: '10px 6px', fontWeight: 800 }} onClick={() => openPay(m)}>€ Pagamento</button>}
                      {!m.invited && <button className="back small" style={{ padding: '10px 6px', fontWeight: 800 }} onClick={() => newPassword(m)}>Password</button>}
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
