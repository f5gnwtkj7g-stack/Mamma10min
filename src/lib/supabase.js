import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Se mancano le chiavi, l'app lavora in "modalità prova" (vedi api.js)
export const supabase = url && key ? createClient(url, key) : null;
export const DEMO = !supabase;
export const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || 'patrizia@demo.it').toLowerCase();
export const WHATSAPP = import.meta.env.VITE_WHATSAPP || '';
