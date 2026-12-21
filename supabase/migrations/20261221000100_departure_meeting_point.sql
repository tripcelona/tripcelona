-- Owner 2026-12-21: a date can keep its own meeting point when the trip's
-- point changes after tickets were sold (Andorra 27 Dec keeps the old one).
-- Null = use the trip's meeting point.
alter table public.tour_departures
  add column if not exists meeting_point text,
  add column if not exists map_url text;

comment on column public.tour_departures.meeting_point is
  'Meeting point for this date only; null = tours.meeting_point.';
comment on column public.tour_departures.map_url is
  'Maps link for this date only; null = tours.map_url.';
