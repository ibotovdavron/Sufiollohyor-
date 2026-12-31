-- Bildirishnomalar: bazada qo‘llangan (push_notifications). Server funksiyasi: tools/push/index.ts (Supabase «push»)
create table if not exists public.push_keys (id int primary key default 1 check (id = 1), pub text not null, priv jsonb not null);
create table if not exists public.push_subs (
  endpoint text primary key check (length(endpoint) between 30 and 1000),
  p256dh text not null check (length(p256dh) between 80 and 100),
  auth text not null check (length(auth) between 20 and 30),
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now());
create index if not exists push_subs_user on public.push_subs(user_id);
create table if not exists public.push_log (
  id bigint generated always as identity primary key,
  title text not null, body text not null, url text, test boolean not null default false,
  total int not null default 0, sent int not null default 0, gone int not null default 0, failed int not null default 0,
  created_at timestamptz not null default now());
alter table public.push_keys enable row level security;
alter table public.push_subs enable row level security;
alter table public.push_log enable row level security;
revoke all on public.push_keys, public.push_subs, public.push_log from anon, authenticated;
grant select, insert, update, delete on public.push_keys, public.push_subs, public.push_log to service_role;
grant select on public.push_log to authenticated;
create policy push_log_admin on public.push_log for select to authenticated using ((select public.is_admin()));

-- Qurilma obunasini saqlash. Faqat haqiqiy push xizmatlari manzili qabul qilinadi.
create or replace function public.push_save(p_endpoint text, p_p256dh text, p_auth text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_endpoint !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/' then return false; end if;
  if p_p256dh !~ '^[A-Za-z0-9_-]+$' or p_auth !~ '^[A-Za-z0-9_-]+$' then return false; end if;
  if (select count(*) from public.push_subs) >= 50000 then return false; end if;
  insert into public.push_subs as s (endpoint, p256dh, auth, user_id) values (p_endpoint, p_p256dh, p_auth, auth.uid())
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, user_id = coalesce(excluded.user_id, s.user_id), seen_at = now();
  return true;
end $$;
create or replace function public.push_off(p_endpoint text) returns void
language sql security definer set search_path = '' as $$ delete from public.push_subs where endpoint = p_endpoint $$;
create or replace function public.push_stats() returns json
language sql stable security definer set search_path = '' as $$
  select case when public.is_admin() then json_build_object('devices', (select count(*) from public.push_subs), 'mine', (select count(*) from public.push_subs where user_id = auth.uid())) end $$;
revoke all on function public.push_save(text,text,text), public.push_off(text), public.push_stats() from public;
grant execute on function public.push_save(text,text,text), public.push_off(text) to anon, authenticated;
grant execute on function public.push_stats() to authenticated;
