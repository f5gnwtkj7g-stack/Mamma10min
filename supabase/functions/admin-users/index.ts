// Funzione sicura usata SOLO dalla console di Patrizia:
//  - crea l'account di una nuova iscritta con email + password provvisoria
//  - reimposta la password di un'iscritta che l'ha dimenticata
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const FIELDS = ['name', 'phone', 'notes', 'plan', 'status', 'price_label', 'stripe_price_id', 'start_date', 'week_duration_days', 'paid_until'];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const supa = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  // chi chiama deve essere Patrizia (ruolo admin)
  const token = (req.headers.get('Authorization') || '').replace('Bearer ', '');
  const { data: { user } } = await supa.auth.getUser(token);
  if (!user) return json({ error: 'Accesso non valido' }, 401);
  const { data: me } = await supa.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'admin') return json({ error: 'Solo Patrizia può farlo' }, 403);

  const body = await req.json().catch(() => ({}));
  if (!body.password || String(body.password).length < 8) return json({ error: 'La password deve avere almeno 8 caratteri' }, 400);

  if (body.action === 'create') {
    const email = String(body.profile?.email || '').trim().toLowerCase();
    if (!email) return json({ error: 'Serve l\'email' }, 400);
    const { data, error } = await supa.auth.admin.createUser({
      email, password: body.password, email_confirm: true,
      user_metadata: { full_name: body.profile?.name || '' }
    });
    if (error) return json({ error: /already/i.test(error.message) ? 'Esiste già un\'iscritta con questa email' : error.message }, 400);
    const patch: Record<string, unknown> = {};
    for (const k of FIELDS) if (body.profile?.[k] !== undefined) patch[k] = body.profile[k] === '' ? null : body.profile[k];
    await supa.from('profiles').update(patch).eq('id', data.user.id);
    return json({ id: data.user.id });
  }

  if (body.action === 'password') {
    const { error } = await supa.auth.admin.updateUserById(body.id, { password: body.password });
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  return json({ error: 'Azione sconosciuta' }, 400);
});
