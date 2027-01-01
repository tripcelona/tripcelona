-- Refunds queued from SQL (by the team or Claude) and run by the site, which
-- holds the gateway keys. Service role only: RLS on, no policies.
create table if not exists public.refund_requests (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  notify boolean not null default false,
  release_seats boolean not null default false,
  note text,
  status text not null default 'pending' check (status in ('pending', 'done', 'failed')),
  result jsonb,
  requested_at timestamptz not null default now(),
  done_at timestamptz
);
alter table public.refund_requests enable row level security;
