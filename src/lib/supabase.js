import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// L'app resta in "modalità prova" (dati finti) finché non imposti VITE_LIVE=true
// insieme alle chiavi di Supabase (vedi LEGGIMI.md).
const LIVE = import.meta.env.VITE_LIVE === 'true' && url && key;
export const supabase = LIVE ? createClient(url, key) : null;
export const DEMO = !supabase;
export const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || 'patrizia@demo.it').toLowerCase();
export const WHATSAPP = import.meta.env.VITE_WHATSAPP || '';
