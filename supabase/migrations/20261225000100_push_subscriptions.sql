-- Phone notifications for each paid booking (web push from the admin app
-- installed on the home screen). One row per device that said yes.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  last_sent_at timestamptz
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

-- Service role only (server actions and the payment webhook).
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;

-- The VAPID key pair lives in Vault ("app.VAPID_PUBLIC_KEY" / "app.VAPID_PRIVATE_KEY").
create or replace function public.app_secret(p_name text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select decrypted_secret
  from vault.decrypted_secrets
  where name = 'app.' || p_name
    and p_name in (
      'RESEND_API_KEY', 'EMAIL_FROM', 'OWNER_EMAIL', 'CRON_SECRET',
      'ENABLE_BANKING_APP_ID', 'ENABLE_BANKING_PRIVATE_KEY', 'TRANSFER_IBAN', 'TRANSFER_HOLDER',
      'REDSYS_BIZUM', 'VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY'
    )
  order by updated_at desc
  limit 1
$$;

revoke all on function public.app_secret(text) from public, anon, authenticated;
grant execute on function public.app_secret(text) to service_role;
