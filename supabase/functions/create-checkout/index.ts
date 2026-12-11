// Crea il pagamento Stripe (abbonamento mensile) con il prezzo
// personalizzato che Patrizia ha impostato per quella cliente.
// Variabili da impostare in Supabase > Edge Functions > Secrets:
//   STRIPE_SECRET_KEY  (sk_test_… per le prove, sk_live_… quando pubblichi)
import Stripe from 'npm:stripe@16';
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);
    const supa = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const token = (req.headers.get('Authorization') || '').replace('Bearer ', '');
    const { data: { user } } = await supa.auth.getUser(token);
    if (!user) return new Response(JSON.stringify({ error: 'Non sei collegata' }), { status: 401, headers: cors });

    const { data: p } = await supa.from('profiles').select('*').eq('id', user.id).single();
    if (!p?.stripe_price_id) return new Response(JSON.stringify({ error: 'Prezzo non ancora impostato da Patrizia' }), { status: 400, headers: cors });

    let customer = p.stripe_customer_id;
    if (!customer) {
      customer = (await stripe.customers.create({ email: p.email, metadata: { profile_id: p.id } })).id;
      await supa.from('profiles').update({ stripe_customer_id: customer }).eq('id', p.id);
    }
    const { origin } = await req.json().catch(() => ({ origin: '' }));
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer,
      line_items: [{ price: p.stripe_price_id, quantity: 1 }],
      allow_promotion_codes: true, // per i codici "porta un'amica"
      success_url: `${origin}/#/oggi`,
      cancel_url: `${origin}/#/abbonamento`,
      metadata: { profile_id: p.id },
      locale: 'it'
    });
    return new Response(JSON.stringify({ url: session.url }), { headers: { ...cors, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: cors });
  }
});
