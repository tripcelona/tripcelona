-- Stripe's public key (pk_live_…) for the card form inside the pay page can
-- live in Vault ("app.STRIPE_PUBLISHABLE_KEY"). It is public by design.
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
      'REDSYS_BIZUM', 'VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY', 'STRIPE_PUBLISHABLE_KEY'
    )
  order by updated_at desc
  limit 1
$$;

revoke all on function public.app_secret(text) from public, anon, authenticated;
grant execute on function public.app_secret(text) to service_role;
