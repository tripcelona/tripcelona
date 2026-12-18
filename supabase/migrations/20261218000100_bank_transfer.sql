-- Bank transfer payments (Enable Banking sync): the transfer instructions
-- email, and a database cron that asks the site to read the bank account.
-- The route itself only calls the bank while a transfer is awaited, and at
-- most every few hours (PSD2 limits unattended reads).
alter table public.booking_emails drop constraint if exists booking_emails_kind_check;
alter table public.booking_emails add constraint booking_emails_kind_check check (
  kind = any (array[
    'confirmation', 'owner_alert', 'payment_failed', 'payment_request',
    'cancellation', 'ticket', 'review_request', 'transfer_instructions'
  ])
);

select cron.unschedule('banco-sync')
where exists (select 1 from cron.job where jobname = 'banco-sync');

select cron.schedule(
  'banco-sync',
  '*/15 * * * *',
  $$
  select net.http_get(
    url := 'https://www.tripcelona.com/api/cron/banco',
    headers := jsonb_build_object('Authorization', 'Bearer ' || public.app_secret('CRON_SECRET'))
  )
  $$
);
