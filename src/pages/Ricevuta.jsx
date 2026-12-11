import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { getPayment, getReceiptSettings, markPaymentSent, voidPayment, listMembers } from '../lib/api';
import { useToast } from '../components/ui.jsx';

export const euro = (n) => Number(n || 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
export const dataIt = (d) => (d ? new Date(String(d).slice(0, 10) + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : '—');

// testo della ricevuta, per WhatsApp / email
function testo(r, s) {
  return [
    `Ricevuta n. ${r.number} — ${s.name || 'MAMMA 10 MIN.'}`,
    `Ricevuto da: ${r.member_name || r.member_email}`,
    `Importo: ${euro(r.amount)} (${r.method || '—'}) il ${dataIt(r.paid_at)}`,
    `Per: ${r.description || 'Abbonamento MAMMA 10 MIN.'}`,
    `Periodo: dal ${dataIt(r.period_from)} al ${dataIt(r.period_to)}`,
    '',
    'La trovi anche nell’app, in Profilo → Le mie ricevute.',
    s.footer || ''
  ].join('\n');
}

export default function Ricevuta() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [r, setR] = useState(undefined);
  const [s, setS] = useState({});
  const [phone, setPhone] = useState('');
  const [toast, show] = useToast();

  const load = () => getPayment(id).then(setR);
  useEffect(() => { load(); getReceiptSettings().then(setS); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (isAdmin && r?.member_id) listMembers().then((ms) => setPhone((ms.find((m) => m.id === r.member_id)?.phone || '').replace(/[^\d]/g, ''))); }, [isAdmin, r?.member_id]);
  // solo questa pagina si può stampare / salvare in PDF
  useEffect(() => { document.body.classList.add('printable'); return () => document.body.classList.remove('printable'); }, []);

  if (r === undefined) return <div className="app"><div className="page no-tabs muted">Caricamento…</div></div>;
  if (!r) return <div className="app"><div className="page no-tabs"><Link to={isAdmin ? '/console/contabilita' : '/profilo'} className="back">← Indietro</Link><p>Ricevuta non trovata.</p></div></div>;

  const sent = async (how) => { await markPaymentSent(r.id); load(); show('Ricevuta segnata come inviata' + (how ? ' (' + how + ')' : '')); };
  const t = testo(r, s);
  const wa = 'https://wa.me/' + (phone ? (phone.replace(/^00/, '').length <= 10 ? '39' + phone : phone.replace(/^00/, '')) : '') + '?text=' + encodeURIComponent(t);
  const mail = 'mailto:' + encodeURIComponent(r.member_email || '') + '?subject=' + encodeURIComponent('Ricevuta n. ' + r.number + ' — MAMMA 10 MIN.') + '&body=' + encodeURIComponent(t);
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: 'Ricevuta n. ' + r.number, text: t }); sent('condivisa'); }
      else { await navigator.clipboard.writeText(t); show('Testo copiato'); }
    } catch { /* annullato */ }
  };
  const annulla = async () => {
    if (!window.confirm('Annullare la ricevuta n. ' + r.number + '? Resterà nell’archivio come annullata. La scadenza dell’abbonamento non cambia: se serve, correggila dalla scheda dell’iscritta.')) return;
    await voidPayment(r.id); load(); show('Ricevuta annullata');
  };

  return (
    <div className="app">
      <div className="page no-tabs" style={{ maxWidth: 560, margin: '0 auto' }}>
        <Link to={isAdmin ? '/console/contabilita' : '/profilo'} className="back">← {isAdmin ? 'Contabilità' : 'Profilo'}</Link>

        <article className="receipt" aria-label={'Ricevuta numero ' + r.number}>
          <div className="r-head">
            <div className="row" style={{ gap: 10 }}>
              <img src="/img/logo.png" alt="" style={{ width: 52, height: 52, borderRadius: '50%' }} />
              <div style={{ lineHeight: 1.3 }}>
                <strong>{s.name || 'MAMMA 10 MIN.'}</strong>
                {s.address && <div className="small">{s.address}</div>}
                {s.tax_id && <div className="small">{s.tax_id}</div>}
              </div>
            </div>
            <div style={{ textAlign: 'right', lineHeight: 1.3 }}>
              <div className="eyebrow">Ricevuta</div>
              <strong style={{ fontSize: 18 }}>n. {r.number}</strong>
              <div className="small">{dataIt(r.paid_at)}</div>
            </div>
          </div>
          {r.voided && <span className="r-void">ANNULLATA</span>}
          <div>
            <div className="r-row"><span>Ricevuto da</span><strong>{r.member_name || '—'}</strong></div>
            <div className="r-row"><span>Email</span><span>{r.member_email || '—'}</span></div>
            <div className="r-row"><span>Descrizione</span><span style={{ textAlign: 'right' }}>{r.description || 'Abbonamento MAMMA 10 MIN.'}</span></div>
            <div className="r-row"><span>Periodo</span><span style={{ textAlign: 'right' }}>dal {dataIt(r.period_from)}<br />al {dataIt(r.period_to)}</span></div>
            <div className="r-row"><span>Metodo di pagamento</span><span>{r.method || '—'}</span></div>
          </div>
          <div className="r-total"><span>Totale pagato</span><span>{euro(r.amount)}</span></div>
          {s.footer && <p className="small" style={{ margin: 0, lineHeight: 1.5, color: '#7A6670' }}>{s.footer}</p>}
        </article>

        {isAdmin && !r.voided && (
          <section className="card stack">
            <div className="row between"><strong>Invia alla cliente</strong>{r.sent_at ? <span className="badge mint">Inviata il {dataIt(r.sent_at)}</span> : <span className="badge cream">Non ancora inviata</span>}</div>
            <a className="btn btn-primary" href={wa} target="_blank" rel="noreferrer" onClick={() => sent('WhatsApp')}>Invia su WhatsApp</a>
            <a className="btn btn-light" href={mail} onClick={() => sent('email')}>Invia per email</a>
            <button className="btn btn-light" onClick={share}>Condividi…</button>
            <button className="btn btn-light" onClick={() => window.print()}>Salva PDF / Stampa</button>
            {!r.sent_at && <button className="back small" style={{ alignSelf: 'flex-start' }} onClick={() => sent('')}>Segna come inviata senza inviarla</button>}
            <p className="small muted" style={{ margin: 0, lineHeight: 1.45 }}>Una volta inviata, la cliente la trova anche nell’app in Profilo → Le mie ricevute.</p>
            <button className="back small" style={{ alignSelf: 'flex-start', color: '#8C1D18' }} onClick={annulla}>Annulla questa ricevuta</button>
          </section>
        )}
        {!isAdmin && <button className="btn btn-light" onClick={() => window.print()}>Salva PDF / Stampa</button>}
      </div>
      {toast}
    </div>
  );
}
