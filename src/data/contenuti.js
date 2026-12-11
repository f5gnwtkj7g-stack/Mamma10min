// Testi di Patrizia: modificali qui.

export const CONSIGLI = [
  {
    title: 'Partire è la parte più difficile. Sempre.',
    short: 'Sei stanca, lui ti chiama, il divano è lì. E il primo minuto pesa più di tutti gli altri 9.',
    full: 'Sei stanca, lui ti chiama, il divano è lì.\nE il primo minuto pesa più di tutti gli altri 9.\n\nAllora non pensare ai 10 minuti. Stendi il tappetino e fai solo il primo esercizio. Se dopo 1 minuto vuoi smettere, smetti.\nQuasi sempre vai avanti.\n\nSe hai partorito da poco, riparti dopo il via libera della ginecologa o dell’ostetrica.',
    url: 'https://www.instagram.com/share/BAb4Sm8WHg'
  },
  {
    title: 'Smetti di chiederti a che ora allenarti: chiediti dopo cosa.',
    short: 'Con un bambino piccolo l’orologio cambia ogni giorno, e l’orario che ti dai salta al primo imprevisto.',
    full: 'Con un bambino piccolo l’orologio cambia ogni giorno, e l’orario che ti dai salta al primo imprevisto.\n\nMa ci sono gesti che fai tutti i giorni, a qualsiasi ora arrivino: il bagnetto, il pasto, il rientro dal parco.\n\nAttacca lì i tuoi 10 minuti.\nSe oggi il bagnetto è alle 5, ti alleni alle 5. Se è alle 7, alle 7.\n\nNon devi ricordarti niente: è il bagnetto che ti ricorda di allenarti.',
    url: 'https://www.instagram.com/share/_4wNmst5w'
  },
  {
    title: 'Non deve essere tutto perfetto.',
    short: 'Sui social vediamo allenamenti perfetti, tappetini ordinati e sessioni senza interruzioni… Poi c’è la vita reale!',
    full: 'Sui social vediamo allenamenti perfetti, tappetini ordinati e sessioni senza interruzioni…\n\nPoi c’è la vita reale! Bambini che ti saltano addosso, pause improvvise, qualcuno che decide di usarti come cavallo e programmi che saltano continuamente.\n\nMa sapete una cosa? Non deve essere tutto perfetto per fare qualcosa di buono per noi stesse.\n\nAnche 10 minuti, tra mille interruzioni, sono un piccolo passo per te!',
    url: 'https://www.instagram.com/share/BAUwuQcOQ4'
  }
];

export const ALLENAMENTI_VELOCI = [
  { cat: 'Elastico', title: '5 esercizi con elastico', meta: '10 minuti ON · ti serve solo un elastico', url: 'https://www.instagram.com/share/BAU8LV0HqB' },
  { cat: 'Gambe', title: 'Interno coscia in 6 esercizi', meta: 'Provalo oggi, anche con il tuo bimbo accanto sul tappetino', url: 'https://www.instagram.com/share/_kfa3FtDp' }
];

// Allenamento guidato con timer e versione "bimbo in braccio"
export const ALLENAMENTO_GUIDATO = {
  title: 'Total body sul tappetino',
  tag: 'Total body',
  intro: 'Scaldati 1 minuto, poi fai ogni esercizio per il tempo indicato. Riposa 15 secondi tra uno e l’altro.',
  ex: [
    { name: 'Riscaldamento', tip: 'Marcia sul posto e braccia', sec: 60, bn: 'Marcia con bimbo in braccio', bt: 'Tienilo vicino al petto, passi morbidi' },
    { name: 'Squat', tip: 'Schiena dritta, peso sui talloni', sec: 90, bn: 'Squat con bimbo in braccio', bt: 'Stretto al petto, scendi piano' },
    { name: 'Ponte glutei', tip: 'Spingi coi talloni, stringi i glutei', sec: 90, bn: 'Ponte con bimbo sulla pancia', bt: 'Tienilo con le mani, sali lentamente' },
    { name: 'Plank sulle ginocchia', tip: 'Ombelico verso la colonna', sec: 60, bn: 'Plank sopra al bimbo', bt: 'Lui sdraiato sotto di te: un bacio a ogni discesa' },
    { name: 'Affondi alternati', tip: 'Ginocchio sopra la caviglia', sec: 90, bn: 'Affondi indietro con bimbo in braccio', bt: 'Passo indietro, schiena dritta' },
    { name: 'Stretching finale', tip: 'Respira lentamente', sec: 90, bn: 'Stretching con bimbo in grembo', bt: 'Respirate insieme' }
  ]
};

export const FASI_POSTPARTO = [
  { tag: 'Fase 1 · 0–6 settimane', title: 'Respiro e pavimento pelvico', text: 'Respirazione, attivazione dolce del core profondo e brevi camminate. Si parte solo dopo il via libera della ginecologa o dell’ostetrica.' },
  { tag: 'Fase 2 · 6–12 settimane', title: 'Core profondo e postura', text: 'Esercizi a terra per addome e schiena, ponte glutei, mobilità. Niente salti e niente crunch.' },
  { tag: 'Fase 3 · 3–6 mesi', title: 'Forza e tono', text: 'Squat, affondi, plank sulle ginocchia ed elastico. Si aumenta piano il ritmo.' },
  { tag: 'Fase 4 · dopo i 6 mesi', title: 'I tuoi 10 minuti completi', text: 'EMOM, AMRAP e circuiti del programma, con le varianti per il ginocchio quando servono.' }
];

export const DIASTASI_PASSI = [
  'Sdraiati sulla schiena con le ginocchia piegate e i piedi appoggiati a terra.',
  'Appoggia le dita in orizzontale sulla linea al centro della pancia, appena sopra l’ombelico.',
  'Solleva piano la testa e le spalle, come per un piccolo crunch, e senti con le dita lo spazio tra i muscoli.',
  'Quante dita entrano nello spazio?'
];

export const DIRETTA = { giorno: 'Mercoledì', ora: '21:00', descrizione: '10 minuti insieme, poi domande libere' };

export const POST_GRUPPO = [
  { id: 'p1', name: 'Sara', when: '2 ore fa', text: 'Giorno 5 fatto durante il pisolino. Interrotta due volte, ma finito!', n: 14 },
  { id: 'p2', name: 'Elena', when: 'Ieri', text: 'Prima volta che arrivo a 3 giorni di fila da quando è nata la piccola.', n: 22 },
  { id: 'p3', name: 'Marta', when: 'Ieri', text: 'Il trucco del dopo-bagnetto funziona davvero.', n: 9 }
];

export const ABITUDINI = ['Dopo il bagnetto', 'Dopo la pappa', 'Dopo il parco', 'Quando dorme'];
