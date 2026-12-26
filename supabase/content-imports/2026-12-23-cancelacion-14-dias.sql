-- 2026-12-23: cancellation policy = free until 14 days before, then no refund (owner request)
begin;
-- Política de cancelación y devoluciones: table -> owner's paragraph
update pages set content = jsonb_set(content,'{content}',(
  select jsonb_agg(case
    when e->>'type'='table' then jsonb_build_object('type','paragraph','content',jsonb_build_array(jsonb_build_object('type','text','text','Puedes cancelar hasta 14 días antes del viaje y te devolvemos el 100 % del importe pagado. Después de ese plazo, no podemos devolverte el dinero.')))
    when e::text like '%Última actualización:%' then jsonb_build_object('type','paragraph','content',jsonb_build_array(jsonb_build_object('type','text','text','Última actualización: 23 de diciembre de 2026')))
    else e end order by i)
  from jsonb_array_elements(content->'content') with ordinality a(e,i))), updated_at=now()
where slug='politica-de-devoluciones';
-- Condiciones de contratación: point 7 list -> standard sentence
update pages set content = jsonb_set(content,'{content}',(
  select jsonb_agg(case
    when e->>'type'='bulletList' and e::text like '%15 días%' then jsonb_build_object('type','paragraph','content',jsonb_build_array(jsonb_build_object('type','text','text','Cancelación gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero.')))
    when e::text like '%Última actualización:%' then jsonb_build_object('type','paragraph','content',jsonb_build_array(jsonb_build_object('type','text','text','Última actualización: 23 de diciembre de 2026')))
    else e end order by i)
  from jsonb_array_elements(content->'content') with ordinality a(e,i))), updated_at=now()
where slug='condiciones-de-contratacion';
-- FAQs
update faqs set answer = E'• Cancelación gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero.\n\n• Puedes ceder tu plaza a otra persona sin coste avisando al menos 10 días antes.\n\nMás información en la Política de cancelación y devoluciones.', updated_at=now() where id='15eeb341-069e-4dc3-811e-73784ffba0bd';
update faqs set question='¿Qué pasa si compro un viaje a menos de 14 días de la salida?', answer='Cancelación gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero. Si reservas cuando ya faltan menos de 14 días, puedes ceder tu plaza a otra persona avisándonos por email.', updated_at=now() where id='c4c595ae-8e42-44db-b825-078e0282aae6';
update faqs set answer='Cancelación gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero, sea cual sea el motivo, pero puedes ceder tu plaza a otra persona.', updated_at=now() where id='b3bd5900-fc43-4341-b854-ff1b9c94cb51';
insert into content_translations(entity,entity_id,locale,field,value) values
('faq','15eeb341-069e-4dc3-811e-73784ffba0bd','en','question',to_jsonb('What is the cancellation policy?'::text)),
('faq','15eeb341-069e-4dc3-811e-73784ffba0bd','en','answer',to_jsonb(E'• Free cancellation up to 14 days before the trip. After that, we can''t refund your money.\n\n• You can transfer your place to someone else free of charge if you tell us at least 10 days before.\n\nMore information in the Cancellation and refund policy.'::text)),
('faq','15eeb341-069e-4dc3-811e-73784ffba0bd','fr','question',to_jsonb('Quelle est la politique d''annulation ?'::text)),
('faq','15eeb341-069e-4dc3-811e-73784ffba0bd','fr','answer',to_jsonb(E'• Annulation gratuite jusqu''à 14 jours avant le voyage. Passé ce délai, nous ne pouvons pas vous rembourser.\n\n• Vous pouvez céder votre place à une autre personne sans frais en nous prévenant au moins 10 jours avant.\n\nPlus d''informations dans la Politique d''annulation et de remboursement.'::text)),
('faq','15eeb341-069e-4dc3-811e-73784ffba0bd','ca','question',to_jsonb('Quina és la política de cancel·lació?'::text)),
('faq','15eeb341-069e-4dc3-811e-73784ffba0bd','ca','answer',to_jsonb(E'• Cancel·lació gratuïta fins a 14 dies abans del viatge. Després, no et podem retornar els diners.\n\n• Pots cedir la teva plaça a una altra persona sense cost avisant almenys 10 dies abans.\n\nMés informació a la Política de cancel·lació i devolucions.'::text)),
('faq','15eeb341-069e-4dc3-811e-73784ffba0bd','it','question',to_jsonb('Qual è la politica di cancellazione?'::text)),
('faq','15eeb341-069e-4dc3-811e-73784ffba0bd','it','answer',to_jsonb(E'• Cancellazione gratuita fino a 14 giorni prima del viaggio. Dopo, non possiamo restituirti il denaro.\n\n• Puoi cedere il tuo posto a un''altra persona senza costi avvisandoci almeno 10 giorni prima.\n\nMaggiori informazioni nella Politica di cancellazione e rimborso.'::text)),
('faq','c4c595ae-8e42-44db-b825-078e0282aae6','en','question',to_jsonb('What if I buy a trip less than 14 days before departure?'::text)),
('faq','c4c595ae-8e42-44db-b825-078e0282aae6','en','answer',to_jsonb('Free cancellation up to 14 days before the trip. After that, we can''t refund your money. If you book when fewer than 14 days remain, you can transfer your place to someone else by emailing us.'::text)),
('faq','c4c595ae-8e42-44db-b825-078e0282aae6','fr','question',to_jsonb('Que se passe-t-il si j''achète un voyage à moins de 14 jours du départ ?'::text)),
('faq','c4c595ae-8e42-44db-b825-078e0282aae6','fr','answer',to_jsonb('Annulation gratuite jusqu''à 14 jours avant le voyage. Passé ce délai, nous ne pouvons pas vous rembourser. Si vous réservez à moins de 14 jours du départ, vous pouvez céder votre place à une autre personne en nous écrivant par email.'::text)),
('faq','c4c595ae-8e42-44db-b825-078e0282aae6','ca','question',to_jsonb('Què passa si compro un viatge a menys de 14 dies de la sortida?'::text)),
('faq','c4c595ae-8e42-44db-b825-078e0282aae6','ca','answer',to_jsonb('Cancel·lació gratuïta fins a 14 dies abans del viatge. Després, no et podem retornar els diners. Si reserves quan falten menys de 14 dies, pots cedir la teva plaça a una altra persona avisant-nos per email.'::text)),
('faq','c4c595ae-8e42-44db-b825-078e0282aae6','it','question',to_jsonb('Cosa succede se acquisto un viaggio a meno di 14 giorni dalla partenza?'::text)),
('faq','c4c595ae-8e42-44db-b825-078e0282aae6','it','answer',to_jsonb('Cancellazione gratuita fino a 14 giorni prima del viaggio. Dopo, non possiamo restituirti il denaro. Se prenoti quando mancano meno di 14 giorni, puoi cedere il tuo posto a un''altra persona scrivendoci via email.'::text)),
('faq','b3bd5900-fc43-4341-b854-ff1b9c94cb51','en','question',to_jsonb('What if I can''t come for personal reasons (e.g. Covid)?'::text)),
('faq','b3bd5900-fc43-4341-b854-ff1b9c94cb51','en','answer',to_jsonb('Free cancellation up to 14 days before the trip. After that, we can''t refund your money, whatever the reason, but you can transfer your place to someone else.'::text)),
('faq','b3bd5900-fc43-4341-b854-ff1b9c94cb51','fr','question',to_jsonb('Que se passe-t-il si je ne peux pas venir pour des raisons personnelles (ex. Covid) ?'::text)),
('faq','b3bd5900-fc43-4341-b854-ff1b9c94cb51','fr','answer',to_jsonb('Annulation gratuite jusqu''à 14 jours avant le voyage. Passé ce délai, nous ne pouvons pas vous rembourser, quel que soit le motif, mais vous pouvez céder votre place à une autre personne.'::text)),
('faq','b3bd5900-fc43-4341-b854-ff1b9c94cb51','ca','question',to_jsonb('Què passa si no puc venir per motius personals (p. ex. Covid)?'::text)),
('faq','b3bd5900-fc43-4341-b854-ff1b9c94cb51','ca','answer',to_jsonb('Cancel·lació gratuïta fins a 14 dies abans del viatge. Després, no et podem retornar els diners, sigui quin sigui el motiu, però pots cedir la teva plaça a una altra persona.'::text)),
('faq','b3bd5900-fc43-4341-b854-ff1b9c94cb51','it','question',to_jsonb('Cosa succede se non posso partecipare per motivi personali (es. Covid)?'::text)),
('faq','b3bd5900-fc43-4341-b854-ff1b9c94cb51','it','answer',to_jsonb('Cancellazione gratuita fino a 14 giorni prima del viaggio. Dopo, non possiamo restituirti il denaro, qualunque sia il motivo, ma puoi cedere il tuo posto a un''altra persona.'::text))
on conflict (entity,entity_id,locale,field) do update set value=excluded.value, updated_at=now();
-- Tour FAQs (Aigüestortes keeps the WhatsApp number text as-is so the number swap SQL still works)
update tour_faqs set answer='Sí. Cancelación gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero. Para cualquier duda, escríbenos por WhatsApp al +34 672 43 50 80 (solo mensajes).', updated_at=now() where id='3d6a868c-3f79-485d-b5d3-a5ac2663b856';
update tour_faqs set answer='Sí. Cancelación gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero.', updated_at=now() where id='c298778b-d2f3-4c65-97b9-70878c6ae5f2';
update content_translations set updated_at=now(), value = to_jsonb(case locale
  when 'en' then 'Yes. Free cancellation up to 14 days before the trip. After that, we can''t refund your money. For any question, message us on WhatsApp at +34 672 43 50 80 (messages only).'
  when 'fr' then 'Oui. Annulation gratuite jusqu''à 14 jours avant le voyage. Passé ce délai, nous ne pouvons pas vous rembourser. Pour toute question, écrivez-nous sur WhatsApp au +34 672 43 50 80 (messages uniquement).'
  when 'ca' then 'Sí. Cancel·lació gratuïta fins a 14 dies abans del viatge. Després, no et podem retornar els diners. Per a qualsevol dubte, escriu-nos per WhatsApp al +34 672 43 50 80 (només missatges).'
  when 'it' then 'Sì. Cancellazione gratuita fino a 14 giorni prima del viaggio. Dopo, non possiamo restituirti il denaro. Per qualsiasi dubbio, scrivici su WhatsApp al +34 672 43 50 80 (solo messaggi).' end)
where entity='tour_faq' and entity_id='3d6a868c-3f79-485d-b5d3-a5ac2663b856' and field='answer';
-- Blog posts
update posts set content = replace(replace(content::text,
  'La cancelación es gratuita si avisas con más de 15 días de antelación, con reembolso del 100 %.','Cancelación gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero.'),
  'Sí, gratis si cancelas con más de 15 días de antelación, con reembolso del 100 %. A 15 días o menos del viaje no hay reembolso.','Sí. Cancelación gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero.')::jsonb, updated_at=now()
where slug='viajes-organizados-desde-barcelona';
update posts set content = replace(content::text,'Es gratuita hasta 14 días antes de la excursión; a partir de entonces no hay reembolso.','Es gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero.')::jsonb, updated_at=now()
where slug='como-ir-a-carcassonne-desde-barcelona';
update content_translations set updated_at=now(), value = (case locale
 when 'en' then replace(replace(replace(value::text,'Cancellation is free if you cancel more than 15 days before the trip, with a 100 % refund.','Free cancellation up to 14 days before the trip. After that, we can''t refund your money.'),'Yes, free of charge if you cancel more than 15 days before the trip, with a 100 % refund.','Yes. Free cancellation up to 14 days before the trip.'),' 15 days or less before the trip there is no refund.',' After that, we can''t refund your money.')
 when 'fr' then replace(replace(replace(value::text,'L''annulation est gratuite plus de 15 jours avant le voyage, avec un remboursement de 100 %.','Annulation gratuite jusqu''à 14 jours avant le voyage. Passé ce délai, nous ne pouvons pas vous rembourser.'),'Oui, gratuitement si vous annulez plus de 15 jours avant le voyage, avec un remboursement de 100 %.','Oui. Annulation gratuite jusqu''à 14 jours avant le voyage.'),' À 15 jours ou moins du départ, aucun remboursement.',' Passé ce délai, nous ne pouvons pas vous rembourser.')
 when 'ca' then replace(replace(replace(value::text,'La cancel·lació és gratuïta si avises amb més de 15 dies d''antelació, amb reemborsament del 100 %.','Cancel·lació gratuïta fins a 14 dies abans del viatge. Després, no et podem retornar els diners.'),'Sí, gratis si cancel·les amb més de 15 dies d''antelació, amb reemborsament del 100 %.','Sí. Cancel·lació gratuïta fins a 14 dies abans del viatge.'),' A 15 dies o menys del viatge no hi ha reemborsament.',' Després, no et podem retornar els diners.')
 when 'it' then replace(replace(replace(value::text,'La cancellazione è gratuita se avvisi più di 15 giorni prima del viaggio, con rimborso del 100 %.','Cancellazione gratuita fino a 14 giorni prima del viaggio. Dopo, non possiamo restituirti il denaro.'),'Sì, gratis se cancelli più di 15 giorni prima del viaggio, con rimborso del 100 %.','Sì. Cancellazione gratuita fino a 14 giorni prima del viaggio.'),' A 15 giorni o meno dalla partenza non è previsto alcun rimborso.',' Dopo, non possiamo restituirti il denaro.')
 end)::jsonb
where entity='post' and entity_id='289082fa-cd20-47aa-862c-69debc3c3e06' and field='content';
commit;
