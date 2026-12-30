"""2026-12-30 owner: Llo + Puigcerdà is 33 € online + 17 € for the baths, in cash on the day of the trip (was 49 € all in).
Listing card shows only 33 €; the 17 € appears on the trip page (note next to the price, table, exclusions, FAQ).
Text-level replacements on the live rows of the Llo tour (tour, itinerary, FAQs, translations), plus price on tour and departure.
APPLIED 2026-12-30 by hand from /admin (not with this SQL; the SEO descriptions there are shorter, max 160). Also there: winter FAQ and
blog viajes-organizados-desde-barcelona, 5 langs. Do not run again: kept as a record.
Run: python3 -I supabase/content-imports/2026-12-30-llo-precio-dividido.py > supabase/content-imports/2026-12-30-llo-precio-dividido.sql
"""

TOUR = "6e6b9182-ceef-58c5-8f22-b29f28205159"
DEP = "85157a6d-f179-43e2-9e3e-e47a7e2e9b2b"

# (old, new). Order matters: longer strings first.
R = {
    "es": [
        ("Autocar, entrada a los baños y coordinador incluidos.", "Autocar y coordinador incluidos."),
        ("Entrada a los Baños de Llo incluida.", "Pagas 33 € ahora y 17 € en efectivo el día del viaje (entrada a los Baños de Llo)."),
        ("Autocar y entrada a los baños incluidos. Domingo 24 de enero. 49 €.", "Domingo 24 de enero. 33 € + 17 € de los baños, en efectivo el día del viaje."),
        ("Autocar ida y vuelta, entrada a los baños y coordinador a bordo", "Autocar ida y vuelta y coordinador a bordo"),
        ("49 € por persona", "33 € por persona"),
        ("Sí. Los 49 € incluyen el autocar, la entrada a los Baños de Llo y el coordinador a bordo.", "No. Al reservar pagas 33 € por el autocar y el coordinador a bordo. La entrada a los Baños de Llo son 17 €, que pagas en efectivo el día del viaje."),
        ("Entrada incluida.", "Entrada: 17 € en efectivo."),
    ],
    "en": [
        ("Coach, baths entry and coordinator included.", "Coach and coordinator included."),
        ("Entry to the Llo baths included.", "You pay €33 now and €17 in cash on the day of the trip (entry to the Llo baths)."),
        ("Coach and baths entry included. Sunday 24 January. €49.", "Sunday 24 January. €33 + €17 for the baths, in cash on the day of the trip."),
        ("Return coach, baths entry and coordinator on board", "Return coach and coordinator on board"),
        ("€49 per person", "€33 per person"),
        ("Yes. The €49 covers the coach, entry to the Llo baths and the coordinator on board.", "No. When booking you pay €33 for the coach and the coordinator on board. Entry to the Llo baths is €17, paid in cash on the day of the trip."),
        ("Entry included.", "Entry: €17 in cash."),
    ],
    "fr": [
        ("Autocar, entrée aux bains et coordinateur inclus.", "Autocar et coordinateur inclus."),
        ("Entrée aux Bains de Llo incluse.", "Vous payez 33 € maintenant et 17 € en espèces le jour du voyage (entrée aux Bains de Llo)."),
        ("Autocar et entrée aux bains inclus. Dimanche 24 janvier. 49 €.", "Dimanche 24 janvier. 33 € + 17 € pour les bains, en espèces le jour du voyage."),
        ("Autocar aller-retour, entrée aux bains et coordinateur à bord", "Autocar aller-retour et coordinateur à bord"),
        ("49 € par personne", "33 € par personne"),
        ("Oui. Les 49 € comprennent l'autocar, l'entrée aux Bains de Llo et le coordinateur à bord.", "Non. À la réservation, vous payez 33 € pour l'autocar et le coordinateur à bord. L'entrée aux Bains de Llo coûte 17 €, à payer en espèces le jour du voyage."),
        ("Entrée incluse.", "Entrée : 17 € en espèces."),
    ],
    "ca": [
        ("Autocar, entrada als banys i coordinador inclosos.", "Autocar i coordinador inclosos."),
        ("Entrada als Banys de Llo inclosa.", "Pagues 33 € ara i 17 € en efectiu el dia del viatge (entrada als Banys de Llo)."),
        ("Autocar i entrada als banys inclosos. Diumenge 24 de gener. 49 €.", "Diumenge 24 de gener. 33 € + 17 € dels banys, en efectiu el dia del viatge."),
        ("Autocar d'anada i tornada, entrada als banys i coordinador a bord", "Autocar d'anada i tornada i coordinador a bord"),
        ("49 € per persona", "33 € per persona"),
        ("Sí. Els 49 € inclouen l'autocar, l'entrada als Banys de Llo i el coordinador a bord.", "No. En reservar pagues 33 € per l'autocar i el coordinador a bord. L'entrada als Banys de Llo són 17 €, que pagues en efectiu el dia del viatge."),
        ("Entrada inclosa.", "Entrada: 17 € en efectiu."),
    ],
    "it": [
        ("Pullman, ingresso alle terme e coordinatore inclusi.", "Pullman e coordinatore inclusi."),
        ("Ingresso alle terme di Llo incluso.", "Paghi 33 € ora e 17 € in contanti il giorno del viaggio (ingresso alle terme di Llo)."),
        ("Pullman e ingresso alle terme inclusi. Domenica 24 gennaio. 49 €.", "Domenica 24 gennaio. 33 € + 17 € per le terme, in contanti il giorno del viaggio."),
        ("Pullman andata e ritorno, ingresso alle terme e coordinatore a bordo", "Pullman andata e ritorno e coordinatore a bordo"),
        ("49 € a persona", "33 € a persona"),
        ("Sì. I 49 € comprendono il pullman, l'ingresso alle terme di Llo e il coordinatore a bordo.", "No. Alla prenotazione paghi 33 € per il pullman e il coordinatore a bordo. L'ingresso alle terme di Llo costa 17 €, da pagare in contanti il giorno del viaggio."),
        ("Ingresso incluso.", "Ingresso: 17 € in contanti."),
    ],
}

# Table cell "Entrada a los baños: Incluida" (only a cell whose whole text is that word).
CELL = {
    "es": ("Incluida", "17 € en efectivo el día del viaje"),
    "en": ("Included", "€17 in cash on the day of the trip"),
    "fr": ("Incluse", "17 € en espèces le jour du voyage"),
    "ca": ("Inclosa", "17 € en efectiu el dia del viatge"),
    "it": ("Incluso", "17 € in contanti il giorno del viaggio"),
}

# Baths entry moves from the inclusions list to the top of the exclusions list.
ENTRY = {
    "es": ("Entrada a los Baños de Llo", "Entrada a los Baños de Llo: 17 € en efectivo el día del viaje"),
    "en": ("Entry to the Llo baths", "Entry to the Llo baths: €17 in cash on the day of the trip"),
    "fr": ("Entrée aux Bains de Llo", "Entrée aux Bains de Llo : 17 € en espèces le jour du voyage"),
    "ca": ("Entrada als Banys de Llo", "Entrada als Banys de Llo: 17 € en efectiu el dia del viatge"),
    "it": ("Ingresso alle terme di Llo", "Ingresso alle terme di Llo: 17 € in contanti il giorno del viaggio"),
}


def lit(s):
    return "'" + s.replace("'", "''") + "'"


def chain(expr, loc):
    for a, b in R[loc]:
        expr = f"replace({expr}, {lit(a)}, {lit(b)})"
    return expr


def cell(expr, loc):
    """Description only: jsonb prints keys as text/type, so match the table cell in that order."""
    t = '{"type": "tableCell", "content": [{"type": "paragraph", "content": [{"text": "%s", "type": "text"}]}]}'
    a, b = CELL[loc]
    return f"replace({expr}, {lit(t % a)}, {lit(t % b)})"


def incl(col, loc):
    return f"({col} - {lit(ENTRY[loc][0])})"


def excl(col, loc):
    # Remove first so that a second run does not add it twice.
    new = lit(ENTRY[loc][1])
    return f"(jsonb_build_array({new}::text) || ({col} - {new}))"


SUB = f"(select id from public.tour_itinerary where tour_id='{TOUR}' union select id from public.tour_faqs where tour_id='{TOUR}')"
out = ["-- Llo + Puigcerda: 33 EUR online + 17 EUR cash on the day. ALREADY APPLIED by hand from /admin, record only. Generated by 2026-12-30-llo-precio-dividido.py", "begin;"]
out.append(
    "update public.tours set price_from_cents=3300, "
    + ", ".join(f"{c}={chain(c, 'es')}" for c in ("subtitle", "summary", "price_note", "seo_description"))
    + f", description={cell(chain('description::text', 'es'), 'es')}::jsonb"
    + f", inclusions={incl('inclusions', 'es')}, exclusions={excl('exclusions', 'es')}, updated_at=now() where id='{TOUR}';"
)
out.append(f"update public.tour_itinerary set body={chain('body', 'es')} where tour_id='{TOUR}';")
out.append(f"update public.tour_faqs set answer={chain('answer', 'es')} where tour_id='{TOUR}';")
for loc in ("en", "fr", "ca", "it"):
    v = "value"
    out.append(
        "update public.content_translations set value=case field "
        f"when 'inclusions' then {incl(v, loc)} when 'exclusions' then {excl(v, loc)} "
        f"else {cell(chain('value::text', loc), loc)}::jsonb end, updated_at=now() "
        f"where locale='{loc}' and (entity_id='{TOUR}' or entity_id in {SUB});"
    )
out.append(f"update public.tour_departures set price_cents=3300, updated_at=now() where id='{DEP}' and tour_id='{TOUR}';")
out.append("commit;")
print("\n".join(out))
