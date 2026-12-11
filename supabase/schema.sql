-- MAMMA 10 MIN. – database
-- Incolla tutto in Supabase > SQL Editor > New query > Run.
-- PRIMA sostituisci TUA-EMAIL@esempio.it con la tua email (riga "admin_email").

create or replace function public.admin_email() returns text language sql immutable as $$ select 'TUA-EMAIL@esempio.it'::text $$;

-- ---------- PROFILI ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  role text not null default 'member',            -- 'member' | 'admin'
  plan text default 'Personalizzato',             -- Base | Premium | Personalizzato
  status text not null default 'in_attesa',       -- in_attesa | attiva | disdetta
  price_label text,                               -- es. "29 € al mese" (lo vede la cliente)
  stripe_price_id text,                           -- prezzo Stripe personalizzato
  stripe_customer_id text,
  start_date date,                                -- inizio programma (settimana 1)
  week_duration_days int not null default 7,
  past_mode text not null default 'hide',         -- hide | keep
  habit text,
  referral_code text unique,
  jolly_used date,
  devices jsonb not null default '[]',
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists notes text;   -- note private di Patrizia
alter table public.profiles add column if not exists paid_until date; -- abbonamento pagato fino a

-- iscritte create da Patrizia prima che facciano il primo accesso
create table if not exists public.preiscritte (
  email text primary key,
  name text, phone text, notes text,
  plan text default 'Personalizzato',
  status text not null default 'in_attesa',
  price_label text, stripe_price_id text,
  start_date date,
  week_duration_days int not null default 7,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

-- crea il profilo in automatico alla prima registrazione
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name, role, referral_code)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    case when lower(new.email) = lower(public.admin_email()) then 'admin' else 'member' end,
    upper(substr(regexp_replace(split_part(new.email, '@', 1), '[^a-zA-Z]', '', 'g'), 1, 8)) || substr(md5(new.id::text), 1, 2)
  ) on conflict (id) do nothing;
  -- se Patrizia l'aveva già creata, copio i suoi dati nel profilo
  update public.profiles p set
    name = coalesce(x.name, p.name), phone = x.phone, notes = x.notes, plan = coalesce(x.plan, p.plan),
    status = x.status, price_label = x.price_label, stripe_price_id = x.stripe_price_id,
    start_date = x.start_date, week_duration_days = x.week_duration_days
  from public.preiscritte x where p.id = new.id and lower(x.email) = lower(new.email);
  delete from public.preiscritte where lower(email) = lower(new.email);
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
drop policy if exists "profilo: leggo il mio" on public.profiles;
create policy "profilo: leggo il mio" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profilo: modifico il mio" on public.profiles;
create policy "profilo: modifico il mio" on public.profiles for update using (id = auth.uid() or public.is_admin());

alter table public.preiscritte enable row level security;
drop policy if exists "preiscritte: solo admin" on public.preiscritte;
create policy "preiscritte: solo admin" on public.preiscritte for all using (public.is_admin()) with check (public.is_admin());

-- la cliente NON può cambiarsi da sola piano, stato, prezzo o ruolo
create or replace function public.protect_profile() returns trigger language plpgsql as $$
begin
  if not public.is_admin() and auth.role() <> 'service_role' then
    new.role := old.role; new.plan := old.plan; new.status := old.status;
    new.price_label := old.price_label; new.stripe_price_id := old.stripe_price_id;
    new.stripe_customer_id := old.stripe_customer_id; new.start_date := old.start_date;
    new.week_duration_days := old.week_duration_days; new.past_mode := old.past_mode;
    new.notes := old.notes; new.paid_until := old.paid_until;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles for each row execute function public.protect_profile();

-- ---------- CONSULENZE (chiunque può richiederla, solo tu le leggi) ----------
create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null, phone text,
  time_per_day text, days_per_week text, goals text[], mode text, notes text,
  status text not null default 'nuova',
  created_at timestamptz not null default now()
);
alter table public.consultations enable row level security;
drop policy if exists "consulenze: chiunque invia" on public.consultations;
create policy "consulenze: chiunque invia" on public.consultations for insert with check (true);
drop policy if exists "consulenze: solo admin" on public.consultations;
create policy "consulenze: solo admin" on public.consultations for select using (public.is_admin());
drop policy if exists "consulenze: admin aggiorna" on public.consultations;
create policy "consulenze: admin aggiorna" on public.consultations for update using (public.is_admin());

-- ---------- CHAT ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles(id) on delete cascade,
  from_admin boolean not null default false,
  text text not null,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
drop policy if exists "chat: leggo la mia" on public.messages;
create policy "chat: leggo la mia" on public.messages for select using (member_id = auth.uid() or public.is_admin());
drop policy if exists "chat: scrivo nella mia" on public.messages;
create policy "chat: scrivo nella mia" on public.messages for insert with check ((member_id = auth.uid() and from_admin = false) or public.is_admin());
alter publication supabase_realtime add table public.messages;

-- ---------- SCHEDE RAPIDE ----------
create table if not exists public.schede (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  audience text not null default 'all',            -- all | premium | member
  member_id uuid references public.profiles(id) on delete cascade,
  visible_from date not null default current_date,
  duration_days int not null default 7,
  blocks jsonb not null default '[]',
  created_at timestamptz not null default now()
);
alter table public.schede enable row level security;
drop policy if exists "schede: vedo le mie quando sono visibili" on public.schede;
create policy "schede: vedo le mie quando sono visibili" on public.schede for select using (
  public.is_admin() or (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.status = 'attiva'
      and (schede.audience = 'all' or (schede.audience = 'premium' and p.plan = 'Premium') or (schede.audience = 'member' and schede.member_id = p.id)))
    and current_date >= visible_from and current_date < visible_from + duration_days
  )
);
drop policy if exists "schede: solo admin crea" on public.schede;
create policy "schede: solo admin crea" on public.schede for all using (public.is_admin()) with check (public.is_admin());

-- ---------- ALLENAMENTI FATTI ----------
create table if not exists public.workout_logs (
  member_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  primary key (member_id, day)
);
alter table public.workout_logs enable row level security;
drop policy if exists "log: i miei" on public.workout_logs;
create policy "log: i miei" on public.workout_logs for all using (member_id = auth.uid() or public.is_admin()) with check (member_id = auth.uid());

-- ---------- ARCHIVIO VIDEO PRIVATO ----------
insert into storage.buckets (id, name, public) values ('videos', 'videos', false) on conflict (id) do nothing;
drop policy if exists "video: admin carica" on storage.objects;
create policy "video: admin carica" on storage.objects for insert with check (bucket_id = 'videos' and public.is_admin());
drop policy if exists "video: abbonate guardano" on storage.objects;
create policy "video: abbonate guardano" on storage.objects for select using (
  bucket_id = 'videos' and (public.is_admin() or exists (select 1 from public.profiles where id = auth.uid() and status = 'attiva'))
);


-- ---------- PAGAMENTI E RICEVUTE ----------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,                    -- es. 2026-001
  member_id uuid references public.profiles(id) on delete set null,
  member_name text, member_email text,
  amount numeric(10,2) not null,
  paid_at date not null,
  method text,                                    -- Bonifico, Contanti, Satispay, Carta…
  months int not null default 1,
  period_from date, period_to date,
  description text,
  sent_at timestamptz,                            -- quando l'hai inviata alla cliente
  voided boolean not null default false,          -- ricevuta annullata
  created_at timestamptz not null default now()
);
alter table public.payments enable row level security;
drop policy if exists "pagamenti: admin" on public.payments;
create policy "pagamenti: admin" on public.payments for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "pagamenti: la cliente vede le sue ricevute inviate" on public.payments;
create policy "pagamenti: la cliente vede le sue ricevute inviate" on public.payments for select using (member_id = auth.uid() and sent_at is not null and not voided);

-- impostazioni (intestazione delle ricevute)
create table if not exists public.settings (key text primary key, value jsonb not null);
alter table public.settings enable row level security;
drop policy if exists "impostazioni: tutti leggono" on public.settings;
create policy "impostazioni: tutti leggono" on public.settings for select using (true);
drop policy if exists "impostazioni: admin scrive" on public.settings;
create policy "impostazioni: admin scrive" on public.settings for all using (public.is_admin()) with check (public.is_admin());
