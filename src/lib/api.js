// Tutte le letture e scritture dell'app passano da qui.
// - Con Supabase configurato: usa database, login e archivio video veri.
// - Senza Supabase (modalità prova): salva dati finti nel browser (localStorage).
import { supabase, DEMO, ADMIN_EMAIL } from './supabase';

const KEY = 'm10_demo_v1';
const today = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 10);
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };

function seed() {
  return {
    session: null,
    profiles: [
      { id: 'u-giulia', email: 'giulia@esempio.it', name: 'Giulia Rossi', role: 'member', plan: 'Personalizzato', status: 'attiva', start_date: daysAgo(16), week_duration_days: 7, past_mode: 'hide', habit: 'Dopo il bagnetto', referral_code: 'GIULIA10', jolly_used: null, devices: [] },
      { id: 'u-sara', email: 'sara@esempio.it', name: 'Sara Bianchi', role: 'member', plan: 'Base', status: 'attiva', start_date: daysAgo(3), week_duration_days: 7, past_mode: 'hide', habit: 'Dopo la pappa', referral_code: 'SARA10', devices: [] },
      { id: 'u-elena', email: 'elena@esempio.it', name: 'Elena Conti', role: 'member', plan: 'Premium', status: 'attiva', start_date: daysAgo(60), week_duration_days: 7, past_mode: 'keep', habit: 'Quando dorme', referral_code: 'ELENA10', devices: [] },
      { id: 'u-marta', email: 'marta@esempio.it', name: 'Marta Galli', role: 'member', plan: 'Personalizzato', status: 'in_attesa', start_date: null, week_duration_days: 7, past_mode: 'hide', referral_code: 'MARTA10', devices: [] },
      { id: 'u-admin', email: ADMIN_EMAIL, name: 'Patrizia', role: 'admin', status: 'attiva', devices: [] }
    ],
    messages: [
      { id: uid(), member_id: 'u-giulia', from_admin: true, text: 'Ciao Giulia! Come è andata la scheda di ieri?', created_at: Date.now() - 7200000 },
      { id: uid(), member_id: 'u-giulia', from_admin: false, text: 'Bene! Però con gli affondi sento un po’ il ginocchio', created_at: Date.now() - 6000000 },
      { id: uid(), member_id: 'u-sara', from_admin: false, text: 'Ciao Patrizia, posso fare la scheda pancia a 3 mesi dal parto?', created_at: Date.now() - 86400000 }
    ],
    consultations: [
      { id: uid(), name: 'Laura', email: 'laura@esempio.it', phone: '', time_per_day: '10 minuti', days_per_week: '3 volte', goals: ['Pancia dopo il parto'], mode: 'WhatsApp', notes: 'Bimba di 4 mesi', status: 'nuova', created_at: Date.now() - 3600000 }
    ],
    schede: [],
    logs: [daysAgo(1), daysAgo(2), daysAgo(3), daysAgo(4), daysAgo(5)].map((d) => ({ member_id: 'u-giulia', day: d })),
    kudos: {}
  };
}
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { return seed(); } }
function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* spazio pieno */ } }
function mutate(fn) { const db = load(); const r = fn(db); save(db); return r; }
export function resetDemo() { localStorage.removeItem(KEY); }

// ---------- dispositivo (limite 2 telefoni) ----------
function deviceId() {
  let id = localStorage.getItem('m10_device');
  if (!id) { id = uid(); localStorage.setItem('m10_device', id); }
  return id;
}

// ---------- LOGIN ----------
export async function getUser() {
  if (DEMO) {
    const db = load();
    return db.session ? db.profiles.find((p) => p.id === db.session) || null : null;
  }
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: prof } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
  return prof || { id: data.user.id, email: data.user.email, role: 'member' };
}

export function onAuthChange(cb) {
  if (DEMO) return () => {};
  const { data } = supabase.auth.onAuthStateChange(() => cb());
  return () => data.subscription.unsubscribe();
}

export async function signInWithEmail(email) {
  email = email.trim().toLowerCase();
  if (DEMO) {
    return mutate((db) => {
      let p = db.profiles.find((x) => x.email === email);
      if (!p) {
        p = { id: 'u-' + uid(), email, name: email.split('@')[0], role: email === ADMIN_EMAIL ? 'admin' : 'member', plan: 'Personalizzato', status: 'attiva', start_date: today(), week_duration_days: 7, past_mode: 'hide', referral_code: email.split('@')[0].toUpperCase().slice(0, 8) + '10', devices: [] };
        db.profiles.push(p);
      }
      db.session = p.id;
      return { demoLoggedIn: true };
    });
  }
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
  if (error) throw error;
  return { linkSent: true };
}

export async function signInWithProvider(provider) {
  if (DEMO) return signInWithEmail('giulia@esempio.it'); // in prova entra come cliente di esempio
  const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } });
  if (error) throw error;
  return {};
}

export async function signOut() {
  if (DEMO) return mutate((db) => { db.session = null; });
  await supabase.auth.signOut();
}

export async function registerDevice(user) {
  const id = deviceId();
  const devices = Array.from(new Set([...(user.devices || []), id]));
  if (devices.length === (user.devices || []).length) return { count: devices.length };
  await updateProfile(user.id, { devices });
  return { count: devices.length };
}

// ---------- PROFILI ----------
export async function updateProfile(id, patch) {
  if (DEMO) return mutate((db) => { Object.assign(db.profiles.find((p) => p.id === id), patch); });
  const { error } = await supabase.from('profiles').update(patch).eq('id', id);
  if (error) throw error;
}

export async function listMembers() {
  if (DEMO) return load().profiles.filter((p) => p.role !== 'admin');
  const [{ data, error }, pre] = await Promise.all([
    supabase.from('profiles').select('*').neq('role', 'admin').order('created_at', { ascending: false }),
    supabase.from('preiscritte').select('*').order('created_at', { ascending: false })
  ]);
  if (error) throw error;
  return [...(pre.data || []).map((x) => ({ ...x, id: 'pre:' + x.email, invited: true })), ...data];
}

// Patrizia crea una nuova iscritta. Nella versione vera resta "invitata"
// finché la cliente non entra per la prima volta con quella email.
const MEMBER_FIELDS = ['name', 'email', 'phone', 'notes', 'plan', 'status', 'price_label', 'stripe_price_id', 'start_date', 'week_duration_days'];
const pick = (o) => Object.fromEntries(MEMBER_FIELDS.filter((k) => o[k] !== undefined).map((k) => [k, o[k] === '' ? null : o[k]]));

export async function createMember(m) {
  const row = pick({ ...m, email: (m.email || '').trim().toLowerCase() });
  if (!row.email) throw new Error('Serve l\'email');
  if (DEMO) return mutate((db) => {
    if (db.profiles.some((p) => p.email === row.email)) throw new Error('Esiste già un\'iscritta con questa email');
    db.profiles.push({ id: 'u-' + uid(), role: 'member', past_mode: 'hide', week_duration_days: 7, devices: [], referral_code: row.email.split('@')[0].toUpperCase().slice(0, 8) + '10', ...row });
  });
  const { error } = await supabase.from('preiscritte').insert(row);
  if (error) throw new Error(error.code === '23505' ? 'Esiste già un\'iscritta con questa email' : error.message);
}

export async function saveMember(m) {
  const row = pick(m);
  if (DEMO) return updateProfile(m.id, row);
  if (m.invited) {
    const { error } = await supabase.from('preiscritte').update(row).eq('email', m.id.slice(4));
    if (error) throw error; return;
  }
  delete row.email; // l'email di accesso di chi è già entrata non si cambia da qui
  return updateProfile(m.id, row);
}

// ---------- CONSULENZE ----------
export async function createConsultation(c) {
  if (DEMO) return mutate((db) => { db.consultations.unshift({ ...c, id: uid(), status: 'nuova', created_at: Date.now() }); });
  const { error } = await supabase.from('consultations').insert(c);
  if (error) throw error;
}
export async function listConsultations() {
  if (DEMO) return load().consultations;
  const { data, error } = await supabase.from('consultations').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
export async function setConsultationStatus(id, status) {
  if (DEMO) return mutate((db) => { db.consultations.find((c) => c.id === id).status = status; });
  await supabase.from('consultations').update({ status }).eq('id', id);
}

// ---------- CHAT ----------
export async function listMessages(memberId) {
  if (DEMO) return load().messages.filter((m) => m.member_id === memberId).sort((a, b) => a.created_at - b.created_at);
  const { data, error } = await supabase.from('messages').select('*').eq('member_id', memberId).order('created_at');
  if (error) throw error;
  return data;
}
export async function sendMessage(memberId, text, fromAdmin) {
  if (DEMO) return mutate((db) => { db.messages.push({ id: uid(), member_id: memberId, from_admin: fromAdmin, text, created_at: Date.now() }); });
  const { error } = await supabase.from('messages').insert({ member_id: memberId, from_admin: fromAdmin, text });
  if (error) throw error;
}
export function subscribeMessages(memberId, cb) {
  if (DEMO) return () => {};
  const ch = supabase.channel('chat-' + memberId)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'member_id=eq.' + memberId }, cb)
    .subscribe();
  return () => supabase.removeChannel(ch);
}

// ---------- SCHEDE RAPIDE (create dalla console) ----------
// audience: 'member' (con member_id), 'all', 'premium'
export async function createScheda(s) {
  if (DEMO) return mutate((db) => { db.schede.unshift({ ...s, id: uid(), created_at: Date.now() }); });
  const { error } = await supabase.from('schede').insert(s);
  if (error) throw error;
}
export async function listSchedeFor(user) {
  const all = DEMO ? load().schede : ((await supabase.from('schede').select('*').order('visible_from', { ascending: false })).data || []);
  const now = today();
  return all.filter((s) => {
    const ok = s.audience === 'all' || (s.audience === 'premium' && user.plan === 'Premium') || (s.audience === 'member' && s.member_id === user.id);
    if (!ok) return false;
    const end = new Date(s.visible_from); end.setDate(end.getDate() + Number(s.duration_days || 7));
    return s.visible_from <= now && now < end.toISOString().slice(0, 10);
  });
}
export async function listAllSchede() {
  if (DEMO) return load().schede;
  const { data } = await supabase.from('schede').select('*').order('created_at', { ascending: false });
  return data || [];
}

// ---------- ALLENAMENTI FATTI / SERIE ----------
export async function logWorkout(memberId) {
  if (DEMO) return mutate((db) => { if (!db.logs.some((l) => l.member_id === memberId && l.day === today())) db.logs.push({ member_id: memberId, day: today() }); });
  await supabase.from('workout_logs').upsert({ member_id: memberId, day: today() }, { onConflict: 'member_id,day' });
}
export async function listLogs(memberId) {
  if (DEMO) return load().logs.filter((l) => l.member_id === memberId).map((l) => l.day);
  const { data } = await supabase.from('workout_logs').select('day').eq('member_id', memberId);
  return (data || []).map((l) => l.day);
}

// ---------- VIDEO (archivio privato, link che scadono) ----------
export async function uploadVideo(file) {
  if (DEMO) return { path: 'demo/' + file.name };
  const path = Date.now() + '-' + file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const { error } = await supabase.storage.from('videos').upload(path, file);
  if (error) throw error;
  return { path };
}
// Video dell'esercizio: prima l'archivio dell'app (Supabase, cartella "videos",
// file con lo stesso nome che hanno su Drive), se manca usa il link di Drive.
export async function bestVideo(e) {
  if (!DEMO && e?.f) {
    const { data } = await supabase.storage.from('videos').createSignedUrl(e.f, 60 * 60);
    if (data?.signedUrl) return { url: data.signedUrl, drive: false };
  }
  return { url: e?.v || '', drive: /drive\.google\.com/.test(e?.v || '') };
}

export async function videoUrl(pathOrUrl) {
  if (!pathOrUrl) return '';
  if (/^https?:/.test(pathOrUrl)) return pathOrUrl;
  if (DEMO) return '';
  const { data } = await supabase.storage.from('videos').createSignedUrl(pathOrUrl, 60 * 60); // valido 1 ora
  return data?.signedUrl || '';
}

// ---------- PAGAMENTI (Stripe) ----------
export async function startCheckout() {
  if (DEMO) return { demo: true };
  const { data, error } = await supabase.functions.invoke('create-checkout', { body: { origin: window.location.origin } });
  if (error) throw error;
  window.location.href = data.url;
}
export async function openBillingPortal() {
  if (DEMO) return { demo: true };
  const { data, error } = await supabase.functions.invoke('customer-portal', { body: { origin: window.location.origin } });
  if (error) throw error;
  window.location.href = data.url;
}

// ---------- GRUPPO (in prova: locale) ----------
export function getKudos() { return load().kudos || {}; }
export function toggleKudo(postId) { return mutate((db) => { db.kudos = db.kudos || {}; db.kudos[postId] = !db.kudos[postId]; return db.kudos; }); }
