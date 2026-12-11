# MAMMA 10 MIN. fitness coach – l'app

App per mamme: allenamenti da 10 minuti, programma di 4 mesi con settimane che si sbloccano a tempo, video protetti, chat con Patrizia, gruppo e sfide, consulenza gratuita, abbonamento con Stripe e Console amministratore.

---

## 1. Provala subito (MODALITÀ PROVA)

Appena la apri, l'app funziona **senza configurare niente**: usa dati finti salvati solo nel browser di chi la usa.

In alto c'è una barra gialla:
- **entra come cliente** → vedi l'app come la vede Giulia (cliente di prova)
- **entra come Patrizia** → apri la Console amministratore
- **azzera** → cancella i dati di prova e ricomincia

---

## 2. Come caricarla (Emergent o Bolt)

Ti serve un account **GitHub** (gratuito). È come una "cartella online" da cui Emergent e Bolt prendono il codice.
I passi 2–4 sono più facili **da computer**.

1. Vai su **github.com** → *Sign up* e crea l'account.
2. In alto a destra **+** → **New repository**.
   Nome: `mamma10min` · scegli **Private** · clicca **Create repository**.
3. Nella pagina che si apre clicca **uploading an existing file**.
   Apri lo zip sul computer e **trascina tutto il contenuto** della cartella `mamma10min` (le cartelle `src`, `public`, `supabase` e tutti i file) nella pagina.
   In basso clicca **Commit changes**.
4. **Emergent:** profilo → **Connect GitHub** → autorizza. Poi inizia un nuovo task, scegli il repository `mamma10min` e incolla il prompt qui sotto.
   **Bolt:** dalla pagina iniziale scegli l'importazione da GitHub, collega l'account e scegli `mamma10min`, poi incolla il prompt qui sotto.

### Prompt da incollare la prima volta

> Questo è un progetto Vite + React già pronto (app "MAMMA 10 MIN. fitness coach"). Installa le dipendenze con npm install e avvialo con npm run dev. Non riscrivere il progetto e non cambiare grafica, testi o struttura: leggi il file LEGGIMI.md. Per ora deve funzionare in modalità prova, senza Supabase. Mostrami l'anteprima.

### Prompt per le modifiche successive
Scrivi sempre cosa vuoi cambiare **e** dove, per esempio:

> Nel file src/data/contenuti.js cambia l'orario della diretta da 21:00 a 20:30. Non toccare altro.

---

## 3. Renderla vera (quando sei pronta)

### a) Supabase – login, database, video (piano gratuito)
1. Crea un progetto su **supabase.com**.
2. **SQL Editor** → incolla il file `supabase/schema.sql`. **Prima** cambia `TUA-EMAIL@esempio.it` con la tua email → **Run**.
3. **Project Settings → API**: copia *Project URL* e *anon public key*.
4. Nella piattaforma (Emergent/Bolt) imposta queste variabili d'ambiente (come in `.env.example`):
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_ANON_KEY` = anon key
   - `VITE_ADMIN_EMAIL` = la tua email
   - `VITE_WHATSAPP` = il tuo numero (es. 393791234567)
   - `VITE_LIVE` = `true` (finché è `false` o manca, l'app resta in modalità prova)
5. **Authentication → URL Configuration**: in *Site URL* metti l'indirizzo dell'app.
6. **Login con Google e Apple**: *Authentication → Providers* → attiva Google (serve un progetto Google Cloud) e Apple (serve l'account sviluppatore Apple, a pagamento). L'accesso con email funziona subito.

### b) Stripe – pagamenti (prima in MODALITÀ TEST)
1. Crea l'account su **stripe.com** e lascia attiva la **modalità test** (carte finte, es. 4242 4242 4242 4242).
2. **Impostazioni → Metodi di pagamento**: attiva carte, Apple Pay, Google Pay e PayPal.
3. Dopo ogni consulenza crea in Stripe un **Prodotto** con il **prezzo mensile concordato** e copia il suo codice `price_…`.
4. Nella Console → **Iscritte → Modifica**: incolla il codice `price_…`, scrivi il prezzo da mostrare (es. "29 € al mese") e salva. Ora la cliente può pagare da "Abbonati e inizia".
5. Pubblica le funzioni in `supabase/functions` (create-checkout, stripe-webhook, customer-portal) dalla CLI di Supabase o chiedendolo alla piattaforma, con i secrets `STRIPE_SECRET_KEY` e `STRIPE_WEBHOOK_SECRET`. La funzione `stripe-webhook` va pubblicata con `--no-verify-jwt`.
6. Stripe → **Developers → Webhooks**: aggiungi l'indirizzo della funzione `stripe-webhook` con gli eventi `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
7. Stripe → **Customer portal**: attivalo (serve per "Pagamento e fatture" e per disdire).
8. Per "Porta un'amica" crea in Stripe un **codice promozionale** per ogni codice cliente (es. GIULIA10).

---

## 3c. Video dentro l'app (senza Google Drive)
1. In Supabase → **Storage** apri la cartella (bucket) **videos** (la crea `schema.sql`).
2. Da computer trascina dentro **tutti i file .mp4** della cartella Drive "Video esercizi", **senza cambiare i nomi**.
   (Piano gratuito: 1 GB in tutto e max 50 MB per file. Se i video pesano di più serve Supabase Pro.)
3. Fatto: l'app usa da sola i video dell'archivio (privati, link che scadono dopo 1 ora, senza download).
   Se un video manca nell'archivio, l'app usa ancora quello di Drive.

## 4. Dove si cambiano le cose

| Cosa | File |
|---|---|
| Testi dei consigli, diretta, post del gruppo, fasi post-parto | `src/data/contenuti.js` |
| Programma 4 mesi (dal tuo Excel) | `src/data/programma.json` |
| Libreria esercizi | `src/data/libreria.json` |
| Colori e caratteri | `src/styles.css` (in alto) |
| Foto e logo | `public/img/` |

## 5. Cosa è già vero e cosa è ancora di prova
- **Vero con Supabase:** login (email, Google, Apple), profili, stato abbonamento, consulenze, chat in tempo reale, schede rapide con timer, allenamenti fatti e serie, archivio video privato con link che scadono dopo 1 ora, limite dispositivi (avviso), console.
- **Ancora di esempio:** classifica e post del Gruppo, contatore della sfida 21 giorni (si salvano solo sul telefono). Il programma di 4 mesi viene dal file JSON: per proteggerlo del tutto conviene spostarlo nel database (puoi chiederlo alla piattaforma).
- **Video del programma:** i mesi 1–2 usano i tuoi link Google Drive (devono essere condivisi "chiunque abbia il link"); per i mesi 3–4 carica i video dalla Console → Crea scheda rapida (+ Video) o sostituisci i link nel file `programma.json`.
- **Screenshot:** nessuna app web può bloccarli; per questo c'è la filigrana con l'email della cliente.

## 6. Installarla sul telefono come un'app
Apri l'indirizzo dell'app → **Condividi** → **Aggiungi alla schermata Home** (iPhone) oppure menu ⋮ → **Installa app** (Android).
