import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Chips, TabBar } from '../components/ui.jsx';
import { FASI_POSTPARTO, DIASTASI_PASSI } from '../data/contenuti';

const ETA = ['0–6 settimane', '6–12 settimane', '3–6 mesi', 'Più di 6 mesi'];

export default function Percorsi() {
  const [age, setAge] = useState(ETA[1]);
  const [step, setStep] = useState(0);
  const [res, setRes] = useState(null);
  const cur = ETA.indexOf(age);
  return (
    <div className="app">
      <div className="page">
        <Link to="/oggi" className="back">← Oggi</Link>
        <h1>Percorsi dopo il parto</h1>
        <p style={{ margin: 0, lineHeight: 1.5 }}>Il tuo corpo ha i suoi tempi. Scegli quanti mesi ha il tuo bimbo e ti mostro la fase giusta.</p>
        <Chips options={ETA} value={age} onChange={setAge} />
        {FASI_POSTPARTO.map((f, i) => (
          <article key={f.tag} className="card stack" style={{ gap: 6, border: i === cur ? '2px solid var(--rose)' : undefined, opacity: i === cur ? 1 : 0.8 }}>
            <div className="row between"><span className="eyebrow">{f.tag}</span>{i === cur && <span className="badge" style={{ background: 'var(--rose)', color: '#fff' }}>LA TUA FASE</span>}</div>
            <strong style={{ fontSize: 17 }}>{f.title}</strong>
            <span className="small" style={{ lineHeight: 1.45 }}>{f.text}</span>
          </article>
        ))}
        <section className="card stack">
          <h2>Check della diastasi</h2>
          <span className="small muted">Passo {step + 1} di {DIASTASI_PASSI.length}</span>
          <p style={{ margin: 0, lineHeight: 1.5 }}>{DIASTASI_PASSI[step]}</p>
          {step === DIASTASI_PASSI.length - 1 && res === null && <div className="stack">
            <button className="btn btn-light" style={{ textAlign: 'left', fontSize: 15 }} onClick={() => setRes('small')}>Meno di 2 dita</button>
            <button className="btn btn-light" style={{ textAlign: 'left', fontSize: 15 }} onClick={() => setRes('big')}>2 dita o più</button>
          </div>}
          {res && <div className="card cream small" style={{ lineHeight: 1.5 }}>{res === 'small' ? 'Bene: puoi seguire la tua fase normalmente. Ripeti il check ogni tanto.' : 'Meglio verificare: fatti controllare dalla tua ostetrica o da una fisioterapista. Intanto segui la Fase 2 ed evita crunch e plank completi.'}</div>}
          <div className="row">
            {step < DIASTASI_PASSI.length - 1 && <button className="btn btn-primary btn-small" onClick={() => setStep(step + 1)}>Avanti</button>}
            <button className="back" style={{ color: 'var(--rose-dark)', fontWeight: 800 }} onClick={() => { setStep(0); setRes(null); }}>Ricomincia</button>
          </div>
          <span className="small muted" style={{ lineHeight: 1.45 }}>È solo un'autovalutazione indicativa, non una diagnosi. Per un controllo vero rivolgiti alla tua ostetrica, al medico o a una fisioterapista del pavimento pelvico.</span>
        </section>
      </div>
      <TabBar />
    </div>
  );
}
