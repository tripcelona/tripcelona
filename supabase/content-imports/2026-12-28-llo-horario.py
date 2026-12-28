"""2026-12-28 owner: Llo + Puigcerdà follows the reference trip the owner sent (schedule, baths entry included,
coordinator on board, one adult price 49 €). Our own meeting point (Plaça de Catalunya) and our own wording.
Reuses the 2026-12-26 generator and overrides the content. Run with python3 -I from the repo root:
python3 -I supabase/content-imports/2026-12-28-llo-horario.py > supabase/content-imports/2026-12-28-llo-horario.sql
"""

import importlib.util
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("llo", HERE / "2026-12-26-llo-puigcerda.py")
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)

TIMES = ["06:50", None, "11:00–13:30", "13:30", "14:00–16:30", "16:30", "~19:00"]

O = {
    "es": dict(
        summary="Agua termal al aire libre en el Pirineo francés y tarde en Puigcerdà. Autocar, entrada a los baños y coordinador incluidos.",
        price_note="Entrada a los Baños de Llo incluida.",
        inclusions=["Autocar ida y vuelta desde Barcelona", "Entrada a los Baños de Llo", "Coordinador de Tripcelona a bordo"],
        exclusions=["Comida y bebida", "Visita guiada: el día es libre, a tu ritmo"],
        seo_desc="Excursión de un día desde Barcelona a los baños termales de Llo (Pirineo francés) y Puigcerdà. Autocar y entrada a los baños incluidos. Domingo 24 de enero. 49 €.",
        rows=[
            ("Precio", "49 € por persona"),
            ("Fecha", "Domingo 24 de enero de 2027"),
            ("Horario", "Salida a las 06:50, vuelta a Barcelona hacia las 19:00"),
            ("Entrada a los baños", "Incluida"),
            ("Agua", "Termal, entre 34 y 39 °C, al aire libre"),
            ("Instalaciones", "Piscina exterior e interior, jacuzzi, chorros, sauna y hammam"),
            ("Incluido", "Autocar ida y vuelta, entrada a los baños y coordinador a bordo"),
            ("Por tu cuenta", "Comida y bebida"),
        ],
        tips=[
            "Salimos de España: lleva tu DNI, pasaporte o NIE/TIE en vigor (obligatorio).",
            "Lleva bañador, toalla y chanclas. Fuera hace frío: ropa de abrigo para antes y después del baño.",
            "La comida no está incluida: puedes llevarla o comer en Puigcerdà.",
        ],
        itin=[
            ("Salida desde Plaça de Catalunya", "Parada al lado de la plaza. Llega 15 minutos antes."),
            ("Parada en un área de servicio", "Para tomar un café y estirar las piernas."),
            ("Baños de Llo", "Llegamos hacia las 11:00. Tiempo libre en las piscinas, el jacuzzi, la sauna y el hammam. Entrada incluida."),
            ("Salida hacia Puigcerdà", None),
            ("Puigcerdà", "Comida libre y paseo por el pueblo y su lago."),
            ("Regreso a Barcelona", None),
            ("Llegada a Barcelona", "A Plaça de Catalunya."),
        ],
        faqs=[
            ("¿La entrada a los baños está incluida?", "Sí. Los 49 € incluyen el autocar, la entrada a los Baños de Llo y el coordinador a bordo."),
            ("¿Necesito documentación?", "Sí. Los baños están en Francia: lleva tu DNI, pasaporte o NIE/TIE en vigor."),
            ("¿Qué tengo que llevar?", "Bañador, toalla, chanclas y ropa de abrigo. La comida no está incluida: llévala o come en Puigcerdà."),
            ("¿Cuándo es la próxima salida?", "El domingo 24 de enero de 2027. Salida a las 06:50 desde Plaça de Catalunya y vuelta hacia las 19:00."),
        ],
    ),
    "en": dict(
        summary="Open-air thermal water in the French Pyrenees and an afternoon in Puigcerdà. Coach, baths entry and coordinator included.",
        price_note="Entry to the Llo baths included.",
        inclusions=["Return coach from Barcelona", "Entry to the Llo baths", "Tripcelona coordinator on board"],
        exclusions=["Food and drinks", "Guided visit: the day is free, at your own pace"],
        seo_desc="Day trip from Barcelona to the Llo thermal baths (French Pyrenees) and Puigcerdà. Coach and baths entry included. Sunday 24 January. €49.",
        rows=[
            ("Price", "€49 per person"),
            ("Date", "Sunday 24 January 2027"),
            ("Times", "Departure 06:50, back in Barcelona around 19:00"),
            ("Entry to the baths", "Included"),
            ("Water", "Thermal, 34 to 39 °C, open air"),
            ("Facilities", "Outdoor and indoor pool, jacuzzi, jets, sauna and hammam"),
            ("Included", "Return coach, baths entry and coordinator on board"),
            ("On your own", "Food and drinks"),
        ],
        tips=[
            "We leave Spain: bring your valid ID card, passport or NIE/TIE (required).",
            "Bring a swimsuit, towel and flip-flops. It is cold outside: warm clothes for before and after the bath.",
            "Food is not included: bring your own or eat in Puigcerdà.",
        ],
        itin=[
            ("Departure from Plaça de Catalunya", "Bus stop next to the square. Arrive 15 minutes early."),
            ("Stop at a service area", "Time for a coffee and to stretch your legs."),
            ("Llo baths", "We arrive around 11:00. Free time in the pools, jacuzzi, sauna and hammam. Entry included."),
            ("Leave for Puigcerdà", None),
            ("Puigcerdà", "Free time for lunch and a walk around the town and its lake."),
            ("Return to Barcelona", None),
            ("Arrival in Barcelona", "At Plaça de Catalunya."),
        ],
        faqs=[
            ("Is entry to the baths included?", "Yes. The €49 covers the coach, entry to the Llo baths and the coordinator on board."),
            ("Do I need ID?", "Yes. The baths are in France: bring your valid ID card, passport or NIE/TIE."),
            ("What should I bring?", "Swimsuit, towel, flip-flops and warm clothes. Food is not included: bring your own or eat in Puigcerdà."),
            ("When is the next departure?", "Sunday 24 January 2027. Departure at 06:50 from Plaça de Catalunya, back around 19:00."),
        ],
    ),
    "fr": dict(
        summary="Eau thermale en plein air dans les Pyrénées françaises et après-midi à Puigcerdà. Autocar, entrée aux bains et coordinateur inclus.",
        price_note="Entrée aux Bains de Llo incluse.",
        inclusions=["Autocar aller-retour depuis Barcelone", "Entrée aux Bains de Llo", "Coordinateur Tripcelona à bord"],
        exclusions=["Repas et boissons", "Visite guidée : la journée est libre, à votre rythme"],
        seo_desc="Excursion d'une journée depuis Barcelone aux bains thermaux de Llo (Pyrénées françaises) et à Puigcerdà. Autocar et entrée aux bains inclus. Dimanche 24 janvier. 49 €.",
        rows=[
            ("Prix", "49 € par personne"),
            ("Date", "Dimanche 24 janvier 2027"),
            ("Horaires", "Départ à 6 h 50, retour à Barcelone vers 19 h"),
            ("Entrée aux bains", "Incluse"),
            ("Eau", "Thermale, entre 34 et 39 °C, en plein air"),
            ("Équipements", "Piscine extérieure et intérieure, jacuzzi, jets, sauna et hammam"),
            ("Inclus", "Autocar aller-retour, entrée aux bains et coordinateur à bord"),
            ("À votre charge", "Repas et boissons"),
        ],
        tips=[
            "Nous sortons d'Espagne : apportez votre carte d'identité, passeport ou NIE/TIE en cours de validité (obligatoire).",
            "Apportez maillot de bain, serviette et tongs. Il fait froid dehors : vêtements chauds pour avant et après le bain.",
            "Le repas n'est pas inclus : apportez-le ou mangez à Puigcerdà.",
        ],
        itin=[
            ("Départ de la Plaça de Catalunya", "Arrêt à côté de la place. Arrivez 15 minutes avant."),
            ("Arrêt sur une aire de service", "Le temps d'un café et de se dégourdir les jambes."),
            ("Bains de Llo", "Arrivée vers 11 h. Temps libre dans les piscines, le jacuzzi, le sauna et le hammam. Entrée incluse."),
            ("Départ vers Puigcerdà", None),
            ("Puigcerdà", "Déjeuner libre et balade dans le village et autour du lac."),
            ("Retour à Barcelone", None),
            ("Arrivée à Barcelone", "À la Plaça de Catalunya."),
        ],
        faqs=[
            ("L'entrée aux bains est-elle incluse ?", "Oui. Les 49 € comprennent l'autocar, l'entrée aux Bains de Llo et le coordinateur à bord."),
            ("Ai-je besoin de papiers ?", "Oui. Les bains sont en France : apportez votre carte d'identité, passeport ou NIE/TIE en cours de validité."),
            ("Que dois-je apporter ?", "Maillot de bain, serviette, tongs et vêtements chauds. Le repas n'est pas inclus : apportez-le ou mangez à Puigcerdà."),
            ("Quand est le prochain départ ?", "Le dimanche 24 janvier 2027. Départ à 6 h 50 de la Plaça de Catalunya, retour vers 19 h."),
        ],
    ),
    "ca": dict(
        summary="Aigua termal a l'aire lliure al Pirineu francès i tarda a Puigcerdà. Autocar, entrada als banys i coordinador inclosos.",
        price_note="Entrada als Banys de Llo inclosa.",
        inclusions=["Autocar d'anada i tornada des de Barcelona", "Entrada als Banys de Llo", "Coordinador de Tripcelona a bord"],
        exclusions=["Menjar i beguda", "Visita guiada: el dia és lliure, al teu ritme"],
        seo_desc="Excursió d'un dia des de Barcelona als banys termals de Llo (Pirineu francès) i Puigcerdà. Autocar i entrada als banys inclosos. Diumenge 24 de gener. 49 €.",
        rows=[
            ("Preu", "49 € per persona"),
            ("Data", "Diumenge 24 de gener de 2027"),
            ("Horari", "Sortida a les 06:50, tornada a Barcelona cap a les 19:00"),
            ("Entrada als banys", "Inclosa"),
            ("Aigua", "Termal, entre 34 i 39 °C, a l'aire lliure"),
            ("Instal·lacions", "Piscina exterior i interior, jacuzzi, dolls, sauna i hammam"),
            ("Inclòs", "Autocar d'anada i tornada, entrada als banys i coordinador a bord"),
            ("Pel teu compte", "Menjar i beguda"),
        ],
        tips=[
            "Sortim d'Espanya: porta el DNI, passaport o NIE/TIE vigent (obligatori).",
            "Porta banyador, tovallola i xancletes. A fora fa fred: roba d'abric per a abans i després del bany.",
            "El menjar no està inclòs: porta'l o dina a Puigcerdà.",
        ],
        itin=[
            ("Sortida des de la Plaça de Catalunya", "Parada al costat de la plaça. Arriba 15 minuts abans."),
            ("Parada en una àrea de servei", "Per prendre un cafè i estirar les cames."),
            ("Banys de Llo", "Hi arribem cap a les 11:00. Temps lliure a les piscines, el jacuzzi, la sauna i el hammam. Entrada inclosa."),
            ("Sortida cap a Puigcerdà", None),
            ("Puigcerdà", "Dinar lliure i passeig pel poble i el seu estany."),
            ("Tornada a Barcelona", None),
            ("Arribada a Barcelona", "A la Plaça de Catalunya."),
        ],
        faqs=[
            ("L'entrada als banys està inclosa?", "Sí. Els 49 € inclouen l'autocar, l'entrada als Banys de Llo i el coordinador a bord."),
            ("Necessito documentació?", "Sí. Els banys són a França: porta el DNI, passaport o NIE/TIE vigent."),
            ("Què he de portar?", "Banyador, tovallola, xancletes i roba d'abric. El menjar no està inclòs: porta'l o dina a Puigcerdà."),
            ("Quan és la propera sortida?", "El diumenge 24 de gener de 2027. Sortida a les 06:50 des de la Plaça de Catalunya i tornada cap a les 19:00."),
        ],
    ),
    "it": dict(
        summary="Acqua termale all'aperto nei Pirenei francesi e pomeriggio a Puigcerdà. Pullman, ingresso alle terme e coordinatore inclusi.",
        price_note="Ingresso alle terme di Llo incluso.",
        inclusions=["Pullman andata e ritorno da Barcellona", "Ingresso alle terme di Llo", "Coordinatore Tripcelona a bordo"],
        exclusions=["Cibo e bevande", "Visita guidata: la giornata è libera, al tuo ritmo"],
        seo_desc="Gita di un giorno da Barcellona alle terme di Llo (Pirenei francesi) e a Puigcerdà. Pullman e ingresso alle terme inclusi. Domenica 24 gennaio. 49 €.",
        rows=[
            ("Prezzo", "49 € a persona"),
            ("Data", "Domenica 24 gennaio 2027"),
            ("Orari", "Partenza alle 06:50, rientro a Barcellona verso le 19:00"),
            ("Ingresso alle terme", "Incluso"),
            ("Acqua", "Termale, tra 34 e 39 °C, all'aperto"),
            ("Strutture", "Piscina esterna e interna, jacuzzi, getti, sauna e hammam"),
            ("Incluso", "Pullman andata e ritorno, ingresso alle terme e coordinatore a bordo"),
            ("A tuo carico", "Cibo e bevande"),
        ],
        tips=[
            "Usciamo dalla Spagna: porta la carta d'identità, il passaporto o il NIE/TIE validi (obbligatori).",
            "Porta costume, asciugamano e infradito. Fuori fa freddo: abiti caldi per prima e dopo il bagno.",
            "Il pranzo non è incluso: portalo o mangia a Puigcerdà.",
        ],
        itin=[
            ("Partenza da Plaça de Catalunya", "Fermata accanto alla piazza. Arriva 15 minuti prima."),
            ("Sosta in un'area di servizio", "Per un caffè e sgranchirsi le gambe."),
            ("Terme di Llo", "Arriviamo verso le 11:00. Tempo libero tra piscine, jacuzzi, sauna e hammam. Ingresso incluso."),
            ("Partenza per Puigcerdà", None),
            ("Puigcerdà", "Pranzo libero e passeggiata per il paese e intorno al lago."),
            ("Rientro a Barcellona", None),
            ("Arrivo a Barcellona", "A Plaça de Catalunya."),
        ],
        faqs=[
            ("L'ingresso alle terme è incluso?", "Sì. I 49 € comprendono il pullman, l'ingresso alle terme di Llo e il coordinatore a bordo."),
            ("Servono documenti?", "Sì. Le terme sono in Francia: porta la carta d'identità, il passaporto o il NIE/TIE validi."),
            ("Cosa devo portare?", "Costume, asciugamano, infradito e abiti caldi. Il pranzo non è incluso: portalo o mangia a Puigcerdà."),
            ("Quando è la prossima partenza?", "Domenica 24 gennaio 2027. Partenza alle 06:50 da Plaça de Catalunya, rientro verso le 19:00."),
        ],
    ),
}

for loc, over in O.items():
    g.L[loc].update(over)

# 2026-12-27 owner rule: departure point is Plaça Universitat (pin unchanged).
def _uni(v):
    if isinstance(v, str):
        return v.replace("L1/L3 Catalunya", "L1/L2 Universitat").replace("Plaça de Catalunya", "Plaça Universitat")
    if isinstance(v, list):
        return [_uni(x) for x in v]
    if isinstance(v, tuple):
        return tuple(_uni(x) for x in v)
    return v

for loc in g.L:
    g.L[loc] = {k: _uni(v) for k, v in g.L[loc].items()}
g.MAP_URL = "https://www.google.com/maps/search/?api=1&query=41.38620,2.16530"


def main():
    import contextlib
    import io

    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        g.main()
    lines = buf.getvalue().splitlines()
    out = []
    for line in lines:
        if line.startswith("insert into public.tours "):
            line = line.replace(", 'cerdanya', 660, ", ", 'cerdanya', 730, ").replace("duration_minutes=excluded.duration_minutes, ", "")
            line = line.replace("updated_at=now();", "duration_minutes=excluded.duration_minutes, updated_at=now();")
        if line.startswith("insert into public.tour_itinerary "):
            idx = len([o for o in out if o.startswith("insert into public.tour_itinerary ")])
            t = TIMES[idx]
            line = line.replace(f", {idx}, null, ", f", {idx}, {g.q(t)}, ", 1).replace("time_label=null", "time_label=excluded.time_label")
        out.append(line)
    out.insert(-1, "update public.tour_departures set starts_at='2027-01-24 06:50 Europe/Madrid', ends_at='2027-01-24 19:00 Europe/Madrid' where id='85157a6d-f179-43e2-9e3e-e47a7e2e9b2b';")
    print("\n".join(out))


main()
