import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../lib/auth';

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
const ICONS = {
  home: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></>,
  piano: <><rect x="4" y="4" width="16" height="17" rx="2" /><path d="M8 2v4M16 2v4M8 11h8M8 15h5" /></>,
  gruppo: <><circle cx="8" cy="9" r="3" /><circle cx="16" cy="9" r="3" /><path d="M2.5 19c.8-3 2.9-4.5 5.5-4.5s4.7 1.5 5.5 4.5" /><path d="M13.5 15c.8-.3 1.6-.5 2.5-.5 2.6 0 4.7 1.5 5.5 4.5" /></>,
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />,
  profilo: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  play: <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  check: <path d="m5 12 5 5 9-10" />,
  heart: <path d="M12 21s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 6c-2.2 4.6-9.2 9-9.2 9z" />,
  send: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7" /><path d="M18 14.5c2 .7 3.2 2.6 3.7 5.5" /></>,
  books: <><rect x="3" y="4" width="5" height="16" rx="1" /><rect x="10" y="4" width="5" height="16" rx="1" /><path d="m17 5 4 14" /></>,
  timer: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l3 2" /><path d="M9 2h6" /></>,
  plus: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 8v8M8 12h8" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  baby: <><circle cx="12" cy="6" r="3" /><path d="M5 21c0-5 3-8 7-8s7 3 7 8" /><path d="M9 16c1 1 2 1.5 3 1.5s2-.5 3-1.5" /></>,
  euro: <><path d="M17 6.5A6.5 6.5 0 1 0 17 17.5" /><path d="M4 10h9M4 14h9" /></>,
  flame: <path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.5-5 .2 1.6.9 2.6 2 3 0-3-.5-6 .5-9z" />
};
export function Icon({ name, size = 22, ...rest }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...P} {...rest}>{ICONS[name]}</svg>;
}

export function TabBar() {
  const tabs = [['/oggi', 'Oggi', 'home'], ['/piano', 'Piano', 'piano'], ['/gruppo', 'Gruppo', 'gruppo'], ['/chat', 'Chat', 'chat'], ['/profilo', 'Profilo', 'profilo']];
  return (
    <nav className="tabbar" aria-label="Menu principale">
      <div className="inner">
        {tabs.map(([to, label, icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name={icon} size={24} />{label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export function Watermark({ light = false }) {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 15000); return () => clearInterval(t); }, []);
  const now = new Date();
  const t = (user?.email || '') + ' · ' + now.toLocaleDateString('it-IT') + ' ' + now.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const shift = (i) => ({ transform: `translateX(${((tick + i) % 3 - 1) * 28}px) rotate(-18deg)` });
  if (light) return <div className="watermark light" aria-hidden="true"><span style={{ transform: `translate(${(tick % 3 - 1) * 40}px, ${(tick % 2) * 60 - 30}px)` }}>{t}</span></div>;
  return <div className="watermark" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} style={shift(i)}>{t}</span>)}</div>;
}

// Video dentro l'app, con il NOSTRO pulsante play (niente controlli di Drive)
export function VideoPlayer({ src, embed, title, onClose }) {
  const id = /\/file\/d\/([^/]+)/.exec(embed || '')?.[1];
  const direct = id ? `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t` : src;
  const [fallback, setFallback] = useState(false);
  const [playing, setPlaying] = useState(false);
  const ref = React.useRef(null);
  const toggle = () => { const v = ref.current; if (!v) return; if (v.paused) v.play().catch(() => {}); else v.pause(); };
  return (
    <div className="player protected" role="dialog" aria-label={'Video: ' + title} onClick={onClose}>
      <div className="frame" onClick={(e) => e.stopPropagation()}>
        {fallback && embed
          ? <><iframe src={embed} title={title} allow="autoplay; fullscreen" sandbox="allow-scripts allow-same-origin allow-presentation" /><div aria-hidden="true" style={{ position: 'absolute', top: 0, right: 0, width: 72, height: 72, zIndex: 4, background: '#000', transform: 'translateZ(0)' }} /></>
          : <>
              <video ref={ref} src={direct} autoPlay playsInline loop controls={false} controlsList="nodownload noplaybackrate noremoteplayback" disablePictureInPicture disableRemotePlayback
                onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFallback(true)} onContextMenu={(e) => e.preventDefault()} style={{ objectFit: 'contain' }} />
              <button onClick={toggle} aria-label={playing ? 'Pausa' : 'Play'} style={{ position: 'absolute', inset: 0, zIndex: 5, border: 0, cursor: 'pointer', background: playing ? 'transparent' : 'rgba(59,35,48,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {!playing && <span style={{ width: 72, height: 72, borderRadius: '50%', background: '#fff', color: 'var(--rose)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="play" size={30} /></span>}
              </button>
            </>}
      </div>
      <strong style={{ color: '#fff' }}>{title}</strong>
      <button className="btn btn-light btn-small" onClick={onClose}>Chiudi</button>
    </div>
  );
}

export function Chips({ options, value, onChange, multi = false, rose = false }) {
  const isOn = (o) => (multi ? value.includes(o) : value === o);
  const click = (o) => (multi ? onChange(isOn(o) ? value.filter((x) => x !== o) : [...value, o]) : onChange(o));
  return (
    <div className="chips">
      {options.map((o) => (
        <button key={o} type="button" className={'chip ' + (isOn(o) ? (rose ? 'on-rose' : 'on') : '')} aria-pressed={isOn(o)} onClick={() => click(o)}>{o}</button>
      ))}
    </div>
  );
}

export function Toast({ text, onDone }) {
  useEffect(() => { if (!text) return; const t = setTimeout(onDone, 2600); return () => clearTimeout(t); }, [text, onDone]);
  return text ? <div className="toast" role="status">{text}</div> : null;
}

export function useToast() {
  const [text, setText] = useState('');
  return [<Toast key="t" text={text} onDone={() => setText('')} />, setText];
}

export function AdminLayout({ title, eyebrow = 'Console', actions, children }) {
  const { user } = useAuth();
  const links = [['/console', 'Iscritte', 'users'], ['/console/consulenze', 'Consulenze', 'calendar'], ['/console/libreria', 'Libreria esercizi', 'books'], ['/console/settimane', 'Settimane e timer', 'timer'], ['/console/scheda', 'Crea scheda rapida', 'plus'], ['/console/messaggi', 'Messaggi', 'chat'], ['/console/contabilita', 'Contabilità', 'euro']];
  return (
    <div className="admin">
      <nav aria-label="Menu console">
        <div className="row">
          <img src="/img/logo.png" alt="Logo MAMMA 10 MIN." className="logo" />
          <div style={{ lineHeight: 1.2 }}><div style={{ fontWeight: 800 }}>MAMMA 10 MIN.</div><div className="small" style={{ color: '#EBD9E1' }}>Console amministratore</div></div>
        </div>
        <div className="row" style={{ background: 'var(--plum-2)', borderRadius: 14, padding: '10px 12px' }}>
          <img src="/img/patrizia.jpg" alt="" style={{ width: 34, height: 34, borderRadius: '50%' }} />
          <div style={{ flex: 1, lineHeight: 1.25 }}><div style={{ fontWeight: 800, fontSize: 14 }}>{user?.name || 'Patrizia'}</div><div className="small" style={{ color: '#F8DCE7' }}>Account master</div></div>
          <span className="badge pink">ADMIN</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {links.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'active' : '')}><Icon name={icon} size={20} />{label}</NavLink>
          ))}
        </div>
      </nav>
      <main>
        <header className="row between wrap" style={{ alignItems: 'flex-end' }}>
          <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1></div>
          {actions}
        </header>
        {children}
      </main>
    </div>
  );
}
