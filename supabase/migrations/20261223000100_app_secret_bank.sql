-- Let the server read the bank-transfer settings from Vault too ("app.<NAME>"),
-- so the Enable Banking private key never has to be pasted by hand.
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
      'ENABLE_BANKING_APP_ID', 'ENABLE_BANKING_PRIVATE_KEY', 'TRANSFER_IBAN', 'TRANSFER_HOLDER'
    )
  order by updated_at desc
  limit 1
$$;

revoke all on function public.app_secret(text) from public, anon, authenticated;
grant execute on function public.app_secret(text) to service_role;
