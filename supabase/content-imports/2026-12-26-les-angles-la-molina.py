"""Generate the SQL for two new snow trips (2026-12-26): Les Angles and La Molina.

No departures on purpose: the owner wants the trips online without date or time for now.
Run: python3 supabase/content-imports/2026-12-26-les-angles-la-molina.py [published|draft] > ....sql
La Molina is a new tour; the old draft "nieve-la-molina-puigcerda" stays as it is and its
redirect now points to the new page.
"""

import json
import sys
import uuid

NS = uuid.UUID("6f1c3a52-8a7e-4f0e-9a51-2b0d6c1e7a10")
MAP_URL = "https://www.google.com/maps/search/?api=1&query=41.38700,2.17010"
STATUS = sys.argv[1] if len(sys.argv) > 1 else "draft"
OLD_MOLINA_REDIRECT = "5cc3a6b6-445a-453d-b386-1478806ad9af"

SA3 = ("CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0")
SA4 = ("CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0")
BY25 = ("CC BY 2.5", "https://creativecommons.org/licenses/by/2.5")
BY3 = ("CC BY 3.0", "https://creativecommons.org/licenses/by/3.0")


def q(s):
    return "null" if s is None else "'" + s.replace("'", "''") + "'"


def j(v):
    return q(json.dumps(v, ensure_ascii=False)) + "::jsonb"


def text(t):
    return {"type": "text", "text": t}


def para(t):
    return {"type": "paragraph", "content": [text(t)]}


def h3(t):
    return {"type": "heading", "attrs": {"level": 3}, "content": [text(t)]}


def cell(kind, t):
    return {"type": kind, "content": [para(t)]}


def link(t, href):
    return {"type": "text", "text": t, "marks": [{"type": "link", "attrs": {"href": href}}]}


SHARED = {
    "es": dict(k_dato="Dato", k_det="Detalle", glance="De un vistazo", route="La ruta", good="Bueno saber",
               credits="Créditos de las fotos", difficulty="Fácil",
               meeting="Parada al lado de Plaça de Catalunya, Barcelona. Metro L1/L3 Catalunya.",
               inclusions=["Autocar privado ida y vuelta desde Barcelona", "Guía de Tripcelona todo el día", "Asistencia durante el viaje"]),
    "en": dict(k_dato="Item", k_det="Details", glance="At a glance", route="The route", good="Good to know",
               credits="Photo credits", difficulty="Easy",
               meeting="Bus stop next to Plaça de Catalunya, Barcelona. Metro L1/L3 Catalunya.",
               inclusions=["Private coach return trip from Barcelona", "Tripcelona guide all day", "Assistance throughout the trip"]),
    "fr": dict(k_dato="Info", k_det="Détail", glance="En bref", route="L'itinéraire", good="Bon à savoir",
               credits="Crédits photos", difficulty="Facile",
               meeting="Arrêt à côté de la Plaça de Catalunya, Barcelone. Métro L1/L3 Catalunya.",
               inclusions=["Autocar privé aller-retour depuis Barcelone", "Guide Tripcelona toute la journée", "Assistance pendant le voyage"]),
    "ca": dict(k_dato="Dada", k_det="Detall", glance="D'un cop d'ull", route="La ruta", good="Bo de saber",
               credits="Crèdits de les fotos", difficulty="Fàcil",
               meeting="Parada al costat de la Plaça de Catalunya, Barcelona. Metro L1/L3 Catalunya.",
               inclusions=["Autocar privat d'anada i tornada des de Barcelona", "Guia de Tripcelona tot el dia", "Assistència durant el viatge"]),
    "it": dict(k_dato="Voce", k_det="Dettaglio", glance="In breve", route="Il percorso", good="Buono a sapersi",
               credits="Crediti delle foto", difficulty="Facile",
               meeting="Fermata accanto a Plaça de Catalunya, Barcellona. Metro L1/L3 Catalunya.",
               inclusions=["Pullman privato andata e ritorno da Barcellona", "Guida Tripcelona tutto il giorno", "Assistenza durante il viaggio"]),
}

PRICE = {"les-angles": int(sys.argv[2]) if len(sys.argv) > 2 else 39,
         "la-molina": int(sys.argv[3]) if len(sys.argv) > 3 else 35}


def price_txt(loc, eur):
    return {"es": f"{eur} € por persona", "en": f"€{eur} per person", "fr": f"{eur} € par personne",
            "ca": f"{eur} € per persona", "it": f"{eur} € a persona"}[loc]


def les_angles(eur):
    return dict(
        slug="les-angles-nieve-animales-tobogan",
        area_slug="capcir",
        duration=720,
        points=[(42.5786, 2.0732, "Les Angles"), (42.5655, 2.0605, None)],
        photos=PHOTOS_ANGLES,
        L={
            "es": dict(
                title="Les Angles: nieve, animales y tobogán",
                summary="Un día de nieve en el Pirineo francés: esquí, el parque de animales y el tobogán Lou Bac, con autocar y guía desde Barcelona.",
                area="Capcir (Francia)",
                price_note="Actividades aparte, se pagan allí: parque de animales aprox. 18 €, tobogán aprox. 17 €.",
                exclusions=["Parque de animales (aprox. 18 €, se paga allí)", "Tobogán Lou Bac (aprox. 17 €, se paga allí)", "Forfait y alquiler de esquí o snowboard", "Comida"],
                packing=["DNI, pasaporte o NIE/TIE en vigor (obligatorio)", "Ropa de nieve o de abrigo", "Guantes, gorro y gafas de sol", "Comida o dinero para comer allí"],
                highlights=["La estación de Les Angles", "El parque de animales", "Nieve en el Pirineo francés", "El pueblo de Les Angles"],
                seo_title="Excursión a Les Angles desde Barcelona: nieve, animales y tobogán",
                seo_desc=f"Excursión de un día desde Barcelona a Les Angles, en el Pirineo francés: nieve, parque de animales y tobogán Lou Bac. Autocar y guía. Nuevas fechas próximamente. {eur} €.",
                intro=[
                    "Les Angles es un pueblo de montaña del Pirineo francés, en el Capcir, con una de las estaciones de esquí más grandes de la zona: unos 55 km de pistas entre pinares, hasta 2.400 metros.",
                    "Cada uno elige su plan: esquiar o hacer snowboard, ver osos, lobos, linces y renos en el parque de animales, bajar por el bosque en el tobogán Lou Bac (unos 2 km) o simplemente disfrutar de la nieve y del pueblo.",
                ],
                rows=[
                    ("Precio", price_txt("es", eur)),
                    ("Fechas", "Nuevas fechas próximamente"),
                    ("Parque de animales", "Aprox. 18 €, se paga allí. Osos, lobos, linces, renos y bisontes en semilibertad, a 1.800 m"),
                    ("Tobogán Lou Bac", "Aprox. 17 €, se paga allí. Unos 2 km de bajada por el bosque"),
                    ("Esquí y snowboard", "Unos 55 km de pistas; forfait y alquiler de material allí"),
                    ("Incluido", "Autocar ida y vuelta y guía acompañante"),
                    ("Por tu cuenta", "Actividades, forfait, alquiler y comida"),
                ],
                route_title="Les Angles → Parque de animales",
                park="Parque de animales",
                tips=[
                    "Salimos de España: lleva tu DNI, pasaporte o NIE/TIE en vigor (obligatorio).",
                    "No hace falta saber esquiar: hay planes para todos.",
                    "Lleva ropa de nieve o de abrigo, guantes y gafas de sol.",
                    "Las actividades, el forfait, el alquiler de material y la comida no están incluidos.",
                ],
                itin=[
                    ("Salida desde Plaça de Catalunya", "Parada al lado de la plaza. Llega 15 minutos antes."),
                    ("Llegada a Les Angles", "Tiempo libre: esquí o snowboard, tobogán Lou Bac o paseo por el pueblo."),
                    ("Parque de animales (opcional)", "Vamos en grupo al parque, a 2 km del pueblo. Entrada aparte."),
                    ("Regreso a Barcelona", None),
                ],
                faqs=[
                    ("¿Necesito saber esquiar?", "No. Puedes ir al parque de animales, bajar en el tobogán o disfrutar de la nieve y del pueblo."),
                    ("¿Qué está incluido?", "El autocar de ida y vuelta y el guía. Las actividades, el forfait, el alquiler y la comida se pagan allí."),
                    ("¿Necesito documentación?", "Sí. Les Angles está en Francia: lleva tu DNI, pasaporte o NIE/TIE en vigor."),
                    ("¿Cuándo es la próxima salida?", "Estamos preparando las nuevas fechas. Escríbenos por WhatsApp y te avisamos."),
                ],
            ),
            "en": dict(
                title="Les Angles: snow, animals and toboggan",
                summary="A snow day in the French Pyrenees: skiing, the animal park and the Lou Bac toboggan, with coach and guide from Barcelona.",
                area="Capcir (France)",
                price_note="Activities extra, paid on site: animal park about €18, toboggan about €17.",
                exclusions=["Animal park (about €18, paid on site)", "Lou Bac toboggan (about €17, paid on site)", "Ski pass and ski or snowboard rental", "Food"],
                packing=["Valid ID card, passport or NIE/TIE (required)", "Snow or warm clothes", "Gloves, hat and sunglasses", "Food or money to eat there"],
                highlights=["Les Angles ski resort", "The animal park", "Snow in the French Pyrenees", "The village of Les Angles"],
                seo_title="Day trip to Les Angles from Barcelona: snow, animals and toboggan",
                seo_desc=f"Day trip from Barcelona to Les Angles in the French Pyrenees: snow, animal park and the Lou Bac toboggan. Coach and guide. New dates coming soon. €{eur}.",
                intro=[
                    "Les Angles is a mountain village in the French Pyrenees, in the Capcir, with one of the biggest ski resorts in the area: about 55 km of slopes among pine forests, up to 2,400 metres.",
                    "Everyone picks their plan: ski or snowboard, see bears, wolves, lynx and reindeer at the animal park, ride the Lou Bac toboggan through the forest (about 2 km) or just enjoy the snow and the village.",
                ],
                rows=[
                    ("Price", price_txt("en", eur)),
                    ("Dates", "New dates coming soon"),
                    ("Animal park", "About €18, paid on site. Bears, wolves, lynx, reindeer and bison in semi-freedom, at 1,800 m"),
                    ("Lou Bac toboggan", "About €17, paid on site. About 2 km down through the forest"),
                    ("Ski and snowboard", "About 55 km of slopes; ski pass and rental on site"),
                    ("Included", "Return coach and accompanying guide"),
                    ("On your own", "Activities, ski pass, rental and food"),
                ],
                route_title="Les Angles → Animal park",
                park="Animal park",
                tips=[
                    "We leave Spain: bring your valid ID card, passport or NIE/TIE (required).",
                    "You don't need to ski: there are plans for everyone.",
                    "Bring snow or warm clothes, gloves and sunglasses.",
                    "Activities, ski pass, equipment rental and food are not included.",
                ],
                itin=[
                    ("Departure from Plaça de Catalunya", "Bus stop next to the square. Arrive 15 minutes early."),
                    ("Arrival in Les Angles", "Free time: ski or snowboard, the Lou Bac toboggan or a walk around the village."),
                    ("Animal park (optional)", "We go together to the park, 2 km from the village. Entry extra."),
                    ("Return to Barcelona", None),
                ],
                faqs=[
                    ("Do I need to know how to ski?", "No. You can visit the animal park, ride the toboggan or enjoy the snow and the village."),
                    ("What is included?", "The return coach and the guide. Activities, ski pass, rental and food are paid on site."),
                    ("Do I need ID?", "Yes. Les Angles is in France: bring your valid ID card, passport or NIE/TIE."),
                    ("When is the next departure?", "We are preparing the new dates. Message us on WhatsApp and we will let you know."),
                ],
            ),
            "fr": dict(
                title="Les Angles : neige, animaux et luge",
                summary="Une journée à la neige dans les Pyrénées françaises : ski, parc animalier et luge Lou Bac, en autocar avec guide depuis Barcelone.",
                area="Capcir (France)",
                price_note="Activités en plus, à payer sur place : parc animalier env. 18 €, luge env. 17 €.",
                exclusions=["Parc animalier (env. 18 €, à payer sur place)", "Luge Lou Bac (env. 17 €, à payer sur place)", "Forfait et location de ski ou snowboard", "Repas"],
                packing=["Carte d'identité, passeport ou NIE/TIE en cours de validité (obligatoire)", "Vêtements de neige ou chauds", "Gants, bonnet et lunettes de soleil", "Pique-nique ou argent pour manger sur place"],
                highlights=["La station des Angles", "Le parc animalier", "La neige dans les Pyrénées françaises", "Le village des Angles"],
                seo_title="Excursion aux Angles depuis Barcelone : neige, animaux et luge",
                seo_desc=f"Excursion d'une journée depuis Barcelone aux Angles, dans les Pyrénées françaises : neige, parc animalier et luge Lou Bac. Autocar et guide. Nouvelles dates bientôt. {eur} €.",
                intro=[
                    "Les Angles est un village de montagne des Pyrénées françaises, dans le Capcir, avec l'une des plus grandes stations de ski du secteur : environ 55 km de pistes entre les pins, jusqu'à 2 400 mètres.",
                    "Chacun choisit son programme : ski ou snowboard, ours, loups, lynx et rennes au parc animalier, descente en forêt sur la luge Lou Bac (environ 2 km) ou simplement profiter de la neige et du village.",
                ],
                rows=[
                    ("Prix", price_txt("fr", eur)),
                    ("Dates", "Nouvelles dates bientôt"),
                    ("Parc animalier", "Env. 18 €, à payer sur place. Ours, loups, lynx, rennes et bisons en semi-liberté, à 1 800 m"),
                    ("Luge Lou Bac", "Env. 17 €, à payer sur place. Environ 2 km de descente en forêt"),
                    ("Ski et snowboard", "Environ 55 km de pistes ; forfait et location sur place"),
                    ("Inclus", "Autocar aller-retour et guide accompagnateur"),
                    ("À votre charge", "Activités, forfait, location et repas"),
                ],
                route_title="Les Angles → Parc animalier",
                park="Parc animalier",
                tips=[
                    "Nous sortons d'Espagne : apportez votre carte d'identité, passeport ou NIE/TIE en cours de validité (obligatoire).",
                    "Pas besoin de savoir skier : il y a des activités pour tous.",
                    "Apportez des vêtements de neige ou chauds, des gants et des lunettes de soleil.",
                    "Les activités, le forfait, la location de matériel et le repas ne sont pas inclus.",
                ],
                itin=[
                    ("Départ de la Plaça de Catalunya", "Arrêt à côté de la place. Arrivez 15 minutes avant."),
                    ("Arrivée aux Angles", "Temps libre : ski ou snowboard, luge Lou Bac ou balade dans le village."),
                    ("Parc animalier (facultatif)", "Nous allons ensemble au parc, à 2 km du village. Entrée en plus."),
                    ("Retour à Barcelone", None),
                ],
                faqs=[
                    ("Faut-il savoir skier ?", "Non. Vous pouvez visiter le parc animalier, faire de la luge ou profiter de la neige et du village."),
                    ("Qu'est-ce qui est inclus ?", "L'autocar aller-retour et le guide. Les activités, le forfait, la location et le repas se paient sur place."),
                    ("Ai-je besoin de papiers ?", "Oui. Les Angles est en France : apportez votre carte d'identité, passeport ou NIE/TIE en cours de validité."),
                    ("Quand est le prochain départ ?", "Nous préparons les nouvelles dates. Écrivez-nous sur WhatsApp et nous vous préviendrons."),
                ],
            ),
            "ca": dict(
                title="Els Angles: neu, animals i tobogan",
                summary="Un dia de neu al Pirineu francès: esquí, el parc d'animals i el tobogan Lou Bac, amb autocar i guia des de Barcelona.",
                area="Capcir (França)",
                price_note="Activitats a part, es paguen allà: parc d'animals aprox. 18 €, tobogan aprox. 17 €.",
                exclusions=["Parc d'animals (aprox. 18 €, es paga allà)", "Tobogan Lou Bac (aprox. 17 €, es paga allà)", "Forfet i lloguer d'esquí o snowboard", "Menjar"],
                packing=["DNI, passaport o NIE/TIE vigent (obligatori)", "Roba de neu o d'abric", "Guants, gorro i ulleres de sol", "Menjar o diners per dinar allà"],
                highlights=["L'estació dels Angles", "El parc d'animals", "Neu al Pirineu francès", "El poble dels Angles"],
                seo_title="Excursió als Angles des de Barcelona: neu, animals i tobogan",
                seo_desc=f"Excursió d'un dia des de Barcelona als Angles, al Pirineu francès: neu, parc d'animals i tobogan Lou Bac. Autocar i guia. Noves dates aviat. {eur} €.",
                intro=[
                    "Els Angles és un poble de muntanya del Pirineu francès, al Capcir, amb una de les estacions d'esquí més grans de la zona: uns 55 km de pistes entre pinedes, fins a 2.400 metres.",
                    "Cadascú tria el seu pla: esquiar o fer snowboard, veure óssos, llops, linxs i rens al parc d'animals, baixar pel bosc amb el tobogan Lou Bac (uns 2 km) o simplement gaudir de la neu i del poble.",
                ],
                rows=[
                    ("Preu", price_txt("ca", eur)),
                    ("Dates", "Noves dates aviat"),
                    ("Parc d'animals", "Aprox. 18 €, es paga allà. Óssos, llops, linxs, rens i bisons en semillibertat, a 1.800 m"),
                    ("Tobogan Lou Bac", "Aprox. 17 €, es paga allà. Uns 2 km de baixada pel bosc"),
                    ("Esquí i snowboard", "Uns 55 km de pistes; forfet i lloguer de material allà"),
                    ("Inclòs", "Autocar d'anada i tornada i guia acompanyant"),
                    ("Pel teu compte", "Activitats, forfet, lloguer i menjar"),
                ],
                route_title="Els Angles → Parc d'animals",
                park="Parc d'animals",
                tips=[
                    "Sortim d'Espanya: porta el DNI, passaport o NIE/TIE vigent (obligatori).",
                    "No cal saber esquiar: hi ha plans per a tothom.",
                    "Porta roba de neu o d'abric, guants i ulleres de sol.",
                    "Les activitats, el forfet, el lloguer de material i el menjar no estan inclosos.",
                ],
                itin=[
                    ("Sortida des de la Plaça de Catalunya", "Parada al costat de la plaça. Arriba 15 minuts abans."),
                    ("Arribada als Angles", "Temps lliure: esquí o snowboard, tobogan Lou Bac o passeig pel poble."),
                    ("Parc d'animals (opcional)", "Hi anem en grup, a 2 km del poble. Entrada a part."),
                    ("Tornada a Barcelona", None),
                ],
                faqs=[
                    ("Cal saber esquiar?", "No. Pots anar al parc d'animals, baixar amb el tobogan o gaudir de la neu i del poble."),
                    ("Què està inclòs?", "L'autocar d'anada i tornada i el guia. Les activitats, el forfet, el lloguer i el menjar es paguen allà."),
                    ("Necessito documentació?", "Sí. Els Angles és a França: porta el DNI, passaport o NIE/TIE vigent."),
                    ("Quan és la propera sortida?", "Estem preparant les noves dates. Escriu-nos per WhatsApp i t'avisem."),
                ],
            ),
            "it": dict(
                title="Les Angles: neve, animali e slittino",
                summary="Una giornata sulla neve nei Pirenei francesi: sci, il parco degli animali e lo slittino Lou Bac, con pullman e guida da Barcellona.",
                area="Capcir (Francia)",
                price_note="Attività a parte, si pagano sul posto: parco degli animali circa 18 €, slittino circa 17 €.",
                exclusions=["Parco degli animali (circa 18 €, si paga sul posto)", "Slittino Lou Bac (circa 17 €, si paga sul posto)", "Skipass e noleggio sci o snowboard", "Pranzo"],
                packing=["Carta d'identità, passaporto o NIE/TIE validi (obbligatori)", "Abbigliamento da neve o caldo", "Guanti, berretto e occhiali da sole", "Pranzo al sacco o soldi per mangiare lì"],
                highlights=["La stazione di Les Angles", "Il parco degli animali", "Neve nei Pirenei francesi", "Il paese di Les Angles"],
                seo_title="Gita a Les Angles da Barcellona: neve, animali e slittino",
                seo_desc=f"Gita di un giorno da Barcellona a Les Angles, nei Pirenei francesi: neve, parco degli animali e slittino Lou Bac. Pullman e guida. Nuove date in arrivo. {eur} €.",
                intro=[
                    "Les Angles è un paese di montagna dei Pirenei francesi, nel Capcir, con una delle stazioni sciistiche più grandi della zona: circa 55 km di piste tra i pini, fino a 2.400 metri.",
                    "Ognuno sceglie il suo programma: sciare o fare snowboard, vedere orsi, lupi, linci e renne al parco degli animali, scendere nel bosco con lo slittino Lou Bac (circa 2 km) o semplicemente godersi la neve e il paese.",
                ],
                rows=[
                    ("Prezzo", price_txt("it", eur)),
                    ("Date", "Nuove date in arrivo"),
                    ("Parco degli animali", "Circa 18 €, si paga sul posto. Orsi, lupi, linci, renne e bisonti in semilibertà, a 1.800 m"),
                    ("Slittino Lou Bac", "Circa 17 €, si paga sul posto. Circa 2 km di discesa nel bosco"),
                    ("Sci e snowboard", "Circa 55 km di piste; skipass e noleggio sul posto"),
                    ("Incluso", "Pullman andata e ritorno e guida accompagnatrice"),
                    ("A tuo carico", "Attività, skipass, noleggio e pranzo"),
                ],
                route_title="Les Angles → Parco degli animali",
                park="Parco degli animali",
                tips=[
                    "Usciamo dalla Spagna: porta la carta d'identità, il passaporto o il NIE/TIE validi (obbligatori).",
                    "Non serve saper sciare: ci sono attività per tutti.",
                    "Porta abbigliamento da neve o caldo, guanti e occhiali da sole.",
                    "Attività, skipass, noleggio dell'attrezzatura e pranzo non sono inclusi.",
                ],
                itin=[
                    ("Partenza da Plaça de Catalunya", "Fermata accanto alla piazza. Arriva 15 minuti prima."),
                    ("Arrivo a Les Angles", "Tempo libero: sci o snowboard, slittino Lou Bac o passeggiata in paese."),
                    ("Parco degli animali (facoltativo)", "Andiamo insieme al parco, a 2 km dal paese. Ingresso a parte."),
                    ("Rientro a Barcellona", None),
                ],
                faqs=[
                    ("Devo saper sciare?", "No. Puoi visitare il parco degli animali, scendere con lo slittino o goderti la neve e il paese."),
                    ("Cosa è incluso?", "Il pullman andata e ritorno e la guida. Attività, skipass, noleggio e pranzo si pagano sul posto."),
                    ("Servono documenti?", "Sì. Les Angles è in Francia: porta la carta d'identità, il passaporto o il NIE/TIE validi."),
                    ("Quando è la prossima partenza?", "Stiamo preparando le nuove date. Scrivici su WhatsApp e ti avvisiamo."),
                ],
            ),
        },
    )


def la_molina(eur):
    return dict(
        slug="la-molina-nieve-pirineo",
        area_slug="la-molina",
        duration=660,
        points=[(42.3383, 1.9437, "La Molina"), (42.3236, 1.8862, "Tosa d'Alp")],
        photos=PHOTOS_MOLINA,
        L={
            "es": dict(
                title="La Molina: un día de nieve en el Pirineo",
                summary="Esquí, snowboard o paseo por la nieve en La Molina, la estación histórica del Pirineo catalán, con autocar y guía desde Barcelona.",
                area="Cerdanya",
                price_note="Forfait y alquiler de material no incluidos, se pagan allí.",
                exclusions=["Forfait de esquí", "Alquiler de esquí o snowboard", "Clases de esquí (opcionales)", "Comida"],
                packing=["Ropa de nieve o de abrigo", "Guantes, gorro y gafas de sol", "Crema solar", "Comida o dinero para comer allí"],
                highlights=["Las pistas de La Molina", "Bosques nevados de la Cerdanya", "La Tosa d'Alp", "Un día de nieve"],
                seo_title="Excursión a La Molina desde Barcelona: un día de nieve",
                seo_desc=f"Excursión de un día desde Barcelona a la nieve de La Molina, en el Pirineo catalán, con autocar y guía. Esquí, snowboard o paseo. Nuevas fechas próximamente. {eur} €.",
                intro=[
                    "La Molina, en la Cerdanya, es la estación de esquí más antigua de España y una de las más bonitas del Pirineo catalán: pistas entre bosques de pino, con vistas a la Tosa d'Alp, a unas dos horas de Barcelona.",
                    "Tú eliges cómo vivir la nieve: esquí o snowboard (con clases si es tu primera vez), un paseo por el bosque nevado, guerra de bolas o una comida de montaña al sol.",
                ],
                rows=[
                    ("Precio", price_txt("es", eur)),
                    ("Fechas", "Nuevas fechas próximamente"),
                    ("Esquí y snowboard", "Forfait y alquiler de material allí; te ayudamos al llegar"),
                    ("Clases", "Opcionales, con profesores de la estación"),
                    ("Sin esquiar", "Paseos por la nieve, juegos y restaurantes de montaña"),
                    ("Incluido", "Autocar ida y vuelta y guía acompañante"),
                    ("Por tu cuenta", "Forfait, alquiler, clases y comida"),
                ],
                route_title="La Molina → Tosa d'Alp",
                tips=[
                    "No hace falta saber esquiar: hay planes para todos.",
                    "Lleva ropa de nieve o de abrigo, guantes, gafas de sol y crema solar.",
                    "Te ayudamos a alquilar el material al llegar; el forfait, el alquiler y la comida no están incluidos.",
                ],
                itin=[
                    ("Salida desde Plaça de Catalunya", "Parada al lado de la plaza. Llega 15 minutos antes."),
                    ("Llegada a La Molina", "Te ayudamos con el alquiler de material y el forfait."),
                    ("Día libre en la nieve", "Esquí, snowboard, clases o paseo por el bosque nevado."),
                    ("Regreso a Barcelona", None),
                ],
                faqs=[
                    ("¿Necesito saber esquiar?", "No. Puedes tomar clases, pasear por la nieve o disfrutar del ambiente de la estación."),
                    ("¿Qué está incluido?", "El autocar de ida y vuelta y el guía. El forfait, el alquiler, las clases y la comida se pagan allí."),
                    ("¿Puedo alquilar el material allí?", "Sí. Al llegar te acompañamos a la tienda de alquiler."),
                    ("¿Cuándo es la próxima salida?", "Estamos preparando las nuevas fechas. Escríbenos por WhatsApp y te avisamos."),
                ],
            ),
            "en": dict(
                title="La Molina: a snow day in the Pyrenees",
                summary="Skiing, snowboarding or a snowy walk at La Molina, the historic resort of the Catalan Pyrenees, with coach and guide from Barcelona.",
                area="Cerdanya",
                price_note="Ski pass and equipment rental not included, paid on site.",
                exclusions=["Ski pass", "Ski or snowboard rental", "Ski lessons (optional)", "Food"],
                packing=["Snow or warm clothes", "Gloves, hat and sunglasses", "Sunscreen", "Food or money to eat there"],
                highlights=["The slopes of La Molina", "Snowy forests of Cerdanya", "The Tosa d'Alp", "A day in the snow"],
                seo_title="Day trip to La Molina from Barcelona: a snow day",
                seo_desc=f"Day trip from Barcelona to the snow at La Molina in the Catalan Pyrenees, with coach and guide. Ski, snowboard or walk. New dates coming soon. €{eur}.",
                intro=[
                    "La Molina, in Cerdanya, is Spain's oldest ski resort and one of the prettiest in the Catalan Pyrenees: slopes among pine forests with views of the Tosa d'Alp, about two hours from Barcelona.",
                    "You choose how to enjoy the snow: ski or snowboard (with lessons if it's your first time), a walk through the snowy forest, a snowball fight or a mountain lunch in the sun.",
                ],
                rows=[
                    ("Price", price_txt("en", eur)),
                    ("Dates", "New dates coming soon"),
                    ("Ski and snowboard", "Ski pass and rental on site; we help you when we arrive"),
                    ("Lessons", "Optional, with the resort's instructors"),
                    ("Without skiing", "Snow walks, games and mountain restaurants"),
                    ("Included", "Return coach and accompanying guide"),
                    ("On your own", "Ski pass, rental, lessons and food"),
                ],
                route_title="La Molina → Tosa d'Alp",
                tips=[
                    "You don't need to ski: there are plans for everyone.",
                    "Bring snow or warm clothes, gloves, sunglasses and sunscreen.",
                    "We help you rent equipment when we arrive; ski pass, rental and food are not included.",
                ],
                itin=[
                    ("Departure from Plaça de Catalunya", "Bus stop next to the square. Arrive 15 minutes early."),
                    ("Arrival at La Molina", "We help you with equipment rental and the ski pass."),
                    ("Free day in the snow", "Ski, snowboard, lessons or a walk through the snowy forest."),
                    ("Return to Barcelona", None),
                ],
                faqs=[
                    ("Do I need to know how to ski?", "No. You can take lessons, walk in the snow or enjoy the resort."),
                    ("What is included?", "The return coach and the guide. Ski pass, rental, lessons and food are paid on site."),
                    ("Can I rent equipment there?", "Yes. When we arrive we take you to the rental shop."),
                    ("When is the next departure?", "We are preparing the new dates. Message us on WhatsApp and we will let you know."),
                ],
            ),
            "fr": dict(
                title="La Molina : une journée à la neige dans les Pyrénées",
                summary="Ski, snowboard ou balade dans la neige à La Molina, la station historique des Pyrénées catalanes, en autocar avec guide depuis Barcelone.",
                area="Cerdagne",
                price_note="Forfait et location de matériel non inclus, à payer sur place.",
                exclusions=["Forfait de ski", "Location de ski ou snowboard", "Cours de ski (facultatifs)", "Repas"],
                packing=["Vêtements de neige ou chauds", "Gants, bonnet et lunettes de soleil", "Crème solaire", "Pique-nique ou argent pour manger sur place"],
                highlights=["Les pistes de La Molina", "Forêts enneigées de Cerdagne", "La Tosa d'Alp", "Une journée à la neige"],
                seo_title="Excursion à La Molina depuis Barcelone : une journée à la neige",
                seo_desc=f"Excursion d'une journée depuis Barcelone à la neige de La Molina, dans les Pyrénées catalanes, en autocar avec guide. Ski, snowboard ou balade. Nouvelles dates bientôt. {eur} €.",
                intro=[
                    "La Molina, en Cerdagne, est la plus ancienne station de ski d'Espagne et l'une des plus belles des Pyrénées catalanes : des pistes entre les pins, avec vue sur la Tosa d'Alp, à environ deux heures de Barcelone.",
                    "À vous de choisir : ski ou snowboard (avec des cours si c'est votre première fois), balade dans la forêt enneigée, bataille de boules de neige ou déjeuner de montagne au soleil.",
                ],
                rows=[
                    ("Prix", price_txt("fr", eur)),
                    ("Dates", "Nouvelles dates bientôt"),
                    ("Ski et snowboard", "Forfait et location sur place ; nous vous aidons à l'arrivée"),
                    ("Cours", "Facultatifs, avec les moniteurs de la station"),
                    ("Sans skier", "Balades dans la neige, jeux et restaurants de montagne"),
                    ("Inclus", "Autocar aller-retour et guide accompagnateur"),
                    ("À votre charge", "Forfait, location, cours et repas"),
                ],
                route_title="La Molina → Tosa d'Alp",
                tips=[
                    "Pas besoin de savoir skier : il y a des activités pour tous.",
                    "Apportez des vêtements de neige ou chauds, des gants, des lunettes de soleil et de la crème solaire.",
                    "Nous vous aidons à louer le matériel à l'arrivée ; le forfait, la location et le repas ne sont pas inclus.",
                ],
                itin=[
                    ("Départ de la Plaça de Catalunya", "Arrêt à côté de la place. Arrivez 15 minutes avant."),
                    ("Arrivée à La Molina", "Nous vous aidons pour la location du matériel et le forfait."),
                    ("Journée libre à la neige", "Ski, snowboard, cours ou balade dans la forêt enneigée."),
                    ("Retour à Barcelone", None),
                ],
                faqs=[
                    ("Faut-il savoir skier ?", "Non. Vous pouvez prendre des cours, vous promener dans la neige ou profiter de la station."),
                    ("Qu'est-ce qui est inclus ?", "L'autocar aller-retour et le guide. Le forfait, la location, les cours et le repas se paient sur place."),
                    ("Puis-je louer le matériel sur place ?", "Oui. À l'arrivée, nous vous accompagnons au magasin de location."),
                    ("Quand est le prochain départ ?", "Nous préparons les nouvelles dates. Écrivez-nous sur WhatsApp et nous vous préviendrons."),
                ],
            ),
            "ca": dict(
                title="La Molina: un dia de neu al Pirineu",
                summary="Esquí, snowboard o passeig per la neu a La Molina, l'estació històrica del Pirineu català, amb autocar i guia des de Barcelona.",
                area="Cerdanya",
                price_note="Forfet i lloguer de material no inclosos, es paguen allà.",
                exclusions=["Forfet d'esquí", "Lloguer d'esquí o snowboard", "Classes d'esquí (opcionals)", "Menjar"],
                packing=["Roba de neu o d'abric", "Guants, gorro i ulleres de sol", "Crema solar", "Menjar o diners per dinar allà"],
                highlights=["Les pistes de La Molina", "Boscos nevats de la Cerdanya", "La Tosa d'Alp", "Un dia de neu"],
                seo_title="Excursió a La Molina des de Barcelona: un dia de neu",
                seo_desc=f"Excursió d'un dia des de Barcelona a la neu de La Molina, al Pirineu català, amb autocar i guia. Esquí, snowboard o passeig. Noves dates aviat. {eur} €.",
                intro=[
                    "La Molina, a la Cerdanya, és l'estació d'esquí més antiga d'Espanya i una de les més boniques del Pirineu català: pistes entre boscos de pi, amb vistes a la Tosa d'Alp, a unes dues hores de Barcelona.",
                    "Tu tries com viure la neu: esquí o snowboard (amb classes si és la primera vegada), un passeig pel bosc nevat, guerra de boles o un dinar de muntanya al sol.",
                ],
                rows=[
                    ("Preu", price_txt("ca", eur)),
                    ("Dates", "Noves dates aviat"),
                    ("Esquí i snowboard", "Forfet i lloguer de material allà; t'ajudem en arribar"),
                    ("Classes", "Opcionals, amb professors de l'estació"),
                    ("Sense esquiar", "Passejades per la neu, jocs i restaurants de muntanya"),
                    ("Inclòs", "Autocar d'anada i tornada i guia acompanyant"),
                    ("Pel teu compte", "Forfet, lloguer, classes i menjar"),
                ],
                route_title="La Molina → Tosa d'Alp",
                tips=[
                    "No cal saber esquiar: hi ha plans per a tothom.",
                    "Porta roba de neu o d'abric, guants, ulleres de sol i crema solar.",
                    "T'ajudem a llogar el material en arribar; el forfet, el lloguer i el menjar no estan inclosos.",
                ],
                itin=[
                    ("Sortida des de la Plaça de Catalunya", "Parada al costat de la plaça. Arriba 15 minuts abans."),
                    ("Arribada a La Molina", "T'ajudem amb el lloguer de material i el forfet."),
                    ("Dia lliure a la neu", "Esquí, snowboard, classes o passeig pel bosc nevat."),
                    ("Tornada a Barcelona", None),
                ],
                faqs=[
                    ("Cal saber esquiar?", "No. Pots fer classes, passejar per la neu o gaudir de l'ambient de l'estació."),
                    ("Què està inclòs?", "L'autocar d'anada i tornada i el guia. El forfet, el lloguer, les classes i el menjar es paguen allà."),
                    ("Puc llogar el material allà?", "Sí. En arribar t'acompanyem a la botiga de lloguer."),
                    ("Quan és la propera sortida?", "Estem preparant les noves dates. Escriu-nos per WhatsApp i t'avisem."),
                ],
            ),
            "it": dict(
                title="La Molina: una giornata sulla neve nei Pirenei",
                summary="Sci, snowboard o passeggiata sulla neve a La Molina, la stazione storica dei Pirenei catalani, con pullman e guida da Barcellona.",
                area="Cerdagna",
                price_note="Skipass e noleggio dell'attrezzatura non inclusi, si pagano sul posto.",
                exclusions=["Skipass", "Noleggio sci o snowboard", "Lezioni di sci (facoltative)", "Pranzo"],
                packing=["Abbigliamento da neve o caldo", "Guanti, berretto e occhiali da sole", "Crema solare", "Pranzo al sacco o soldi per mangiare lì"],
                highlights=["Le piste di La Molina", "Boschi innevati della Cerdagna", "La Tosa d'Alp", "Una giornata sulla neve"],
                seo_title="Gita a La Molina da Barcellona: una giornata sulla neve",
                seo_desc=f"Gita di un giorno da Barcellona sulla neve di La Molina, nei Pirenei catalani, con pullman e guida. Sci, snowboard o passeggiata. Nuove date in arrivo. {eur} €.",
                intro=[
                    "La Molina, in Cerdagna, è la stazione sciistica più antica della Spagna e una delle più belle dei Pirenei catalani: piste tra boschi di pini, con vista sulla Tosa d'Alp, a circa due ore da Barcellona.",
                    "Scegli tu come vivere la neve: sci o snowboard (con lezioni se è la prima volta), una passeggiata nel bosco innevato, una battaglia di palle di neve o un pranzo in montagna al sole.",
                ],
                rows=[
                    ("Prezzo", price_txt("it", eur)),
                    ("Date", "Nuove date in arrivo"),
                    ("Sci e snowboard", "Skipass e noleggio sul posto; ti aiutiamo all'arrivo"),
                    ("Lezioni", "Facoltative, con i maestri della stazione"),
                    ("Senza sciare", "Passeggiate sulla neve, giochi e ristoranti di montagna"),
                    ("Incluso", "Pullman andata e ritorno e guida accompagnatrice"),
                    ("A tuo carico", "Skipass, noleggio, lezioni e pranzo"),
                ],
                route_title="La Molina → Tosa d'Alp",
                tips=[
                    "Non serve saper sciare: ci sono attività per tutti.",
                    "Porta abbigliamento da neve o caldo, guanti, occhiali da sole e crema solare.",
                    "Ti aiutiamo a noleggiare l'attrezzatura all'arrivo; skipass, noleggio e pranzo non sono inclusi.",
                ],
                itin=[
                    ("Partenza da Plaça de Catalunya", "Fermata accanto alla piazza. Arriva 15 minuti prima."),
                    ("Arrivo a La Molina", "Ti aiutiamo con il noleggio dell'attrezzatura e lo skipass."),
                    ("Giornata libera sulla neve", "Sci, snowboard, lezioni o passeggiata nel bosco innevato."),
                    ("Rientro a Barcellona", None),
                ],
                faqs=[
                    ("Devo saper sciare?", "No. Puoi prendere lezioni, passeggiare sulla neve o goderti l'atmosfera della stazione."),
                    ("Cosa è incluso?", "Il pullman andata e ritorno e la guida. Skipass, noleggio, lezioni e pranzo si pagano sul posto."),
                    ("Posso noleggiare l'attrezzatura lì?", "Sì. All'arrivo ti accompagniamo al negozio di noleggio."),
                    ("Quando è la prossima partenza?", "Stiamo preparando le nuove date. Scrivici su WhatsApp e ti avvisiamo."),
                ],
            ),
        },
    )


# file, alt (es), author, licence, source page — filled after the photos were picked
PD0 = ("Dominio público", "https://creativecommons.org/publicdomain/mark/1.0/")
BY2 = ("CC BY 2.0", "https://creativecommons.org/licenses/by/2.0")
SA25 = ("CC BY-SA 2.5", "https://creativecommons.org/licenses/by-sa/2.5")
C = "https://commons.wikimedia.org/wiki/File:"
PHOTOS_ANGLES = [
    ("01-estacion-les-angles.jpg", "La estación de esquí de Les Angles y el Capcir nevado", "Jack ma", SA3, C + "Angles_station1.JPG"),
    ("02-pla-del-mir.jpg", "Telesilla del Pla del Mir en Les Angles", "Jack ma", SA3, C + "Angles_pladelmir.JPG"),
    ("03-pistas.jpg", "Pistas de Les Angles", "Arnaugir", SA3, C + "Els_Angles_2.jpg"),
    ("04-oso-nieve.jpg", "Oso pardo en la nieve (foto ilustrativa)", "USFWS Alaska", PD0, C + "Kodiak_brown_bear_in_the_snow_(51943243350).jpg"),
    ("05-lince.jpg", "Lince en la nieve (foto ilustrativa)", "Böhringer Friedrich", SA25, C + "Lynx_lynx,_Luchs_02.JPG"),
]
PHOTOS_MOLINA = [
    ("01-telesilla-la-molina.jpg", "Telesilla y pistas de La Molina con el Pirineo nevado", "Antonio De Lorenzo", BY25, C + "Molina_La2.JPG"),
    ("02-pistas-la-molina.jpg", "Pistas de La Molina con vistas a la Cerdanya", "Antonio De Lorenzo", BY25, C + "Molina_La3.JPG"),
    ("03-estacion-la-molina.jpg", "La estación de La Molina entre bosques", "LauraHale", SA3, C + "Hill_conditions_La_Molina.JPG"),
    ("04-montanas-la-molina.jpg", "Montañas nevadas sobre La Molina", "LauraHale", SA3, C + "La_Molina_area_mountains.JPG"),
    ("05-pirineo-nevado.jpg", "Panorámica del Pirineo catalán nevado", "Flickr 90664717@N00", BY2, C + "Pyrenees_Catalonia.jpg"),
]


def description(trip, loc):
    c, s = trip["L"][loc], SHARED[loc]
    rows = [{"type": "tableRow", "content": [cell("tableHeader", s["k_dato"]), cell("tableHeader", s["k_det"])]}]
    rows += [{"type": "tableRow", "content": [cell("tableHeader", a), cell("tableCell", b)]} for a, b in c["rows"]]
    pts = []
    for lat, lng, name in trip["points"]:
        pts.append({"lat": lat, "lng": lng, "name": name or c.get("park", "")})
    credit_items = [
        {"type": "listItem", "content": [{"type": "paragraph", "content": [
            text(f"{alt}: {author}, "), link(lic[0], lic[1]), text(" · "), link("Wikimedia Commons", src)]}]}
        for (_f, alt, author, lic, src) in trip["photos"]
    ]
    return {"type": "doc", "content": [
        *[para(p) for p in c["intro"]],
        h3(s["glance"]),
        {"type": "table", "content": rows},
        h3(s["route"]),
        {"type": "routeMap", "attrs": {"title": c["route_title"], "points": pts}},
        h3(s["good"]),
        {"type": "bulletList", "content": [{"type": "listItem", "content": [para(t)]} for t in c["tips"]]},
        h3(s["credits"]),
        {"type": "bulletList", "content": credit_items},
    ]}


def emit(trip, eur, out):
    slug = trip["slug"]
    tid = str(uuid.uuid5(NS, slug))
    uid = lambda *p: str(uuid.uuid5(NS, "/".join((slug, *p))))  # noqa: E731
    es, s = trip["L"]["es"], SHARED["es"]
    out.append(
        "insert into public.tours (id, slug, title, subtitle, summary, area, area_slug, duration_minutes, difficulty, "
        "price_from_cents, price_note, description, highlights, inclusions, exclusions, packing_list, meeting_point, map_url, "
        "seo_title, seo_description, status, published_at) values ("
        + ", ".join([q(tid), q(slug), q(es["title"]), q(es["summary"]), q(es["summary"]), q(es["area"]), q(trip["area_slug"]),
                     str(trip["duration"]), q(s["difficulty"]), str(eur * 100), q(es["price_note"]), j(description(trip, "es")),
                     j(es["highlights"]), j(s["inclusions"]), j(es["exclusions"]), j(es["packing"]), q(s["meeting"]), q(MAP_URL),
                     q(es["seo_title"]), q(es["seo_desc"]), q(STATUS), "now()" if STATUS == "published" else "null"])
        + ") on conflict (id) do update set title=excluded.title, subtitle=excluded.subtitle, summary=excluded.summary, "
        "area=excluded.area, price_from_cents=excluded.price_from_cents, price_note=excluded.price_note, "
        "description=excluded.description, highlights=excluded.highlights, inclusions=excluded.inclusions, "
        "exclusions=excluded.exclusions, packing_list=excluded.packing_list, meeting_point=excluded.meeting_point, "
        "seo_title=excluded.seo_title, seo_description=excluded.seo_description, status=excluded.status, "
        "published_at=coalesce(tours.published_at, excluded.published_at), updated_at=now();"
    )
    for i, (f, alt, _a, _l, _s) in enumerate(trip["photos"]):
        mid, iid, path = uid("media", f), uid("img", f), f"placeholder/{slug}/{f}"
        out.append(f"insert into public.media (id, bucket, path, alt, width, height, mime, source_url) values ({q(mid)}, 'media', {q(path)}, {q(alt)}, null, null, 'image/jpeg', {q(f'/photos/tours/{slug}/{f}')}) on conflict (id) do update set alt=excluded.alt, source_url=excluded.source_url;")
        out.append(f"insert into public.tour_images (id, tour_id, media_id, storage_path, alt, sort_order) values ({q(iid)}, {q(tid)}, {q(mid)}, {q(path)}, {q(alt)}, {i}) on conflict (id) do update set alt=excluded.alt, sort_order=excluded.sort_order;")
    for i, (title, body) in enumerate(es["itin"]):
        out.append(f"insert into public.tour_itinerary (id, tour_id, sort_order, time_label, title, body) values ({q(uid('itin', str(i)))}, {q(tid)}, {i}, null, {q(title)}, {q(body)}) on conflict (id) do update set title=excluded.title, body=excluded.body, time_label=null;")
    for i, (qq, a) in enumerate(es["faqs"]):
        out.append(f"insert into public.tour_faqs (id, tour_id, question, answer, sort_order) values ({q(uid('faq', str(i)))}, {q(tid)}, {q(qq)}, {q(a)}, {i}) on conflict (id) do update set question=excluded.question, answer=excluded.answer;")
    tr = []
    for loc in ("en", "fr", "ca", "it"):
        c, sh = trip["L"][loc], SHARED[loc]
        fields = {"title": c["title"], "summary": c["summary"], "area": c["area"], "difficulty": sh["difficulty"],
                  "price_note": c["price_note"], "inclusions": sh["inclusions"], "exclusions": c["exclusions"],
                  "packing_list": c["packing"], "highlights": c["highlights"], "meeting_point": sh["meeting"],
                  "seo_title": c["seo_title"], "seo_description": c["seo_desc"], "description": description(trip, loc)}
        tr += [("tour", tid, loc, k, v) for k, v in fields.items()]
        for i, (title, body) in enumerate(c["itin"]):
            tr.append(("tour_itinerary", uid("itin", str(i)), loc, "title", title))
            if body:
                tr.append(("tour_itinerary", uid("itin", str(i)), loc, "body", body))
        for i, (qq, a) in enumerate(c["faqs"]):
            tr.append(("tour_faq", uid("faq", str(i)), loc, "question", qq))
            tr.append(("tour_faq", uid("faq", str(i)), loc, "answer", a))
    for e, eid, loc, k, v in tr:
        out.append(f"insert into public.content_translations (entity, entity_id, locale, field, value, updated_at) values ({q(e)}, {q(eid)}, {q(loc)}, {q(k)}, {j(v)}, now()) on conflict (entity, entity_id, locale, field) do update set value=excluded.value, updated_at=now();")


def main():
    out = ["-- Les Angles + La Molina (no departures). Generated by 2026-12-26-les-angles-la-molina.py", "begin;"]
    emit(les_angles(PRICE["les-angles"]), PRICE["les-angles"], out)
    emit(la_molina(PRICE["la-molina"]), PRICE["la-molina"], out)
    if STATUS == "published":
        out.append(f"insert into public.redirects select r.* from public.redirects r where r.id={q(OLD_MOLINA_REDIRECT)} on conflict (id) do update set to_path='/excursiones/la-molina-nieve-pirineo', status_code=301, updated_at=now();")
    out.append("commit;")
    print("\n".join(out))


if __name__ == "__main__":
    main()
