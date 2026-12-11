import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/ui.jsx';

export default function Benvenuta() {
  return (
    <div className="app" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
      <img src="/img/benvenuta.jpg" alt="Angolo fitness con giochi per bambini e il cartello Workout for me, energy for them" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(248,241,243,0.92) 0%, rgba(248,241,243,0) 30%, rgba(248,241,243,0) 36%, rgba(248,241,243,0.94) 52%, #F8F1F3 100%)' }} />
      <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', padding: '40px 24px 32px' }}>
        <img src="/img/logo.png" alt="Logo MAMMA 10 MIN. fitness coach" style={{ alignSelf: 'center', width: 132, height: 132, borderRadius: '50%', boxShadow: '0 8px 24px rgba(59,35,48,0.18)' }} />
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="eyebrow">Con Patrizia Trameri</span>
          <h1 style={{ fontSize: 36, lineHeight: 1.04 }}>Non hai un'ora? Ti bastano <span style={{ color: 'var(--rose)' }}>10 minuti.</span></h1>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: 'var(--ink-2)' }}>Sul tappetino, con il tuo bimbo accanto. Nuove schede e video ogni settimana.</p>
          <div className="card row" style={{ alignItems: 'flex-start', padding: '12px 14px' }}>
            <Icon name="heart" stroke="var(--rose)" style={{ flex: 'none', marginTop: 1 }} />
            <div className="stack" style={{ gap: 2 }}>
              <strong style={{ fontSize: 14 }}>I prezzi sono personalizzati in base alle tue esigenze.</strong>
              <span className="small muted" style={{ lineHeight: 1.45 }}>Prenota una consulenza gratuita: riceverai un preventivo su misura per i tuoi tempi e i tuoi obiettivi.</span>
            </div>
          </div>
          <Link to="/consulenza" className="btn btn-primary">Prenota una consulenza gratuita</Link>
          <Link to="/accesso" className="btn btn-light" style={{ fontSize: 16, padding: 14 }}>Ho già un account</Link>
        </div>
      </div>
    </div>
  );
}
