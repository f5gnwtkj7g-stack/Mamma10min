// Apre la pagina Stripe dove la cliente cambia carta, vede le fatture o disdice.
import Stripe from 'npm:stripe@16';
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);
  const supa = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const token = (req.headers.get('Authorization') || '').replace('Bearer ', '');
  const { data: { user } } = await supa.auth.getUser(token);
  if (!user) return new Response('{}', { status: 401, headers: cors });
  const { data: p } = await supa.from('profiles').select('stripe_customer_id').eq('id', user.id).single();
  if (!p?.stripe_customer_id) return new Response(JSON.stringify({ error: 'Nessun abbonamento' }), { status: 400, headers: cors });
  const { origin } = await req.json().catch(() => ({ origin: '' }));
  const s = await stripe.billingPortal.sessions.create({ customer: p.stripe_customer_id, return_url: `${origin}/#/profilo`, locale: 'it' });
  return new Response(JSON.stringify({ url: s.url }), { headers: { ...cors, 'Content-Type': 'application/json' } });
});
