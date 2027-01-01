# Generates SQL: La Molina blog CTA -> Andorra 10 Jan + Les Angles 31 Jan + Llo 24 Jan (5 langs),
# La Molina meta descriptions, new FAQs on the 3 trip pages (5 langs). Usage: python3 -I gen.py <dir_with_json> > out.sql
import json, sys, uuid
D = sys.argv[1]
AND = "/excursiones/andorra-nieve-grandvalira-andorra-la-vella"
ANG = "/excursiones/les-angles-nieve-animales-tobogan"
LLO = "/excursiones/banos-termales-llo-puigcerda"
def t(s): return {"type": "text", "text": s}
def a(s, h): return {"type": "text", "text": s, "marks": [{"type": "link", "attrs": {"href": h}}]}
def p(*c): return {"type": "paragraph", "content": list(c)}
def h2(s): return {"type": "heading", "attrs": {"level": 2}, "content": [t(s)]}
def ul(*items): return {"type": "bulletList", "content": [{"type": "listItem", "content": [p(*i)]} for i in items]}

CTA = {
 "es": [h2("Alternativa sin coche: excursiones a la nieve con Tripcelona"),
   p(t("Si no quieres conducir ni depender de horarios, en enero salimos en autocar desde Barcelona, al lado de Plaça Universitat (metro L1/L2). El autocar y el guía están incluidos.")),
   ul([a("Andorra y Grandvalira", AND), t(", domingo 10 de enero, 08:00–21:30, 36 €. Mañana en la nieve de Grandvalira y tarde libre en Andorra la Vella.")],
      [a("Les Angles", ANG), t(", domingo 31 de enero, 07:30–19:30, 34 €. Nieve, parque de animales y tobogán en el Pirineo francés (actividades aparte, se pagan allí).")]),
   p(t("No hace falta esquiar: puedes pasear por la nieve, hacer fotos o tirarte en trineo. ¿Prefieres agua caliente? El domingo 24 de enero vamos a los "), a("baños termales de Llo y Puigcerdà", LLO), t(": 33 € al reservar + 17 € de la entrada a los baños, en efectivo el día del viaje."))],
 "ca": [h2("Alternativa sense cotxe: excursions a la neu amb Tripcelona"),
   p(t("Si no vols conduir ni dependre d'horaris, al gener sortim amb autocar des de Barcelona, al costat de la Plaça Universitat (metro L1/L2). L'autocar i el guia hi són inclosos.")),
   ul([a("Andorra i Grandvalira", AND), t(", diumenge 10 de gener, 08:00–21:30, 36 €. Matí a la neu de Grandvalira i tarda lliure a Andorra la Vella.")],
      [a("Les Angles", ANG), t(", diumenge 31 de gener, 07:30–19:30, 34 €. Neu, parc d'animals i tobogan al Pirineu francès (activitats a part, es paguen allà).")]),
   p(t("No cal saber esquiar: pots passejar per la neu, fer fotos o tirar-te amb trineu. Prefereixes aigua calenta? El diumenge 24 de gener anem als "), a("banys termals de Llo i Puigcerdà", LLO), t(": 33 € en reservar + 17 € de l'entrada als banys, en efectiu el dia del viatge."))],
 "en": [h2("Car-free alternative: snow day trips with Tripcelona"),
   p(t("If you don't want to drive or depend on timetables, in January we go by coach from Barcelona, next to Plaça Universitat (metro L1/L2). Coach and guide included.")),
   ul([a("Andorra and Grandvalira", AND), t(", Sunday 10 January, 08:00–21:30, €36. Morning in the Grandvalira snow and free afternoon in Andorra la Vella.")],
      [a("Les Angles", ANG), t(", Sunday 31 January, 07:30–19:30, €34. Snow, animal park and toboggan in the French Pyrenees (activities extra, paid there).")]),
   p(t("You don't need to ski: you can walk in the snow, take photos or go sledging. Prefer hot water? On Sunday 24 January we go to the "), a("Llo thermal baths and Puigcerdà", LLO), t(": €33 when booking + €17 for entry to the baths, in cash on the day."))],
 "fr": [h2("Sans voiture : excursions à la neige avec Tripcelona"),
   p(t("Si tu ne veux pas conduire ni dépendre des horaires, en janvier nous partons en autocar depuis Barcelone, à côté de la Plaça Universitat (métro L1/L2). Autocar et guide inclus.")),
   ul([a("Andorre et Grandvalira", AND), t(", dimanche 10 janvier, 08:00–21:30, 36 €. Matinée dans la neige de Grandvalira et après-midi libre à Andorre-la-Vieille.")],
      [a("Les Angles", ANG), t(", dimanche 31 janvier, 07:30–19:30, 34 €. Neige, parc animalier et luge dans les Pyrénées françaises (activités en plus, à payer sur place).")]),
   p(t("Pas besoin de skier : tu peux te promener dans la neige, faire des photos ou de la luge. Tu préfères l'eau chaude ? Le dimanche 24 janvier, nous allons aux "), a("bains thermaux de Llo et à Puigcerdà", LLO), t(" : 33 € à la réservation + 17 € pour l'entrée aux bains, en espèces le jour du voyage."))],
 "it": [h2("Senza auto: gite sulla neve con Tripcelona"),
   p(t("Se non vuoi guidare né dipendere dagli orari, a gennaio partiamo in pullman da Barcellona, accanto a Plaça Universitat (metro L1/L2). Pullman e guida inclusi.")),
   ul([a("Andorra e Grandvalira", AND), t(", domenica 10 gennaio, 08:00–21:30, 36 €. Mattina sulla neve di Grandvalira e pomeriggio libero ad Andorra la Vella.")],
      [a("Les Angles", ANG), t(", domenica 31 gennaio, 07:30–19:30, 34 €. Neve, parco degli animali e slittino nei Pirenei francesi (attività a parte, si pagano sul posto).")]),
   p(t("Non serve saper sciare: puoi passeggiare sulla neve, fare foto o andare in slittino. Preferisci l'acqua calda? Domenica 24 gennaio andiamo alle "), a("terme di Llo e a Puigcerdà", LLO), t(": 33 € alla prenotazione + 17 € per l'ingresso alle terme, in contanti il giorno del viaggio."))],
}
META = {
 "es": "De Barcelona a La Molina: 2 h en coche, 3 h en tren R3 o bus de Alsa. ¿Nieve sin conducir? Autocar a Andorra (10 ene, 36 €) o Les Angles (31 ene, 34 €).",
 "ca": "De Barcelona a La Molina: 2 h en cotxe, 3 h en tren R3 o bus d'Alsa. Neu sense conduir? Autocar a Andorra (10 gen, 36 €) o Les Angles (31 gen, 34 €).",
 "en": "Barcelona to La Molina by R3 train, bus or car, with times and tips. Snow without driving? Coach trips to Andorra (10 Jan, €36) or Les Angles (31 Jan, €34).",
 "fr": "De Barcelone à La Molina en train R3, bus ou voiture, avec conseils. La neige sans conduire ? Autocar pour l'Andorre (10 janv., 36 €) ou Les Angles (31 janv.).",
 "it": "Da Barcellona a La Molina in treno R3, bus o auto, con tempi e consigli. Neve senza guidare? Pullman per Andorra (10 gen, 36 €) o Les Angles (31 gen, 34 €).",
}
TOUR = {"llo": "6e6b9182-ceef-58c5-8f22-b29f28205159", "ang": "2ac5b335-9bed-57f5-a8ff-975ec9a7d32b", "and": "90dba6eb-2950-55b8-8ea9-8c41fced5107"}
# (tour, sort, {lang: (q, a)})
FAQ = [
 ("llo", 4, {
  "es": ("¿Cómo ir a los Baños de Llo desde Barcelona sin coche?", "Con nuestra excursión en autocar del domingo 24 de enero: salida a las 07:00 desde Barcelona, al lado de Plaça Universitat (metro L1/L2), parada en un área de servicio, llegada a Llo hacia las 11:00 y vuelta a Barcelona hacia las 19:00. Pagas 33 € al reservar y 17 € de la entrada a los baños en efectivo el día del viaje."),
  "ca": ("Com anar als Banys de Llo des de Barcelona sense cotxe?", "Amb la nostra excursió amb autocar del diumenge 24 de gener: sortida a les 07:00 des de Barcelona, al costat de la Plaça Universitat (metro L1/L2), parada en una àrea de servei, arribada a Llo cap a les 11:00 i tornada a Barcelona cap a les 19:00. Pagues 33 € en reservar i 17 € de l'entrada als banys en efectiu el dia del viatge."),
  "en": ("How do I get to the Llo thermal baths from Barcelona without a car?", "On our coach day trip on Sunday 24 January: departure at 07:00 from Barcelona, next to Plaça Universitat (metro L1/L2), a stop at a service area, arrival in Llo around 11:00 and back in Barcelona around 19:00. You pay €33 when booking and €17 for entry to the baths in cash on the day."),
  "fr": ("Comment aller aux Bains de Llo depuis Barcelone sans voiture ?", "Avec notre excursion en autocar du dimanche 24 janvier : départ à 07:00 de Barcelone, à côté de la Plaça Universitat (métro L1/L2), pause sur une aire de service, arrivée à Llo vers 11:00 et retour à Barcelone vers 19:00. Tu paies 33 € à la réservation et 17 € pour l'entrée aux bains, en espèces le jour du voyage."),
  "it": ("Come arrivare alle terme di Llo da Barcellona senza auto?", "Con la nostra gita in pullman di domenica 24 gennaio: partenza alle 07:00 da Barcellona, accanto a Plaça Universitat (metro L1/L2), sosta in un'area di servizio, arrivo a Llo verso le 11:00 e rientro a Barcellona verso le 19:00. Paghi 33 € alla prenotazione e 17 € per l'ingresso alle terme in contanti il giorno del viaggio.")}),
 ("llo", 5, {
  "es": ("¿Cuánto tiempo estamos en los baños?", "Unas dos horas y media: llegamos hacia las 11:00 y salimos hacia Puigcerdà a las 13:30."),
  "ca": ("Quant de temps som als banys?", "Unes dues hores i mitja: arribem cap a les 11:00 i sortim cap a Puigcerdà a les 13:30."),
  "en": ("How long do we spend at the baths?", "About two and a half hours: we arrive around 11:00 and leave for Puigcerdà at 13:30."),
  "fr": ("Combien de temps restons-nous aux bains ?", "Environ deux heures et demie : nous arrivons vers 11:00 et repartons vers Puigcerdà à 13:30."),
  "it": ("Quanto tempo restiamo alle terme?", "Circa due ore e mezza: arriviamo verso le 11:00 e ripartiamo per Puigcerdà alle 13:30.")}),
 ("llo", 6, {
  "es": ("¿A qué temperatura está el agua?", "El agua termal sale entre 34 y 39 °C. Hay piscinas al aire libre e interiores, jacuzzi, chorros de hidromasaje, sauna y hammam."),
  "ca": ("A quina temperatura és l'aigua?", "L'aigua termal surt entre 34 i 39 °C. Hi ha piscines a l'aire lliure i interiors, jacuzzi, dolls d'hidromassatge, sauna i hammam."),
  "en": ("How warm is the water?", "The thermal water comes out at between 34 and 39 °C. There are outdoor and indoor pools, a jacuzzi, massage jets, a sauna and a hammam."),
  "fr": ("À quelle température est l'eau ?", "L'eau thermale sort entre 34 et 39 °C. Il y a des bassins extérieurs et intérieurs, un jacuzzi, des jets de massage, un sauna et un hammam."),
  "it": ("A che temperatura è l'acqua?", "L'acqua termale sgorga tra 34 e 39 °C. Ci sono piscine all'aperto e al coperto, jacuzzi, getti idromassaggio, sauna e hammam.")}),
 ("llo", 7, {
  "es": ("¿Qué hacemos en Puigcerdà?", "De 14:00 a 16:30 tienes tiempo libre para comer y pasear por el pueblo y su lago. La comida no está incluida."),
  "ca": ("Què fem a Puigcerdà?", "De 14:00 a 16:30 tens temps lliure per dinar i passejar pel poble i el seu estany. El dinar no hi és inclòs."),
  "en": ("What do we do in Puigcerdà?", "From 14:00 to 16:30 you have free time for lunch and a walk around the town and its lake. Lunch is not included."),
  "fr": ("Que faisons-nous à Puigcerdà ?", "De 14:00 à 16:30, tu as du temps libre pour déjeuner et te promener dans la ville et autour de son lac. Le repas n'est pas inclus."),
  "it": ("Cosa facciamo a Puigcerdà?", "Dalle 14:00 alle 16:30 hai tempo libero per pranzare e passeggiare per il paese e intorno al suo lago. Il pranzo non è incluso.")}),
 ("ang", 4, {
  "es": ("¿Cómo ir a Les Angles desde Barcelona sin coche?", "Con nuestra excursión en autocar del domingo 31 de enero: salida a las 07:30 desde Barcelona, al lado de Plaça Universitat (metro L1/L2), llegada a Les Angles entre las 10:00 y las 10:30, salida a las 16:15 y vuelta a Barcelona hacia las 19:30. 34 € por persona."),
  "ca": ("Com anar a Les Angles des de Barcelona sense cotxe?", "Amb la nostra excursió amb autocar del diumenge 31 de gener: sortida a les 07:30 des de Barcelona, al costat de la Plaça Universitat (metro L1/L2), arribada a Les Angles entre les 10:00 i les 10:30, sortida a les 16:15 i tornada a Barcelona cap a les 19:30. 34 € per persona."),
  "en": ("How do I get to Les Angles from Barcelona without a car?", "On our coach day trip on Sunday 31 January: departure at 07:30 from Barcelona, next to Plaça Universitat (metro L1/L2), arrival in Les Angles between 10:00 and 10:30, departure at 16:15 and back in Barcelona around 19:30. €34 per person."),
  "fr": ("Comment aller aux Angles depuis Barcelone sans voiture ?", "Avec notre excursion en autocar du dimanche 31 janvier : départ à 07:30 de Barcelone, à côté de la Plaça Universitat (métro L1/L2), arrivée aux Angles entre 10:00 et 10:30, départ à 16:15 et retour à Barcelone vers 19:30. 34 € par personne."),
  "it": ("Come arrivare a Les Angles da Barcellona senza auto?", "Con la nostra gita in pullman di domenica 31 gennaio: partenza alle 07:30 da Barcellona, accanto a Plaça Universitat (metro L1/L2), arrivo a Les Angles tra le 10:00 e le 10:30, partenza alle 16:15 e rientro a Barcellona verso le 19:30. 34 € a persona.")}),
 ("ang", 5, {
  "es": ("¿Cuánto cuesta el parque de animales de Les Angles?", "La entrada son 15 € y se paga allí. Vamos en grupo de 11:00 a 13:00. El parque está a unos 2 km del pueblo, a 1.800 m, con osos, lobos, linces, renos y bisontes en semilibertad."),
  "ca": ("Quant costa el parc d'animals de Les Angles?", "L'entrada són 15 € i es paga allà. Hi anem en grup d'11:00 a 13:00. El parc és a uns 2 km del poble, a 1.800 m, amb óssos, llops, linxs, rens i bisons en semillibertat."),
  "en": ("How much is the Les Angles animal park?", "Entry is €15, paid there. We go as a group from 11:00 to 13:00. The park is about 2 km from the village, at 1,800 m, with bears, wolves, lynx, reindeer and bison roaming in large enclosures."),
  "fr": ("Combien coûte le parc animalier des Angles ?", "L'entrée coûte 15 €, à payer sur place. Nous y allons en groupe de 11:00 à 13:00. Le parc est à environ 2 km du village, à 1 800 m, avec ours, loups, lynx, rennes et bisons en semi-liberté."),
  "it": ("Quanto costa il parco degli animali di Les Angles?", "L'ingresso costa 15 € e si paga sul posto. Ci andiamo in gruppo dalle 11:00 alle 13:00. Il parco è a circa 2 km dal paese, a 1.800 m, con orsi, lupi, linci, renne e bisonti in semilibertà.")}),
 ("ang", 6, {
  "es": ("¿Cuánto cuesta alquilar esquís o snowboard?", "El alquiler de esquí son 25 € y el de snowboard 35 €, en Les Angles. El forfait va aparte."),
  "ca": ("Quant costa llogar esquís o surf de neu?", "El lloguer d'esquí són 25 € i el de surf de neu 35 €, a Les Angles. El forfet va a part."),
  "en": ("How much is ski or snowboard rental?", "Ski rental is €25 and snowboard rental €35, in Les Angles. The lift pass is extra."),
  "fr": ("Combien coûte la location de skis ou de snowboard ?", "La location de skis coûte 25 € et celle de snowboard 35 €, aux Angles. Le forfait est en plus."),
  "it": ("Quanto costa noleggiare sci o snowboard?", "Il noleggio degli sci costa 25 € e quello dello snowboard 35 €, a Les Angles. Lo skipass è a parte.")}),
 ("and", 8, {
  "es": ("¿Cómo ir a la nieve en Andorra desde Barcelona sin coche?", "Con nuestra excursión en autocar del domingo 10 de enero: salida a las 08:00 desde Barcelona, al lado de Plaça Universitat (metro L1/L2), 2 horas en Grandvalira, tiempo libre en Andorra la Vella y vuelta desde Andorra a las 17:00 (llegada hacia las 21:30). 36 € por persona."),
  "ca": ("Com anar a la neu a Andorra des de Barcelona sense cotxe?", "Amb la nostra excursió amb autocar del diumenge 10 de gener: sortida a les 08:00 des de Barcelona, al costat de la Plaça Universitat (metro L1/L2), 2 hores a Grandvalira, temps lliure a Andorra la Vella i tornada des d'Andorra a les 17:00 (arribada cap a les 21:30). 36 € per persona."),
  "en": ("How do I get to the snow in Andorra from Barcelona without a car?", "On our coach day trip on Sunday 10 January: departure at 08:00 from Barcelona, next to Plaça Universitat (metro L1/L2), 2 hours in Grandvalira, free time in Andorra la Vella and departure from Andorra at 17:00 (back around 21:30). €36 per person."),
  "fr": ("Comment aller à la neige en Andorre depuis Barcelone sans voiture ?", "Avec notre excursion en autocar du dimanche 10 janvier : départ à 08:00 de Barcelone, à côté de la Plaça Universitat (métro L1/L2), 2 heures à Grandvalira, temps libre à Andorre-la-Vieille et départ d'Andorre à 17:00 (retour vers 21:30). 36 € par personne."),
  "it": ("Come andare sulla neve in Andorra da Barcellona senza auto?", "Con la nostra gita in pullman di domenica 10 gennaio: partenza alle 08:00 da Barcellona, accanto a Plaça Universitat (metro L1/L2), 2 ore a Grandvalira, tempo libero ad Andorra la Vella e partenza dall'Andorra alle 17:00 (rientro verso le 21:30). 36 € a persona.")}),
 ("and", 9, {
  "es": ("¿Hace falta saber esquiar?", "No. En Grandvalira puedes jugar con la nieve, hacer fotos o pasear. Si quieres esquiar, el forfait y el material van aparte, y la parada dura 2 horas."),
  "ca": ("Cal saber esquiar?", "No. A Grandvalira pots jugar amb la neu, fer fotos o passejar. Si vols esquiar, el forfet i el material van a part, i la parada dura 2 hores."),
  "en": ("Do I need to know how to ski?", "No. In Grandvalira you can play in the snow, take photos or go for a walk. If you want to ski, the lift pass and equipment are extra, and the stop lasts 2 hours."),
  "fr": ("Faut-il savoir skier ?", "Non. À Grandvalira, tu peux jouer dans la neige, faire des photos ou te promener. Si tu veux skier, le forfait et le matériel sont en plus, et l'arrêt dure 2 heures."),
  "it": ("Bisogna saper sciare?", "No. A Grandvalira puoi giocare con la neve, fare foto o passeggiare. Se vuoi sciare, skipass e attrezzatura sono a parte, e la sosta dura 2 ore.")}),
]
def q(s): return "$q$" + s + "$q$"
ct = json.load(open(f"{D}/molina_ct.json")); es = json.load(open(f"{D}/molina_es.json"))[0]
docs = {"es": es["content"]}
for r in ct:
    if r["field"] == "content":
        v = r["value"]; docs[r["locale"]] = json.loads(v) if isinstance(v, str) else v
out = ["begin;"]
for l, d in docs.items():
    c = d["content"]
    assert c[8]["type"] == "heading" and c[12]["type"] == "heading", l
    d["content"] = c[:8] + CTA[l] + c[12:]
    js = json.dumps(d, ensure_ascii=False)
    assert "$q$" not in js
    if l == "es":
        out.append(f"update posts set content={q(js)}::jsonb, seo_description={q(META['es'])}, updated_at=now() where slug='como-ir-a-la-molina-desde-barcelona';")
    else:
        out.append(f"update content_translations set value=to_jsonb({q(js)}::text), updated_at=now() where entity='post' and entity_id='7fd6e670-bf8f-4773-9c6b-4bece9d3a68f' and locale='{l}' and field='content';")
        out.append(f"update content_translations set value=to_jsonb({q(META[l])}::text), updated_at=now() where entity='post' and entity_id='7fd6e670-bf8f-4773-9c6b-4bece9d3a68f' and locale='{l}' and field='seo_description';")
for tour, sort, langs in FAQ:
    fid = str(uuid.uuid5(uuid.NAMESPACE_URL, f"tripcelona/faq/{tour}/{sort}/2027-01"))
    qq, aa = langs["es"]
    out.append(f"insert into tour_faqs (id,tour_id,question,answer,sort_order) values ('{fid}','{TOUR[tour]}',{q(qq)},{q(aa)},{sort}) on conflict (id) do update set question=excluded.question, answer=excluded.answer, updated_at=now();")
    for l in ("ca", "en", "fr", "it"):
        qq, aa = langs[l]
        for f, v in (("question", qq), ("answer", aa)):
            out.append(f"insert into content_translations (entity,entity_id,locale,field,value) values ('tour_faq','{fid}','{l}','{f}',to_jsonb({q(v)}::text)) on conflict (entity,entity_id,locale,field) do update set value=excluded.value, updated_at=now();")
out.append("commit;")
for l, m in META.items(): print(f"-- meta {l} {len(m)}", file=sys.stderr)
print("\n".join(out))
