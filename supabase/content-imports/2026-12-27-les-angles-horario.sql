-- 2026-12-27 owner: Les Angles program times from the reference schedule the owner sent; our meeting point (Plaça de Catalunya).
insert into tour_itinerary select i.* from tour_itinerary i where i.id in ('378ad3e1-36c8-5068-a379-da281806b20c','ce31be09-48e7-525b-af0f-f0be79898fdf','59201291-9f2d-5b81-936d-bf8a30783eb1','d0eabae2-67ff-5412-8431-8675ffb46447')
on conflict (id) do update set
 time_label = case tour_itinerary.id when '378ad3e1-36c8-5068-a379-da281806b20c' then '07:30' when 'ce31be09-48e7-525b-af0f-f0be79898fdf' then '10:00–10:30' when '59201291-9f2d-5b81-936d-bf8a30783eb1' then '11:00–13:00' else '16:15' end,
 body = case tour_itinerary.id
   when '59201291-9f2d-5b81-936d-bf8a30783eb1' then 'Vamos en grupo al parque, a 2 km del pueblo. Entrada aparte. Desde las 13:00, tiempo libre otra vez en el pueblo y en el tobogán Lou Bac.'
   when 'd0eabae2-67ff-5412-8431-8675ffb46447' then 'Salimos de Les Angles a las 16:15. Llegada a Barcelona hacia las 19:30.'
   else tour_itinerary.body end;
insert into tour_faqs select f.* from tour_faqs f where f.id='88f97741-a266-5185-a2ca-42cfd5b9e320'
on conflict (id) do update set answer='El domingo 31 de enero de 2027. Salida a las 07:30 desde Plaça de Catalunya y vuelta a Barcelona hacia las 19:30.';
insert into content_translations (entity, entity_id, locale, field, value, updated_at) values
('tour_itinerary','59201291-9f2d-5b81-936d-bf8a30783eb1','en','body', to_jsonb('We go to the park as a group, 2 km from the village. Ticket extra. From 13:00, free time again in the village and on the Lou Bac toboggan.'::text), now()),
('tour_itinerary','59201291-9f2d-5b81-936d-bf8a30783eb1','fr','body', to_jsonb('Nous allons au parc en groupe, à 2 km du village. Entrée en plus. À partir de 13 h, temps libre à nouveau au village et sur la luge Lou Bac.'::text), now()),
('tour_itinerary','59201291-9f2d-5b81-936d-bf8a30783eb1','ca','body', to_jsonb('Anem en grup al parc, a 2 km del poble. Entrada a part. A partir de les 13:00, temps lliure de nou al poble i al tobogan Lou Bac.'::text), now()),
('tour_itinerary','59201291-9f2d-5b81-936d-bf8a30783eb1','it','body', to_jsonb('Andiamo al parco in gruppo, a 2 km dal paese. Ingresso a parte. Dalle 13:00, di nuovo tempo libero in paese e sullo slittino Lou Bac.'::text), now()),
('tour_itinerary','d0eabae2-67ff-5412-8431-8675ffb46447','en','body', to_jsonb('We leave Les Angles at 16:15. Back in Barcelona around 19:30.'::text), now()),
('tour_itinerary','d0eabae2-67ff-5412-8431-8675ffb46447','fr','body', to_jsonb('Départ des Angles à 16 h 15. Retour à Barcelone vers 19 h 30.'::text), now()),
('tour_itinerary','d0eabae2-67ff-5412-8431-8675ffb46447','ca','body', to_jsonb('Sortim dels Angles a les 16:15. Arribada a Barcelona cap a les 19:30.'::text), now()),
('tour_itinerary','d0eabae2-67ff-5412-8431-8675ffb46447','it','body', to_jsonb('Partenza da Les Angles alle 16:15. Arrivo a Barcellona verso le 19:30.'::text), now()),
('tour_faq','88f97741-a266-5185-a2ca-42cfd5b9e320','en','answer', to_jsonb('Sunday 31 January 2027. Departure at 07:30 from Plaça de Catalunya, back in Barcelona around 19:30.'::text), now()),
('tour_faq','88f97741-a266-5185-a2ca-42cfd5b9e320','fr','answer', to_jsonb('Le dimanche 31 janvier 2027. Départ à 7 h 30 de Plaça de Catalunya, retour à Barcelone vers 19 h 30.'::text), now()),
('tour_faq','88f97741-a266-5185-a2ca-42cfd5b9e320','ca','answer', to_jsonb('El diumenge 31 de gener de 2027. Sortida a les 07:30 des de Plaça de Catalunya i tornada a Barcelona cap a les 19:30.'::text), now()),
('tour_faq','88f97741-a266-5185-a2ca-42cfd5b9e320','it','answer', to_jsonb('Domenica 31 gennaio 2027. Partenza alle 07:30 da Plaça de Catalunya, rientro a Barcellona verso le 19:30.'::text), now())
on conflict (entity, entity_id, locale, field) do update set value=excluded.value, updated_at=now();
-- Also: Llo FAQ "next departure" (3b0ab108) now says Sunday 24 Jan 2027 from Plaça de Catalunya (es/en/fr/ca/it). Llo times still waiting on owner.
