import React, { useEffect, useState } from 'react';
import { AdminLayout, Chips } from '../../components/ui.jsx';
import { listConsultations, setConsultationStatus } from '../../lib/api';

const STATI = ['nuova', 'contattata', 'fatta', 'iscritta'];

export default function Consulenze() {
  const [list, setList] = useState([]);
  const load = () => listConsultations().then(setList);
  useEffect(() => { load(); }, []);
  const set = async (id, s) => { await setConsultationStatus(id, s); load(); };
  return (
    <AdminLayout title="Consulenze richieste">
      <p className="muted" style={{ margin: 0 }}>Le richieste arrivate dal pulsante «Prenota una consulenza gratuita». Dopo la consulenza, l'iscritta entra con la sua email e tu imposti piano e prezzo in «Iscritte».</p>
      {list.length === 0 && <p className="muted">Ancora nessuna richiesta.</p>}
      <div className="grid">
        {list.map((c) => (
          <article key={c.id} className="card stack">
            <div className="row between"><strong style={{ fontSize: 17 }}>{c.name}</strong><span className={'badge ' + (c.status === 'nuova' ? 'pink' : 'grey')}>{c.status}</span></div>
            <span className="small"><a href={'mailto:' + c.email}>{c.email}</a>{c.phone ? ' · ' : ''}{c.phone && <a href={'tel:' + c.phone}>{c.phone}</a>}</span>
            <span className="small"><strong>Tempo:</strong> {c.time_per_day} · {c.days_per_week}</span>
            <span className="small"><strong>Obiettivi:</strong> {(c.goals || []).join(', ')}</span>
            <span className="small"><strong>Preferisce:</strong> {c.mode}</span>
            {c.notes && <span className="small muted">“{c.notes}”</span>}
            <Chips options={STATI} value={c.status} onChange={(s) => set(c.id, s)} />
          </article>
        ))}
      </div>
    </AdminLayout>
  );
}
