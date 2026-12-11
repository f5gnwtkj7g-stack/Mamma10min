# Project memory

## Product intent & audience

- **MAMMA 10 MIN.** — fitness coach app for moms: 10-minute workouts, 4-month program, chat with coach "Patrizia", group section, consultations.
- Monetization via Stripe subscriptions; currently running in trial mode with demo data persisted in the browser.
- Target go-live: Supabase (backend/auth/data) + Stripe configured; setup steps documented in the LEGGIMI file (Italian README).

## Brand personality & voice

- Welcoming, encouraging coach tone aimed at busy moms ("Welcome!" greeting style).
- App and copy appear Italian-market oriented (LEGGIMI = Italian for README); Patrizia is the personal coach persona.

## Visual design & UX direction

- No explicit design direction given yet; offering user customization of texts, colors, and features as natural next step.

## Decisions, constraints & rationale

- Built with Vite + React.
- Demo/trial data stored in browser until Supabase is wired in.
- Authentication/backend required for launch; no credentials or keys stored here — never include Stripe keys, Supabase secrets, tokens, or passwords in memory even as placeholders.

## Open questions & assumptions

- Actual brand colors/typography not yet established.
- Whether chat/group/consultations need real-time backend (Supabase) or initial static implementation is unknown.
- User intent pending: UI/content changes vs. production setup (Supabase + Stripe configuration).