"""2026-12-28 owner: Les Angles price and extras follow the reference trip the owner sent (33 €, animal reserve 15 €,
ski rental 25 €, snowboard 35 €, Lou Bac paid on site). Our wording and our meeting point. Text-level replacements
on the live rows of the Les Angles tour (tour, itinerary, FAQs, translations), plus price on tour and 31 Jan departure.
Run: python3 -I supabase/content-imports/2026-12-28-les-angles-precio.py > supabase/content-imports/2026-12-28-les-angles-precio.sql
"""

TOUR = "2ac5b335-9bed-57f5-a8ff-975ec9a7d32b"
DEP = "d3680166-cdd3-456c-ac16-798df2a22ca1"

R = {
    "es": [
        ("39 € por persona", "33 € por persona"),
        ("Aprox. 18 €, se paga allí. Osos", "15 €, se paga allí. Osos"),
        ("Aprox. 17 €, se paga allí. Unos 2 km de bajada por el bosque", "Se paga allí. Más de 2,5 km de bajada por el bosque"),
        ("Parque de animales (aprox. 18 €, se paga allí)", "Parque de animales (15 €, se paga allí)"),
        ("Tobogán Lou Bac (aprox. 17 €, se paga allí)", "Tobogán Lou Bac (se paga allí)"),
        (", 39 €.", ", 33 €."),
        ("parque de animales aprox. 18 €, tobogán aprox. 17 €.", "parque de animales 15 €, alquiler de esquí 25 €, snowboard 35 €."),
        ("Forfait y alquiler de esquí o snowboard", "Alquiler de esquí (25 €) o snowboard (35 €) y forfait"),
        ("Unos 55 km de pistas; forfait y alquiler de material allí", "Unos 55 km de pistas. Alquiler allí: esquí 25 €, snowboard 35 €"),
        ("Entrada aparte.", "Entrada aparte (15 €)."),
    ],
    "en": [
        ("€39 per person", "€33 per person"),
        ("About €18, paid on site. Bears", "€15, paid on site. Bears"),
        ("About €17, paid on site. About 2 km down through the forest", "Paid on site. Over 2.5 km down through the forest"),
        ("Animal park (about €18, paid on site)", "Animal park (€15, paid on site)"),
        ("Lou Bac toboggan (about €17, paid on site)", "Lou Bac toboggan (paid on site)"),
        (", €39.", ", €33."),
        ("animal park about €18, toboggan about €17.", "animal park €15, ski rental €25, snowboard €35."),
        ("Ski pass and ski or snowboard rental", "Ski (€25) or snowboard (€35) rental and ski pass"),
        ("About 55 km of slopes; ski pass and rental on site", "About 55 km of slopes. Rental on site: skis €25, snowboard €35"),
        ("Ticket extra.", "Ticket extra (€15)."),
    ],
    "fr": [
        ("39 € par personne", "33 € par personne"),
        ("Env. 18 €, à payer sur place. Ours", "15 €, à payer sur place. Ours"),
        ("Env. 17 €, à payer sur place. Environ 2 km de descente en forêt", "À payer sur place. Plus de 2,5 km de descente en forêt"),
        ("Parc animalier (env. 18 €, à payer sur place)", "Parc animalier (15 €, à payer sur place)"),
        ("Luge Lou Bac (env. 17 €, à payer sur place)", "Luge Lou Bac (à payer sur place)"),
        (", 39 €.", ", 33 €."),
        ("parc animalier env. 18 €, luge env. 17 €.", "parc animalier 15 €, location de ski 25 €, snowboard 35 €."),
        ("Forfait et location de ski ou snowboard", "Location de ski (25 €) ou snowboard (35 €) et forfait"),
        ("Environ 55 km de pistes ; forfait et location sur place", "Environ 55 km de pistes. Location sur place : ski 25 €, snowboard 35 €"),
        ("Entrée en plus.", "Entrée en plus (15 €)."),
    ],
    "ca": [
        ("39 € per persona", "33 € per persona"),
        ("Aprox. 18 €, es paga allà. Óssos", "15 €, es paga allà. Óssos"),
        ("Aprox. 17 €, es paga allà. Uns 2 km de baixada pel bosc", "Es paga allà. Més de 2,5 km de baixada pel bosc"),
        ("Parc d'animals (aprox. 18 €, es paga allà)", "Parc d'animals (15 €, es paga allà)"),
        ("Tobogan Lou Bac (aprox. 17 €, es paga allà)", "Tobogan Lou Bac (es paga allà)"),
        (", 39 €.", ", 33 €."),
        ("parc d'animals aprox. 18 €, tobogan aprox. 17 €.", "parc d'animals 15 €, lloguer d'esquí 25 €, snowboard 35 €."),
        ("Forfet i lloguer d'esquí o snowboard", "Lloguer d'esquí (25 €) o snowboard (35 €) i forfet"),
        ("Uns 55 km de pistes; forfet i lloguer de material allà", "Uns 55 km de pistes. Lloguer allà: esquí 25 €, snowboard 35 €"),
        ("Entrada a part.", "Entrada a part (15 €)."),
    ],
    "it": [
        ("39 € a persona", "33 € a persona"),
        ("Circa 18 €, si paga sul posto. Orsi", "15 €, si paga sul posto. Orsi"),
        ("Circa 17 €, si paga sul posto. Circa 2 km di discesa nel bosco", "Si paga sul posto. Oltre 2,5 km di discesa nel bosco"),
        ("Parco degli animali (circa 18 €, si paga sul posto)", "Parco degli animali (15 €, si paga sul posto)"),
        ("Slittino Lou Bac (circa 17 €, si paga sul posto)", "Slittino Lou Bac (si paga sul posto)"),
        (", 39 €.", ", 33 €."),
        ("parco degli animali circa 18 €, slittino circa 17 €.", "parco degli animali 15 €, noleggio sci 25 €, snowboard 35 €."),
        ("Skipass e noleggio sci o snowboard", "Noleggio sci (25 €) o snowboard (35 €) e skipass"),
        ("Circa 55 km di piste; skipass e noleggio sul posto", "Circa 55 km di piste. Noleggio sul posto: sci 25 €, snowboard 35 €"),
        ("Ingresso a parte.", "Ingresso a parte (15 €)."),
    ],
}


def lit(s):
    return "'" + s.replace("'", "''") + "'"


def chain(expr, loc):
    for a, b in R[loc]:
        expr = f"replace({expr}, {lit(a)}, {lit(b)})"
    return expr


SUB = f"(select id from public.tour_itinerary where tour_id='{TOUR}' union select id from public.tour_faqs where tour_id='{TOUR}')"
out = ["-- Les Angles price/extras 2026-12-28. Generated by 2026-12-28-les-angles-precio.py", "begin;"]
out.append(
    f"insert into public.tours select t.* from public.tours t where t.id='{TOUR}' on conflict (id) do update set "
    f"price_from_cents=3300, price_note={chain('tours.price_note', 'es')}, seo_description={chain('tours.seo_description', 'es')}, "
    f"description={chain('tours.description::text', 'es')}::jsonb, exclusions={chain('tours.exclusions::text', 'es')}::jsonb, updated_at=now();"
)
out.append(
    f"insert into public.tour_itinerary select i.* from public.tour_itinerary i where i.tour_id='{TOUR}' on conflict (id) do update set "
    f"body={chain('tour_itinerary.body', 'es')};"
)
out.append(
    f"insert into public.tour_faqs select f.* from public.tour_faqs f where f.tour_id='{TOUR}' on conflict (id) do update set "
    f"answer={chain('tour_faqs.answer', 'es')};"
)
for loc in ("en", "fr", "ca", "it"):
    out.append(
        "insert into public.content_translations select c.* from public.content_translations c "
        f"where c.locale='{loc}' and (c.entity_id='{TOUR}' or c.entity_id in {SUB}) "
        f"on conflict (entity, entity_id, locale, field) do update set value={chain('content_translations.value::text', loc)}::jsonb, updated_at=now();"
    )
out.append(f"insert into public.tour_departures select d.* from public.tour_departures d where d.id='{DEP}' on conflict (id) do update set price_cents=3300, updated_at=now();")
out.append("commit;")
print("\n".join(out))
