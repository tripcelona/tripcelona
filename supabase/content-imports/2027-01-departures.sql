-- 2026-12-27 owner request: new January 2027 departures (applied in production via Supabase MCP).
insert into tour_departures (tour_id, starts_at, ends_at, capacity, price_cents, status) values
('05b2e54e-917c-4bed-8a33-13110a86e2cb', '2027-01-10 08:00 Europe/Madrid', '2027-01-10 21:30 Europe/Madrid', 54, 3600, 'open'), -- Andorra
('6e6b9182-ceef-58c5-8f22-b29f28205159', '2027-01-24 08:00 Europe/Madrid', '2027-01-24 19:00 Europe/Madrid', 54, 4900, 'open'), -- Llo + Puigcerdà
('2ac5b335-9bed-57f5-a8ff-975ec9a7d32b', '2027-01-31 07:30 Europe/Madrid', '2027-01-31 19:30 Europe/Madrid', 54, 3900, 'open'); -- Les Angles
-- Same day: La Molina (la-molina-nieve-pirineo) set to draft, both La Molina paths 302 -> /ofertas-de-viajes.
-- Same day: in the Llo and Les Angles texts (es/en/fr/ca, tours + content_translations), "Nuevas fechas próximamente" and its
-- translations were replaced by the next departure date (24 Jan / 31 Jan 2027), via replace() upserts.
