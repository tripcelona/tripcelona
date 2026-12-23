-- Owner 2026-12-23: every passenger gets their own ticket with their first
-- name, surname and (optional) WhatsApp number. `name` keeps the full name
-- (first + last) for every existing list, export and ticket.
alter table public.booking_travellers
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists phone text;

comment on column public.booking_travellers.first_name is 'Passenger first name (form).';
comment on column public.booking_travellers.last_name is 'Passenger surname(s) (form).';
comment on column public.booking_travellers.phone is 'Passenger phone / WhatsApp, optional.';
