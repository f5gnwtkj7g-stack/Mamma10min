// Protezione dei contenuti (schede e video).
// NOTA ONESTA: nessun sito o web app può bloccare al 100% gli screenshot del telefono
// (e nessuno può impedire di fotografare lo schermo con un altro telefono).
// Qui facciamo tutto quello che il browser permette:
//  - niente copia, niente selezione, niente menu "salva immagine/video"
//  - niente stampa / salva come PDF
//  - le schede si oscurano quando l'app va in secondo piano o si cambia finestra
//    (così non compaiono nell'anteprima delle app aperte né nelle registrazioni dello schermo da computer)
//  - tasto Stamp/PrintScreen e scorciatoie di screenshot su computer: la pagina si oscura
//  - filigrana con email, data e ora che si sposta: se una scheda gira, si sa di chi è

let installed = false;

export function installProtection() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const body = document.body;
  const shield = (on) => body.classList.toggle('shield', on);

  // niente menu "salva" / copia / trascina sulle aree protette
  const inProtected = (e) => e.target instanceof Element && e.target.closest('.protected');
  document.addEventListener('contextmenu', (e) => { if (inProtected(e) || e.target?.tagName === 'VIDEO') e.preventDefault(); });
  document.addEventListener('copy', (e) => { if (inProtected(e)) { e.preventDefault(); e.clipboardData?.setData('text/plain', 'Contenuto riservato alle abbonate MAMMA 10 MIN.'); } });
  document.addEventListener('cut', (e) => { if (inProtected(e)) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (inProtected(e) || e.target?.tagName === 'IMG' || e.target?.tagName === 'VIDEO') e.preventDefault(); });
  document.addEventListener('selectstart', (e) => { if (inProtected(e)) e.preventDefault(); });

  // app in secondo piano / cambio finestra → oscura
  document.addEventListener('visibilitychange', () => shield(document.hidden));
  // (se il focus passa al video incorporato non è un cambio di app: non oscurare)
  window.addEventListener('blur', () => setTimeout(() => { if (document.activeElement?.tagName !== 'IFRAME') shield(true); }, 0));
  window.addEventListener('focus', () => shield(false));
  window.addEventListener('pagehide', () => shield(true));

  // screenshot da computer (Stamp, Cmd+Shift+3/4/5, Win+Shift+S) e stampa (Ctrl/Cmd+P, Ctrl/Cmd+S)
  window.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase();
    const shot = k === 'printscreen' || (e.metaKey && e.shiftKey && ['3', '4', '5', 's'].includes(k)) || (e.shiftKey && (e.metaKey || e.ctrlKey) && k === 's');
    const print = (e.ctrlKey || e.metaKey) && (k === 'p' || k === 's') && !document.body.classList.contains('printable');
    if (shot || print) {
      e.preventDefault();
      shield(true);
      try { navigator.clipboard?.writeText(''); } catch { /* ignorato */ }
      setTimeout(() => shield(false), 1500);
    }
  });
  window.addEventListener('keyup', (e) => { if ((e.key || '').toLowerCase() === 'printscreen') { shield(true); try { navigator.clipboard?.writeText(''); } catch { /* */ } setTimeout(() => shield(false), 1500); } });
  window.addEventListener('beforeprint', () => { if (!document.body.classList.contains('printable')) shield(true); });
  window.addEventListener('afterprint', () => shield(false));
}

// Da un link di Google Drive ricava l'anteprima da mostrare DENTRO l'app
export function driveEmbed(url) {
  const m = /drive\.google\.com\/file\/d\/([^/]+)/.exec(url || '');
  return m ? `https://drive.google.com/file/d/${m[1]}/preview` : '';
}
