"""Generate the SQL for the new trip "Baños termales de Llo + Puigcerdà" (2026-12-26).

No departures on purpose: the owner wants the trip online without date or time for now.
Run: python3 supabase/content-imports/2026-12-26-llo-puigcerda.py > supabase/content-imports/2026-12-26-llo-puigcerda.sql
The tour is inserted as draft; publishing is a separate one-line update.
"""

import json
import uuid

NS = uuid.UUID("6f1c3a52-8a7e-4f0e-9a51-2b0d6c1e7a10")
SLUG = "banos-termales-llo-puigcerda"
TOUR_ID = str(uuid.uuid5(NS, SLUG))
PHOTO_DIR = f"/photos/tours/{SLUG}"
MAP_URL = "https://www.google.com/maps/search/?api=1&query=41.38700,2.17010"


def uid(*parts: str) -> str:
    return str(uuid.uuid5(NS, "/".join((SLUG, *parts))))


def q(s: str | None) -> str:
    return "null" if s is None else "'" + s.replace("'", "''") + "'"


def j(v) -> str:
    return q(json.dumps(v, ensure_ascii=False)) + "::jsonb"


# file, alt (es), author, licence, licence url, source page
PHOTOS = [
    ("01-banos-de-llo.jpg", "Piscinas al aire libre de los Baños de Llo", "A1AA1A", "CC BY-SA 4.0",
     "https://creativecommons.org/licenses/by-sa/4.0", "https://commons.wikimedia.org/wiki/File:Bains_de_Llo.JPG"),
    ("02-lago-puigcerda.jpg", "Cisnes en el lago de Puigcerdà en invierno", "Sangifetge", "CC BY-SA 4.0",
     "https://creativecommons.org/licenses/by-sa/4.0", "https://commons.wikimedia.org/wiki/File:SwansPuigcerd%C3%A0.jpg"),
    ("03-plaza-puigcerda.jpg", "Plaça dels Herois y el campanario de Puigcerdà", "Mariarosafg", "CC BY-SA 3.0",
     "https://creativecommons.org/licenses/by-sa/3.0", "https://commons.wikimedia.org/wiki/File:Pla%C3%A7a_dels_Herois,_Puigcerd%C3%A0.jpg"),
    ("04-pueblo-de-llo.jpg", "El pueblo de Llo y su iglesia románica", "Jack ma", "CC BY-SA 3.0",
     "https://creativecommons.org/licenses/by-sa/3.0", "https://commons.wikimedia.org/wiki/File:Llo_vue3.JPG"),
    ("05-gargantas-del-segre.jpg", "Gargantas del Segre junto a Llo", "Jack ma", "CC BY-SA 3.0",
     "https://creativecommons.org/licenses/by-sa/3.0", "https://commons.wikimedia.org/wiki/File:Llo_gorges_segre1.JPG"),
    ("06-valle-cerdanya.jpg", "Puigcerdà y el valle de la Cerdanya", "Pere López Brosa", "CC BY-SA 4.0",
     "https://creativecommons.org/licenses/by-sa/4.0", "https://commons.wikimedia.org/wiki/File:Puigcerd%C3%A0_-_P1100350.jpg"),
]
SIZES = {"02-lago-puigcerda.jpg": (1276, 1920), "03-plaza-puigcerda.jpg": (1920, 1272),
         "01-banos-de-llo.jpg": (1920, 1280)}

L = {
    "es": dict(
        title="Baños termales de Llo + Puigcerdà",
        summary="Agua termal al aire libre en el Pirineo francés y paseo por Puigcerdà, con autocar y guía desde Barcelona.",
        area="Cerdanya (Francia)",
        difficulty="Fácil",
        price_note="Entrada a los baños no incluida: de 11 a 18 € según el día, se paga allí.",
        inclusions=["Autocar privado ida y vuelta desde Barcelona", "Guía de Tripcelona todo el día", "Asistencia durante el viaje"],
        exclusions=["Entrada a los Baños de Llo (de 11 a 18 €, se paga allí)", "Comida"],
        packing=["DNI, pasaporte o NIE/TIE en vigor (obligatorio)", "Bañador, toalla y chanclas", "Ropa de abrigo", "Comida o dinero para comer en Puigcerdà"],
        highlights=["Agua termal al aire libre en los Baños de Llo", "El lago de Puigcerdà", "Plaça dels Herois, Puigcerdà", "El pueblo de Llo"],
        meeting="Parada al lado de Plaça de Catalunya, Barcelona. Metro L1/L3 Catalunya.",
        seo_title="Excursión a los Baños de Llo y Puigcerdà desde Barcelona",
        seo_desc="Excursión de un día desde Barcelona a los baños termales de Llo, en el Pirineo francés, y a Puigcerdà, con autocar y guía. Nuevas fechas próximamente. 49 €.",
        intro=[
            "Un baño de agua caliente al aire libre, rodeado de montañas, en pleno invierno. Los Baños de Llo están en la Cerdanya francesa, a pocos kilómetros de la frontera, y su agua sale de la tierra entre 34 y 39 °C.",
            "Pasamos el día entre piscinas exteriores e interiores, jacuzzi, chorros de hidromasaje, sauna y hammam. De vuelta paramos en Puigcerdà para comer y pasear por el pueblo y su lago antes de volver a Barcelona.",
        ],
        glance="De un vistazo", k_dato="Dato", k_det="Detalle",
        rows=[
            ("Precio", "49 € por persona"),
            ("Fechas", "Nuevas fechas próximamente"),
            ("Entrada a los baños", "De 11 a 18 € según el día, se paga allí (no incluida)"),
            ("Agua", "Termal, entre 34 y 39 °C, al aire libre"),
            ("Instalaciones", "Piscina exterior e interior, jacuzzi, chorros, sauna y hammam"),
            ("Incluido", "Autocar ida y vuelta y guía acompañante"),
            ("Por tu cuenta", "Entrada a los baños y comida"),
        ],
        route="La ruta", route_title="Baños de Llo → Puigcerdà",
        good="Bueno saber",
        tips=[
            "Salimos de España: lleva tu DNI, pasaporte o NIE/TIE en vigor (obligatorio).",
            "Lleva bañador, toalla y chanclas. Fuera hace frío: ropa de abrigo para antes y después del baño.",
            "La entrada a los baños (de 11 a 18 € según el día) y la comida no están incluidas.",
        ],
        credits="Créditos de las fotos",
        itin=[
            ("Salida desde Plaça de Catalunya", "Parada al lado de la plaza. Llega 15 minutos antes."),
            ("Llegada a los Baños de Llo", "Tiempo para disfrutar de las piscinas, el jacuzzi, la sauna y el hammam."),
            ("Puigcerdà", "Comida libre y paseo por el pueblo y su lago."),
            ("Regreso a Barcelona", None),
        ],
        faqs=[
            ("¿La entrada a los baños está incluida?", "No. Cuesta de 11 a 18 € según el día y se paga allí."),
            ("¿Necesito documentación?", "Sí. Los baños están en Francia: lleva tu DNI, pasaporte o NIE/TIE en vigor."),
            ("¿Qué tengo que llevar?", "Bañador, toalla, chanclas y ropa de abrigo. Si quieres, comida; si no, comemos en Puigcerdà."),
            ("¿Cuándo es la próxima salida?", "Estamos preparando las nuevas fechas. Escríbenos por WhatsApp y te avisamos."),
        ],
    ),
    "en": dict(
        title="Llo thermal baths + Puigcerdà",
        summary="Open-air thermal water in the French Pyrenees and a stroll around Puigcerdà, with coach and guide from Barcelona.",
        area="Cerdanya (France)",
        difficulty="Easy",
        price_note="Entry to the baths not included: €11 to €18 depending on the day, paid on site.",
        inclusions=["Private coach return trip from Barcelona", "Tripcelona guide all day", "Assistance throughout the trip"],
        exclusions=["Entry to the Llo baths (€11 to €18, paid on site)", "Food"],
        packing=["Valid ID card, passport or NIE/TIE (required)", "Swimsuit, towel and flip-flops", "Warm clothes", "Food or money to eat in Puigcerdà"],
        highlights=["Open-air thermal water at the Llo baths", "Puigcerdà lake", "Plaça dels Herois, Puigcerdà", "The village of Llo"],
        meeting="Bus stop next to Plaça de Catalunya, Barcelona. Metro L1/L3 Catalunya.",
        seo_title="Day trip to the Llo thermal baths and Puigcerdà from Barcelona",
        seo_desc="Day trip from Barcelona to the Llo thermal baths in the French Pyrenees and to Puigcerdà, with coach and guide. New dates coming soon. €49.",
        intro=[
            "A hot bath in the open air, surrounded by mountains, in the middle of winter. The Llo baths are in French Cerdanya, a few kilometres from the border, and their water comes out of the ground at 34 to 39 °C.",
            "We spend the day between outdoor and indoor pools, a jacuzzi, massage jets, a sauna and a hammam. On the way back we stop in Puigcerdà to eat and walk around the town and its lake before heading back to Barcelona.",
        ],
        glance="At a glance", k_dato="Item", k_det="Details",
        rows=[
            ("Price", "€49 per person"),
            ("Dates", "New dates coming soon"),
            ("Entry to the baths", "€11 to €18 depending on the day, paid on site (not included)"),
            ("Water", "Thermal, 34 to 39 °C, open air"),
            ("Facilities", "Outdoor and indoor pool, jacuzzi, jets, sauna and hammam"),
            ("Included", "Return coach and accompanying guide"),
            ("On your own", "Entry to the baths and food"),
        ],
        route="The route", route_title="Llo baths → Puigcerdà",
        good="Good to know",
        tips=[
            "We leave Spain: bring your valid ID card, passport or NIE/TIE (required).",
            "Bring a swimsuit, towel and flip-flops. It is cold outside: warm clothes for before and after the bath.",
            "Entry to the baths (€11 to €18 depending on the day) and food are not included.",
        ],
        credits="Photo credits",
        itin=[
            ("Departure from Plaça de Catalunya", "Bus stop next to the square. Arrive 15 minutes early."),
            ("Arrival at the Llo baths", "Time to enjoy the pools, jacuzzi, sauna and hammam."),
            ("Puigcerdà", "Free time for lunch and a walk around the town and its lake."),
            ("Return to Barcelona", None),
        ],
        faqs=[
            ("Is entry to the baths included?", "No. It costs €11 to €18 depending on the day and is paid on site."),
            ("Do I need ID?", "Yes. The baths are in France: bring your valid ID card, passport or NIE/TIE."),
            ("What should I bring?", "Swimsuit, towel, flip-flops and warm clothes. Bring food if you like; otherwise we eat in Puigcerdà."),
            ("When is the next departure?", "We are preparing the new dates. Message us on WhatsApp and we will let you know."),
        ],
    ),
    "fr": dict(
        title="Bains thermaux de Llo + Puigcerdà",
        summary="Eau thermale en plein air dans les Pyrénées françaises et balade à Puigcerdà, en autocar avec guide depuis Barcelone.",
        area="Cerdagne (France)",
        difficulty="Facile",
        price_note="Entrée aux bains non incluse : de 11 à 18 € selon le jour, à payer sur place.",
        inclusions=["Autocar privé aller-retour depuis Barcelone", "Guide Tripcelona toute la journée", "Assistance pendant le voyage"],
        exclusions=["Entrée aux Bains de Llo (de 11 à 18 €, à payer sur place)", "Repas"],
        packing=["Carte d'identité, passeport ou NIE/TIE en cours de validité (obligatoire)", "Maillot de bain, serviette et tongs", "Vêtements chauds", "Pique-nique ou argent pour manger à Puigcerdà"],
        highlights=["Eau thermale en plein air aux Bains de Llo", "Le lac de Puigcerdà", "Plaça dels Herois, Puigcerdà", "Le village de Llo"],
        meeting="Arrêt à côté de la Plaça de Catalunya, Barcelone. Métro L1/L3 Catalunya.",
        seo_title="Excursion aux Bains de Llo et à Puigcerdà depuis Barcelone",
        seo_desc="Excursion d'une journée depuis Barcelone aux bains thermaux de Llo, dans les Pyrénées françaises, et à Puigcerdà, en autocar avec guide. Nouvelles dates bientôt. 49 €.",
        intro=[
            "Un bain d'eau chaude en plein air, entouré de montagnes, en plein hiver. Les Bains de Llo se trouvent en Cerdagne française, à quelques kilomètres de la frontière, et leur eau sort de terre entre 34 et 39 °C.",
            "Nous passons la journée entre piscines extérieures et intérieures, jacuzzi, jets de massage, sauna et hammam. Au retour, nous nous arrêtons à Puigcerdà pour manger et nous promener dans le village et autour de son lac avant de rentrer à Barcelone.",
        ],
        glance="En bref", k_dato="Info", k_det="Détail",
        rows=[
            ("Prix", "49 € par personne"),
            ("Dates", "Nouvelles dates bientôt"),
            ("Entrée aux bains", "De 11 à 18 € selon le jour, à payer sur place (non incluse)"),
            ("Eau", "Thermale, entre 34 et 39 °C, en plein air"),
            ("Équipements", "Piscine extérieure et intérieure, jacuzzi, jets, sauna et hammam"),
            ("Inclus", "Autocar aller-retour et guide accompagnateur"),
            ("À votre charge", "Entrée aux bains et repas"),
        ],
        route="L'itinéraire", route_title="Bains de Llo → Puigcerdà",
        good="Bon à savoir",
        tips=[
            "Nous sortons d'Espagne : apportez votre carte d'identité, passeport ou NIE/TIE en cours de validité (obligatoire).",
            "Apportez maillot de bain, serviette et tongs. Il fait froid dehors : vêtements chauds pour avant et après le bain.",
            "L'entrée aux bains (de 11 à 18 € selon le jour) et le repas ne sont pas inclus.",
        ],
        credits="Crédits photos",
        itin=[
            ("Départ de la Plaça de Catalunya", "Arrêt à côté de la place. Arrivez 15 minutes avant."),
            ("Arrivée aux Bains de Llo", "Temps libre pour profiter des piscines, du jacuzzi, du sauna et du hammam."),
            ("Puigcerdà", "Déjeuner libre et balade dans le village et autour du lac."),
            ("Retour à Barcelone", None),
        ],
        faqs=[
            ("L'entrée aux bains est-elle incluse ?", "Non. Elle coûte de 11 à 18 € selon le jour et se paie sur place."),
            ("Ai-je besoin de papiers ?", "Oui. Les bains sont en France : apportez votre carte d'identité, passeport ou NIE/TIE en cours de validité."),
            ("Que dois-je apporter ?", "Maillot de bain, serviette, tongs et vêtements chauds. Un pique-nique si vous voulez ; sinon nous mangeons à Puigcerdà."),
            ("Quand est le prochain départ ?", "Nous préparons les nouvelles dates. Écrivez-nous sur WhatsApp et nous vous préviendrons."),
        ],
    ),
    "ca": dict(
        title="Banys termals de Llo + Puigcerdà",
        summary="Aigua termal a l'aire lliure al Pirineu francès i passeig per Puigcerdà, amb autocar i guia des de Barcelona.",
        area="Cerdanya (França)",
        difficulty="Fàcil",
        price_note="Entrada als banys no inclosa: d'11 a 18 € segons el dia, es paga allà.",
        inclusions=["Autocar privat d'anada i tornada des de Barcelona", "Guia de Tripcelona tot el dia", "Assistència durant el viatge"],
        exclusions=["Entrada als Banys de Llo (d'11 a 18 €, es paga allà)", "Menjar"],
        packing=["DNI, passaport o NIE/TIE vigent (obligatori)", "Banyador, tovallola i xancletes", "Roba d'abric", "Menjar o diners per dinar a Puigcerdà"],
        highlights=["Aigua termal a l'aire lliure als Banys de Llo", "L'estany de Puigcerdà", "Plaça dels Herois, Puigcerdà", "El poble de Llo"],
        meeting="Parada al costat de la Plaça de Catalunya, Barcelona. Metro L1/L3 Catalunya.",
        seo_title="Excursió als Banys de Llo i Puigcerdà des de Barcelona",
        seo_desc="Excursió d'un dia des de Barcelona als banys termals de Llo, al Pirineu francès, i a Puigcerdà, amb autocar i guia. Noves dates aviat. 49 €.",
        intro=[
            "Un bany d'aigua calenta a l'aire lliure, envoltat de muntanyes, en ple hivern. Els Banys de Llo són a la Cerdanya francesa, a pocs quilòmetres de la frontera, i la seva aigua surt de la terra entre 34 i 39 °C.",
            "Passem el dia entre piscines exteriors i interiors, jacuzzi, dolls d'hidromassatge, sauna i hammam. De tornada parem a Puigcerdà per dinar i passejar pel poble i el seu estany abans de tornar a Barcelona.",
        ],
        glance="D'un cop d'ull", k_dato="Dada", k_det="Detall",
        rows=[
            ("Preu", "49 € per persona"),
            ("Dates", "Noves dates aviat"),
            ("Entrada als banys", "D'11 a 18 € segons el dia, es paga allà (no inclosa)"),
            ("Aigua", "Termal, entre 34 i 39 °C, a l'aire lliure"),
            ("Instal·lacions", "Piscina exterior i interior, jacuzzi, dolls, sauna i hammam"),
            ("Inclòs", "Autocar d'anada i tornada i guia acompanyant"),
            ("Pel teu compte", "Entrada als banys i menjar"),
        ],
        route="La ruta", route_title="Banys de Llo → Puigcerdà",
        good="Bo de saber",
        tips=[
            "Sortim d'Espanya: porta el DNI, passaport o NIE/TIE vigent (obligatori).",
            "Porta banyador, tovallola i xancletes. A fora fa fred: roba d'abric per a abans i després del bany.",
            "L'entrada als banys (d'11 a 18 € segons el dia) i el menjar no estan inclosos.",
        ],
        credits="Crèdits de les fotos",
        itin=[
            ("Sortida des de la Plaça de Catalunya", "Parada al costat de la plaça. Arriba 15 minuts abans."),
            ("Arribada als Banys de Llo", "Temps per gaudir de les piscines, el jacuzzi, la sauna i el hammam."),
            ("Puigcerdà", "Dinar lliure i passeig pel poble i el seu estany."),
            ("Tornada a Barcelona", None),
        ],
        faqs=[
            ("L'entrada als banys està inclosa?", "No. Costa d'11 a 18 € segons el dia i es paga allà."),
            ("Necessito documentació?", "Sí. Els banys són a França: porta el DNI, passaport o NIE/TIE vigent."),
            ("Què he de portar?", "Banyador, tovallola, xancletes i roba d'abric. Si vols, menjar; si no, dinem a Puigcerdà."),
            ("Quan és la propera sortida?", "Estem preparant les noves dates. Escriu-nos per WhatsApp i t'avisem."),
        ],
    ),
    "it": dict(
        title="Terme di Llo + Puigcerdà",
        summary="Acqua termale all'aperto nei Pirenei francesi e passeggiata a Puigcerdà, con pullman e guida da Barcellona.",
        area="Cerdagna (Francia)",
        difficulty="Facile",
        price_note="Ingresso alle terme non incluso: da 11 a 18 € a seconda del giorno, si paga sul posto.",
        inclusions=["Pullman privato andata e ritorno da Barcellona", "Guida Tripcelona tutto il giorno", "Assistenza durante il viaggio"],
        exclusions=["Ingresso alle terme di Llo (da 11 a 18 €, si paga sul posto)", "Pranzo"],
        packing=["Carta d'identità, passaporto o NIE/TIE validi (obbligatori)", "Costume, asciugamano e infradito", "Abiti caldi", "Pranzo al sacco o soldi per mangiare a Puigcerdà"],
        highlights=["Acqua termale all'aperto alle terme di Llo", "Il lago di Puigcerdà", "Plaça dels Herois, Puigcerdà", "Il paese di Llo"],
        meeting="Fermata accanto a Plaça de Catalunya, Barcellona. Metro L1/L3 Catalunya.",
        seo_title="Gita alle terme di Llo e a Puigcerdà da Barcellona",
        seo_desc="Gita di un giorno da Barcellona alle terme di Llo, nei Pirenei francesi, e a Puigcerdà, con pullman e guida. Nuove date in arrivo. 49 €.",
        intro=[
            "Un bagno caldo all'aperto, circondati dalle montagne, in pieno inverno. Le terme di Llo si trovano nella Cerdagna francese, a pochi chilometri dal confine, e la loro acqua sgorga dalla terra tra 34 e 39 °C.",
            "Passiamo la giornata tra piscine esterne e interne, jacuzzi, getti idromassaggio, sauna e hammam. Al ritorno ci fermiamo a Puigcerdà per mangiare e passeggiare per il paese e intorno al lago prima di rientrare a Barcellona.",
        ],
        glance="In breve", k_dato="Voce", k_det="Dettaglio",
        rows=[
            ("Prezzo", "49 € a persona"),
            ("Date", "Nuove date in arrivo"),
            ("Ingresso alle terme", "Da 11 a 18 € a seconda del giorno, si paga sul posto (non incluso)"),
            ("Acqua", "Termale, tra 34 e 39 °C, all'aperto"),
            ("Strutture", "Piscina esterna e interna, jacuzzi, getti, sauna e hammam"),
            ("Incluso", "Pullman andata e ritorno e guida accompagnatrice"),
            ("A tuo carico", "Ingresso alle terme e pranzo"),
        ],
        route="Il percorso", route_title="Terme di Llo → Puigcerdà",
        good="Buono a sapersi",
        tips=[
            "Usciamo dalla Spagna: porta la carta d'identità, il passaporto o il NIE/TIE validi (obbligatori).",
            "Porta costume, asciugamano e infradito. Fuori fa freddo: abiti caldi per prima e dopo il bagno.",
            "L'ingresso alle terme (da 11 a 18 € a seconda del giorno) e il pranzo non sono inclusi.",
        ],
        credits="Crediti delle foto",
        itin=[
            ("Partenza da Plaça de Catalunya", "Fermata accanto alla piazza. Arriva 15 minuti prima."),
            ("Arrivo alle terme di Llo", "Tempo per goderti piscine, jacuzzi, sauna e hammam."),
            ("Puigcerdà", "Pranzo libero e passeggiata per il paese e intorno al lago."),
            ("Rientro a Barcellona", None),
        ],
        faqs=[
            ("L'ingresso alle terme è incluso?", "No. Costa da 11 a 18 € a seconda del giorno e si paga sul posto."),
            ("Servono documenti?", "Sì. Le terme sono in Francia: porta la carta d'identità, il passaporto o il NIE/TIE validi."),
            ("Cosa devo portare?", "Costume, asciugamano, infradito e abiti caldi. Se vuoi, il pranzo; altrimenti mangiamo a Puigcerdà."),
            ("Quando è la prossima partenza?", "Stiamo preparando le nuove date. Scrivici su WhatsApp e ti avvisiamo."),
        ],
    ),
}


def text(t):
    return {"type": "text", "text": t}


def para(t):
    return {"type": "paragraph", "content": [text(t)]}


def h3(t):
    return {"type": "heading", "attrs": {"level": 3}, "content": [text(t)]}


def cell(kind, t):
    return {"type": kind, "content": [para(t)]}


def description(c):
    rows = [{"type": "tableRow", "content": [cell("tableHeader", c["k_dato"]), cell("tableHeader", c["k_det"])]}]
    rows += [{"type": "tableRow", "content": [cell("tableHeader", a), cell("tableCell", b)]} for a, b in c["rows"]]
    credit_items = [
        {"type": "listItem", "content": [{"type": "paragraph", "content": [
            text(f"{alt}: {author}, "),
            {"type": "text", "text": lic, "marks": [{"type": "link", "attrs": {"href": lu}}]},
            text(" · "),
            {"type": "text", "text": "Wikimedia Commons", "marks": [{"type": "link", "attrs": {"href": src}}]},
        ]}]}
        for (_f, alt, author, lic, lu, src) in PHOTOS
    ]
    return {
        "type": "doc",
        "content": [
            *[para(p) for p in c["intro"]],
            h3(c["glance"]),
            {"type": "table", "content": rows},
            h3(c["route"]),
            {"type": "routeMap", "attrs": {"title": c["route_title"], "points": [
                {"lat": 42.4505, "lng": 2.0636, "name": "Baños de Llo" if c is L["es"] else c["route_title"].split(" → ")[0]},
                {"lat": 42.4318, "lng": 1.9280, "name": "Puigcerdà"},
            ]}},
            h3(c["good"]),
            {"type": "bulletList", "content": [{"type": "listItem", "content": [para(t)]} for t in c["tips"]]},
            h3(c["credits"]),
            {"type": "bulletList", "content": credit_items},
        ],
    }


def main():
    es = L["es"]
    out = ["-- Baños termales de Llo + Puigcerdà (draft, no departures). Generated by 2026-12-26-llo-puigcerda.py", "begin;"]
    out.append(
        "insert into public.tours (id, slug, title, subtitle, summary, area, area_slug, duration_minutes, difficulty, "
        "price_from_cents, price_note, description, highlights, inclusions, exclusions, packing_list, meeting_point, map_url, "
        "seo_title, seo_description, status) values ("
        + ", ".join([
            q(TOUR_ID), q(SLUG), q(es["title"]), q(es["summary"]), q(es["summary"]), q(es["area"]), q("cerdanya"),
            "660", q(es["difficulty"]), "4900", q(es["price_note"]), j(description(es)), j(es["highlights"]),
            j(es["inclusions"]), j(es["exclusions"]), j(es["packing"]), q(es["meeting"]), q(MAP_URL),
            q(es["seo_title"]), q(es["seo_desc"]), "'draft'",
        ])
        + ") on conflict (id) do update set title=excluded.title, subtitle=excluded.subtitle, summary=excluded.summary, "
        "area=excluded.area, price_from_cents=excluded.price_from_cents, price_note=excluded.price_note, "
        "description=excluded.description, highlights=excluded.highlights, inclusions=excluded.inclusions, "
        "exclusions=excluded.exclusions, packing_list=excluded.packing_list, meeting_point=excluded.meeting_point, "
        "seo_title=excluded.seo_title, seo_description=excluded.seo_description, updated_at=now();"
    )
    for i, (f, alt, *_rest) in enumerate(PHOTOS):
        mid, iid = uid("media", f), uid("img", f)
        w, h = SIZES.get(f, (1920, 1440))
        path = f"placeholder/{SLUG}/{f}"
        out.append(
            f"insert into public.media (id, bucket, path, alt, width, height, mime, source_url) values ({q(mid)}, 'media', {q(path)}, {q(alt)}, {w}, {h}, 'image/jpeg', {q(PHOTO_DIR + '/' + f)}) on conflict (id) do update set alt=excluded.alt, source_url=excluded.source_url;"
        )
        out.append(
            f"insert into public.tour_images (id, tour_id, media_id, storage_path, alt, sort_order) values ({q(iid)}, {q(TOUR_ID)}, {q(mid)}, {q(path)}, {q(alt)}, {i}) on conflict (id) do update set alt=excluded.alt, sort_order=excluded.sort_order;"
        )
    for i, (title, body) in enumerate(es["itin"]):
        out.append(
            f"insert into public.tour_itinerary (id, tour_id, sort_order, time_label, title, body) values ({q(uid('itin', str(i)))}, {q(TOUR_ID)}, {i}, null, {q(title)}, {q(body)}) on conflict (id) do update set title=excluded.title, body=excluded.body, time_label=null;"
        )
    for i, (qq, a) in enumerate(es["faqs"]):
        out.append(
            f"insert into public.tour_faqs (id, tour_id, question, answer, sort_order) values ({q(uid('faq', str(i)))}, {q(TOUR_ID)}, {q(qq)}, {q(a)}, {i}) on conflict (id) do update set question=excluded.question, answer=excluded.answer;"
        )
    tr = []
    for loc in ("en", "fr", "ca", "it"):
        c = L[loc]
        fields = {
            "title": c["title"], "summary": c["summary"], "area": c["area"], "difficulty": c["difficulty"],
            "price_note": c["price_note"], "inclusions": c["inclusions"], "exclusions": c["exclusions"],
            "packing_list": c["packing"], "highlights": c["highlights"], "meeting_point": c["meeting"],
            "seo_title": c["seo_title"], "seo_description": c["seo_desc"], "description": description(c),
        }
        tr += [("tour", TOUR_ID, loc, k, v) for k, v in fields.items()]
        for i, (title, body) in enumerate(c["itin"]):
            tr.append(("tour_itinerary", uid("itin", str(i)), loc, "title", title))
            if body:
                tr.append(("tour_itinerary", uid("itin", str(i)), loc, "body", body))
        for i, (qq, a) in enumerate(c["faqs"]):
            tr.append(("tour_faq", uid("faq", str(i)), loc, "question", qq))
            tr.append(("tour_faq", uid("faq", str(i)), loc, "answer", a))
    for e, eid, loc, k, v in tr:
        out.append(
            f"insert into public.content_translations (entity, entity_id, locale, field, value, updated_at) values ({q(e)}, {q(eid)}, {q(loc)}, {q(k)}, {j(v)}, now()) on conflict (entity, entity_id, locale, field) do update set value=excluded.value, updated_at=now();"
        )
    out.append("commit;")
    print("\n".join(out))


if __name__ == "__main__":
    main()
