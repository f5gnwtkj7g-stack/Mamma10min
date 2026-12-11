// Riceve gli avvisi di Stripe e aggiorna lo stato dell'abbonamento.
// Secrets: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET (whsec_…)
// In Stripe > Developers > Webhooks aggiungi l'indirizzo di questa funzione e gli eventi:
//   checkout.session.completed, customer.subscription.updated, customer.subscription.deleted
import Stripe from 'npm:stripe@16';
import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);
  const supa = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, req.headers.get('stripe-signature')!, Deno.env.get('STRIPE_WEBHOOK_SECRET')!);
  } catch (e) {
    return new Response('Firma non valida', { status: 400 });
  }

  const setByCustomer = (customer: string, patch: Record<string, unknown>) =>
    supa.from('profiles').update(patch).eq('stripe_customer_id', customer);

  if (event.type === 'checkout.session.completed') {
    const s = event.data.object as Stripe.Checkout.Session;
    const today = new Date().toISOString().slice(0, 10);
    const { data: p } = await supa.from('profiles').select('start_date').eq('id', s.metadata?.profile_id).single();
    await supa.from('profiles').update({ status: 'attiva', start_date: p?.start_date || today }).eq('id', s.metadata?.profile_id);
  }
  if (event.type === 'customer.subscription.updated') {
    const sub = event.data.object as Stripe.Subscription;
    const status = ['active', 'trialing'].includes(sub.status) ? 'attiva' : sub.status === 'canceled' ? 'disdetta' : 'in_attesa';
    await setByCustomer(sub.customer as string, { status });
  }
  if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object as Stripe.Subscription;
    await setByCustomer(sub.customer as string, { status: 'disdetta' });
  }
  return new Response('ok');
});
