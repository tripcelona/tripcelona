-- Team roles and per-page access (Ajustes > Equipo).
-- Owners keep full access. Every other member ("editor" in the enum) gets the
-- list of admin areas the owner ticked; the app hides the other pages and the
-- policies below let the database serve customer data only to the right areas.

alter table public.profiles
  add column if not exists admin_access text[],
  add column if not exists team_title text;

comment on column public.profiles.admin_access is
  'Admin areas a non-owner may open (see src/lib/auth/access.ts). NULL = legacy editor default.';
comment on column public.profiles.team_title is
  'Job picked in Equipo (marketing, atencion, operaciones, contenido, personalizado).';

-- True for owners, or for a member whose list holds one of the given areas.
create or replace function public.has_admin_access(variadic areas text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role = 'owner'
         or (p.role = 'editor' and coalesce(p.admin_access, '{}') && areas)
       from public.profiles p
      where p.id = (select auth.uid())),
    false);
$$;
revoke execute on function public.has_admin_access(text[]) from public, anon;
grant execute on function public.has_admin_access(text[]) to authenticated;

-- Existing owner-only policies are widened in place (ALTER POLICY), so an
-- owner keeps exactly the access they had and nothing is dropped.
-- Bookings and travellers: "reservas" manages them, "analitica" only reads.
alter policy "owner manages bookings" on public.bookings
  using ((select public.has_admin_access('reservas')))
  with check ((select public.has_admin_access('reservas')));
create policy "team reads bookings" on public.bookings for select to authenticated
  using ((select public.has_admin_access('analitica')));

alter policy "owner manages booking_travellers" on public.booking_travellers
  using ((select public.has_admin_access('reservas')))
  with check ((select public.has_admin_access('reservas')));
alter policy "owner reads seat holds" on public.seat_holds
  using ((select public.has_admin_access('reservas')));
alter policy "owner reads booking emails" on public.booking_emails
  using ((select public.has_admin_access('reservas')));
alter policy "owner reads payments" on public.payments
  using ((select public.has_admin_access('reservas', 'analitica')));
alter policy "owner reads payment events" on public.payment_events
  using ((select public.has_admin_access('reservas')));

-- Group requests and contact messages.
alter policy "owner manages tour_requests" on public.tour_requests
  using ((select public.has_admin_access('solicitudes')))
  with check ((select public.has_admin_access('solicitudes')));
alter policy "owner reads leads" on public.leads
  using ((select public.has_admin_access('solicitudes')));
alter policy "owner updates leads" on public.leads
  using ((select public.has_admin_access('solicitudes')))
  with check ((select public.has_admin_access('solicitudes')));

-- Activity log.
alter policy "owner reads audit log" on public.audit_log
  using ((select public.has_admin_access('actividad')));

-- Departures (dates, seats, prices) and redirects: write access per area.
alter policy "owner writes tour_departures" on public.tour_departures
  with check ((select public.has_admin_access('salidas')));
alter policy "owner updates tour_departures" on public.tour_departures
  using ((select public.has_admin_access('salidas')))
  with check ((select public.has_admin_access('salidas')));
alter policy "owner deletes tour_departures" on public.tour_departures
  using ((select public.has_admin_access('salidas')));
alter policy "owner writes redirects" on public.redirects
  with check ((select public.has_admin_access('redirecciones')));
alter policy "owner updates redirects" on public.redirects
  using ((select public.has_admin_access('redirecciones')))
  with check ((select public.has_admin_access('redirecciones')));
alter policy "owner deletes redirects" on public.redirects
  using ((select public.has_admin_access('redirecciones')));

-- Team list with roles and tabs: owners (Equipo) and "actividad" (names in the log).
create or replace function public.team_members()
returns table (
  id uuid,
  email text,
  full_name text,
  role public.staff_role,
  last_sign_in_at timestamptz,
  admin_access text[],
  team_title text
)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.email::text, p.full_name, p.role, u.last_sign_in_at, p.admin_access, p.team_title
    from public.profiles p
    join auth.users u on u.id = p.id
   where public.has_admin_access('actividad') and p.role is not null
   order by p.role, u.email;
$$;
revoke execute on function public.team_members() from public, anon;
grant execute on function public.team_members() to authenticated;
