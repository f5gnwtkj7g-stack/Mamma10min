import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout, Chips, useToast } from '../../components/ui.jsx';
import { listPayments, listMembers, getReceiptSettings, saveReceiptSettings } from '../../lib/api';
import { euro } from '../Ricevuta.jsx';

const DAY = 864e5;
const d12 = (s) => new Date(String(s).slice(0, 10) + 'T12:00:00');
const it = (s) => d12(s).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const waTo = (phone, text) => { const d = (phone || '').replace(/[^\d]/g, '').replace(/^00/, ''); return 'https://wa.me/' + (d && d.length <= 10 ? '39' + d : d) + '?text=' + encodeURIComponent(text); };

// Grafico a barre semplice (una sola serie, un solo asse). Tocca o passa sopra una barra per il valore.
function Bars({ data, format, label }) {
  const [hot, setHot] = useState(null);
  const W = 640, H = 220, L = 44, R = 8, T = 22, B = 28;
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = niceStep(max / 4);
  const top = Math.ceil(max / step) * step;
  const bw = (W - L - R) / data.length;
  const y = (v) => T + (H - T - B) * (1 - v / top);
  const ticks = []; for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={label} style={{ display: 'block', overflow: 'visible' }} onMouseLeave={() => setHot(null)}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth="1" />
            <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{format(v, true)}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = L + i * bw + 2, w = Math.max(2, bw - 4), h = y(0) - y(d.value), r = Math.min(4, w / 2, h);
          const on = hot === i;
          return (
            <g key={d.key} onMouseEnter={() => setHot(i)} onClick={() => setHot(on ? null : i)} style={{ cursor: 'pointer' }}>
              <rect x={L + i * bw} y={T} width={bw} height={H - T - B} fill="transparent" />
              {d.value > 0 && <path d={`M${x},${y(0)} V${y(d.value) + r} Q${x},${y(d.value)} ${x + r},${y(d.value)} H${x + w - r} Q${x + w},${y(d.value)} ${x + w},${y(d.value) + r} V${y(0)} Z`} fill={on || hot === null ? 'var(--rose)' : '#C9A3AE'} />}
              <text x={x + w / 2} y={H - 9} textAnchor="middle" fontSize="11" fill={on ? 'var(--ink)' : 'var(--muted)'} fontWeight={on ? 800 : 500}>{d.label}</text>
              {on && <text x={Math.min(W - R - 4, Math.max(L + 4, x + w / 2))} y={y(d.value) - 7} textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--ink)">{format(d.value)}</text>}
            </g>
          );
        })}
        <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} stroke="var(--line-2)" strokeWidth="1" />
      </svg>
    </figure>
  );
}
function niceStep(x) { const p = 10 ** Math.floor(Math.log10(x || 1)); const n = x / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }

export default function Contabilita() {
  const [pays, setPays] = useState([]);
  const [members, setMembers] = useState([]);
  const [rec, setRec] = useState(null);
  const [showRec, setShowRec] = useState(false);
  const [f, setF] = useState('Tutte');
  const [toast, show] = useToast();
  useEffect(() => { listPayments().then(setPays); listMembers().then(setMembers); getReceiptSettings().then(setRec); }, []);

  const now = new Date();
  const todayS = now.toISOString().slice(0, 10);
  const valid = pays.filter((p) => !p.voided);

  // ultimi 12 mesi
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1); return { y: d.getFullYear(), m: d.getMonth() }; }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const key = (y, m) => y + '-' + String(m + 1).padStart(2, '0');
  const incassi = months.map(({ y, m }) => ({ key: key(y, m), label: MESI[m], value: valid.filter((p) => p.paid_at.startsWith(key(y, m))).reduce((t, p) => t + Number(p.amount), 0) }));
  // iscritte paganti: chi aveva un periodo pagato che copre la fine del mese (oggi, per il mese in corso)
  const attiveMese = months.map(({ y, m }, i) => {
    const ref = i === 11 ? todayS : new Date(y, m + 1, 0, 12).toISOString().slice(0, 10);
    const ids = new Set(valid.filter((p) => p.period_from <= ref && p.period_to >= ref).map((p) => p.member_id));
    return { key: key(y, m), label: MESI[m], value: ids.size };
  });

  const meseOra = key(now.getFullYear(), now.getMonth());
  const incMese = valid.filter((p) => p.paid_at.startsWith(meseOra)).reduce((t, p) => t + Number(p.amount), 0);
  const incAnno = valid.filter((p) => p.paid_at.startsWith(String(now.getFullYear()))).reduce((t, p) => t + Number(p.amount), 0);
  const giorni = (m) => Math.round((d12(m.paid_until) - d12(todayS)) / DAY);
  const conScadenza = members.filter((m) => m.paid_until && m.status !== 'disdetta');
  const attive = conScadenza.filter((m) => giorni(m) >= 0);
  const inScadenza = attive.filter((m) => giorni(m) <= 14).sort((a, b) => giorni(a) - giorni(b));
  const nonRinnovate = members.filter((m) => m.paid_until && giorni(m) < 0).sort((a, b) => giorni(b) - giorni(a));
  const daInviare = valid.filter((p) => !p.sent_at).length;

  const elenco = pays.filter((p) => f === 'Tutte' || (f === 'Da inviare' && !p.sent_at && !p.voided) || (f === 'Inviate' && p.sent_at && !p.voided) || (f === 'Annullate' && p.voided));

  const csv = () => {
    const rows = [['Numero', 'Data', 'Cliente', 'Email', 'Importo', 'Metodo', 'Dal', 'Al', 'Descrizione', 'Inviata', 'Annullata']]
      .concat(pays.map((p) => [p.number, p.paid_at, p.member_name, p.member_email, String(p.amount).replace('.', ','), p.method, p.period_from, p.period_to, p.description, p.sent_at ? 'sì' : 'no', p.voided ? 'sì' : 'no']));
    const text = rows.map((r) => r.map((c) => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(';')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv' })); a.download = 'ricevute-mamma10min.csv'; a.click();
  };
  const saveRec = async (e) => { e.preventDefault(); await saveReceiptSettings(rec); setShowRec(false); show('Intestazione salvata'); };

  return (
    <AdminLayout title="Contabilità" actions={<div className="row" style={{ gap: 8 }}><button className="btn btn-light btn-small" style={{ borderRadius: 14 }} onClick={csv}>Scarica Excel (CSV)</button><button className="btn btn-light btn-small" style={{ borderRadius: 14 }} onClick={() => setShowRec(!showRec)}>Intestazione ricevute</button></div>}>
      {showRec && rec && (
        <form className="card stack" onSubmit={saveRec}>
          <h2>Intestazione delle ricevute</h2>
          <div className="grid">
            <div className="field"><label htmlFor="r-name">Nome</label><input id="r-name" className="input" value={rec.name || ''} onChange={(e) => setRec({ ...rec, name: e.target.value })} /></div>
            <div className="field"><label htmlFor="r-addr">Indirizzo</label><input id="r-addr" className="input" value={rec.address || ''} onChange={(e) => setRec({ ...rec, address: e.target.value })} placeholder="Via…, Livigno (SO)" /></div>
            <div className="field"><label htmlFor="r-tax">Codice fiscale / Partita IVA</label><input id="r-tax" className="input" value={rec.tax_id || ''} onChange={(e) => setRec({ ...rec, tax_id: e.target.value })} placeholder="C.F. … · P.IVA …" /></div>
          </div>
          <div className="field"><label htmlFor="r-foot">Nota in fondo alla ricevuta</label><textarea id="r-foot" className="input" rows={2} value={rec.footer || ''} onChange={(e) => setRec({ ...rec, footer: e.target.value })} /></div>
          <div className="row"><button className="btn btn-primary btn-small">Salva</button><button type="button" className="btn btn-light btn-small" onClick={() => setShowRec(false)}>Chiudi</button></div>
        </form>
      )}

      <div className="kpis">
        {[['Incassato questo mese', euro(incMese)], ['Incassato nel ' + now.getFullYear(), euro(incAnno)], ['Iscritte in regola', attive.length], ['In scadenza (14 giorni)', inScadenza.length], ['Non hanno rinnovato', nonRinnovate.length], ['Ricevute da inviare', daInviare]].map(([l, v]) => (
          <div key={l} className="card"><div className="small muted">{l}</div><div style={{ fontSize: 26, fontWeight: 800 }}>{v}</div></div>
        ))}
      </div>

      <section className="card stack">
        <div className="row between"><h2 style={{ fontSize: 18 }}>Incassi per mese</h2><span className="small muted">ultimi 12 mesi</span></div>
        <Bars data={incassi} label="Incassi per mese negli ultimi 12 mesi" format={(v, axis) => (axis ? (v >= 1000 ? (v / 1000).toLocaleString('it-IT') + 'k' : String(v)) + ' €' : euro(v))} />
      </section>

      <section className="card stack">
        <div className="row between"><h2 style={{ fontSize: 18 }}>Iscritte paganti</h2><span className="small muted">a fine di ogni mese</span></div>
        <Bars data={attiveMese} label="Iscritte con abbonamento pagato, mese per mese" format={(v) => String(v)} />
      </section>

      <section className="card stack">
        <h2 style={{ fontSize: 18 }}>Piani in scadenza</h2>
        {inScadenza.length === 0 && <p className="small muted" style={{ margin: 0 }}>Nessun abbonamento scade nei prossimi 14 giorni.</p>}
        {inScadenza.map((m) => (
          <div key={m.id} className="row between wrap" style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
            <div><strong>{m.name || m.email}</strong><div className="small muted">scade il {it(m.paid_until)} · {giorni(m) === 0 ? 'oggi' : `tra ${giorni(m)} giorni`}</div></div>
            <div className="row" style={{ gap: 6 }}>
              <a className="btn btn-light btn-small" style={{ width: 'auto' }} target="_blank" rel="noreferrer" href={waTo(m.phone, `Ciao ${m.name?.split(' ')[0] || ''}! Il tuo abbonamento MAMMA 10 MIN. scade il ${it(m.paid_until)}. Vuoi rinnovarlo per continuare i tuoi 10 minuti? 💪`)}>Promemoria WhatsApp</a>
              <Link className="btn btn-primary btn-small" style={{ width: 'auto' }} to={'/console?paga=' + m.id}>€ Rinnovo</Link>
            </div>
          </div>
        ))}
      </section>

      <section className="card stack">
        <h2 style={{ fontSize: 18 }}>Chi non ha rinnovato</h2>
        {nonRinnovate.length === 0 && <p className="small muted" style={{ margin: 0 }}>Tutte in regola.</p>}
        {nonRinnovate.map((m) => (
          <div key={m.id} className="row between wrap" style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
            <div><strong>{m.name || m.email}</strong><div className="small" style={{ color: '#8C1D18', fontWeight: 700 }}>scaduto il {it(m.paid_until)} · da {-giorni(m)} giorni</div></div>
            <div className="row" style={{ gap: 6 }}>
              <a className="btn btn-light btn-small" style={{ width: 'auto' }} target="_blank" rel="noreferrer" href={waTo(m.phone, `Ciao ${m.name?.split(' ')[0] || ''}! Mi manchi ai tuoi 10 minuti 🌸 Se vuoi ripartire, ti riattivo l'abbonamento in un attimo.`)}>Scrivile</a>
              <Link className="btn btn-primary btn-small" style={{ width: 'auto' }} to={'/console?paga=' + m.id}>€ Rinnovo</Link>
            </div>
          </div>
        ))}
      </section>

      <section className="card stack">
        <div className="row between wrap"><h2 style={{ fontSize: 18 }}>Ricevute</h2><Chips options={['Tutte', 'Da inviare', 'Inviate', 'Annullate']} value={f} onChange={setF} /></div>
        <div className="table-wrap">
          <table style={{ minWidth: 640 }}>
            <thead><tr><th>N.</th><th>DATA</th><th>CLIENTE</th><th style={{ textAlign: 'right' }}>IMPORTO</th><th>STATO</th><th></th></tr></thead>
            <tbody>
              {elenco.map((p) => (
                <tr key={p.id} style={p.voided ? { opacity: 0.55 } : {}}>
                  <td><strong>{p.number}</strong></td>
                  <td className="small">{it(p.paid_at)}</td>
                  <td>{p.member_name || p.member_email}<div className="small muted">{p.method}</div></td>
                  <td style={{ textAlign: 'right', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{euro(p.amount)}</td>
                  <td>{p.voided ? <span className="badge grey">Annullata</span> : p.sent_at ? <span className="badge mint">Inviata</span> : <span className="badge cream">Da inviare</span>}</td>
                  <td><Link to={'/console/ricevuta/' + p.id} className="small" style={{ fontWeight: 800, padding: '10px 6px' }}>Apri</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {elenco.length === 0 && <p className="small muted" style={{ margin: 0 }}>Nessuna ricevuta.</p>}
        <p className="small muted" style={{ margin: 0, lineHeight: 1.45 }}>Per registrare un pagamento: Iscritte → «€ Pagamento» accanto al nome.</p>
      </section>
      {toast}
    </AdminLayout>
  );
}
