# Draft blog post "Cómo ir a Les Angles desde Barcelona" (5 langs). Prints SQL (insert as DRAFT; owner publishes).
import json, uuid
PID = str(uuid.uuid5(uuid.NAMESPACE_URL, "tripcelona/post/como-ir-a-les-angles-desde-barcelona"))
ANG = "/excursiones/les-angles-nieve-animales-tobogan"; AND = "/excursiones/andorra-nieve-grandvalira-andorra-la-vella"; MOL = "/blog/como-ir-a-la-molina-desde-barcelona"
def t(s): return {"type": "text", "text": s}
def a(s, h): return {"type": "text", "text": s, "marks": [{"type": "link", "attrs": {"href": h}}]}
def p(*c): return {"type": "paragraph", "content": list(c)}
def h(n, s): return {"type": "heading", "attrs": {"level": n}, "content": [t(s)]}
def ul(*items): return {"type": "bulletList", "content": [{"type": "listItem", "content": [p(*i) if isinstance(i, list) else p(t(i))]} for i in items]}
L = {}
L["es"] = dict(
 title="Cómo ir a Les Angles desde Barcelona: coche, tren o excursión",
 seo_title="Cómo ir a Les Angles desde Barcelona: coche, tren o bus",
 seo_description="De Barcelona a Les Angles: 203 km, unas 2 h 40 en coche por el túnel del Cadí; en tren es complicado. Excursión en autocar el 31 de enero, 34 €.",
 excerpt="Coche, tren o excursión en autocar: cómo llegar de Barcelona a Les Angles, la estación del Pirineo francés con nieve, parque de animales y tobogán.",
 body=[
  p(t("Les Angles es un pueblo y estación de esquí del Pirineo francés, en el Capcir, a unos 203 km de Barcelona. Tiene unos 55 km de pistas, un parque de animales y el tobogán Lou Bac. Así puedes llegar en un día.")),
  h(2, "En coche: unas 2 h 40 por el túnel del Cadí"),
  p(t("La ruta más rápida es la C-16 hasta el túnel del Cadí (de peaje), Puigcerdà y, ya en Francia, Mont-Louis. Desde Puigcerdà quedan unos 32 km. En invierno lleva cadenas o neumáticos de invierno: la última subida al Capcir puede tener nieve.")),
  h(2, "En transporte público: posible, pero largo"),
  p(t("No hay autobús directo. La opción es el tren R3 de Rodalies hasta Puigcerdà o Latour-de-Carol, el Tren Groc (Train Jaune) hasta Mont-Louis-La Cabanasse y, desde allí, un autobús regional o un taxi hasta la estación. Con tantos transbordos, casi no queda tiempo para la nieve si vuelves el mismo día.")),
  h(2, "Sin coche: excursión de un día con Tripcelona"),
  p(t("El domingo 31 de enero salimos en autocar a las 07:30 desde Barcelona, al lado de Plaça Universitat (metro L1/L2). Llegamos a Les Angles entre las 10:00 y las 10:30 y salimos a las 16:15, para estar en Barcelona hacia las 19:30.")),
  ul("Precio: 34 € por persona, con autocar ida y vuelta y guía.",
     "De 11:00 a 13:00 vamos en grupo al parque de animales (15 €, se paga allí).",
     "El resto del día es libre: esquí o snowboard (alquiler 25 € o 35 €), el tobogán Lou Bac o un paseo por el pueblo.",
     "No hace falta esquiar. Lleva DNI, pasaporte o NIE/TIE: vamos a Francia."),
  p(t("Toda la información y la reserva, en la "), a("excursión a Les Angles desde Barcelona", ANG), t(".")),
  h(2, "Qué llevar"),
  p(t("Ropa de nieve o de abrigo por capas, calzado impermeable, guantes, gafas de sol y crema solar. La comida no está incluida: llévala o come en el pueblo.")),
  h(2, "Preguntas frecuentes"),
  h(3, "¿Cuánto se tarda de Barcelona a Les Angles?"),
  p(t("Unas 2 horas y 40 minutos en coche, sin contar paradas. En nuestra excursión, con una parada, llegamos unas 3 horas después de salir.")),
  h(3, "¿Se puede ir a Les Angles en un día desde Barcelona?"),
  p(t("Sí. Saliendo temprano tienes unas 6 horas allí y vuelves a Barcelona por la tarde.")),
  h(3, "¿Hay otras excursiones a la nieve desde Barcelona?"),
  p(t("Sí. El domingo 10 de enero vamos a "), a("Andorra y Grandvalira", AND), t(" (08:00–21:30, 36 €). Si prefieres ir por tu cuenta, mira "), a("cómo ir a La Molina desde Barcelona", MOL), t(".")),
  p(t("Foto de portada: la estación de Les Angles y el Capcir nevado, Jack ma, "), a("CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"), t(", Wikimedia Commons.")),
 ])
L["ca"] = dict(
 title="Com anar a Les Angles des de Barcelona: cotxe, tren o excursió",
 seo_title="Com anar a Les Angles des de Barcelona: cotxe, tren o bus",
 seo_description="De Barcelona a Les Angles: 203 km, unes 2 h 40 en cotxe pel túnel del Cadí; en tren és complicat. Excursió amb autocar el 31 de gener, 34 €.",
 excerpt="Cotxe, tren o excursió amb autocar: com arribar de Barcelona a Les Angles, l'estació del Pirineu francès amb neu, parc d'animals i tobogan.",
 body=[
  p(t("Les Angles és un poble i estació d'esquí del Pirineu francès, al Capcir, a uns 203 km de Barcelona. Té uns 55 km de pistes, un parc d'animals i el tobogan Lou Bac. Així hi pots arribar en un dia.")),
  h(2, "En cotxe: unes 2 h 40 pel túnel del Cadí"),
  p(t("La ruta més ràpida és la C-16 fins al túnel del Cadí (de peatge), Puigcerdà i, ja a França, Mont-Louis. Des de Puigcerdà en queden uns 32 km. A l'hivern porta cadenes o pneumàtics d'hivern: l'última pujada al Capcir pot tenir neu.")),
  h(2, "En transport públic: possible, però llarg"),
  p(t("No hi ha autobús directe. L'opció és el tren R3 de Rodalies fins a Puigcerdà o la Tor de Querol, el Tren Groc fins a Mont-Louis-La Cabanasse i, des d'allà, un autobús regional o un taxi fins a l'estació. Amb tants transbords, gairebé no queda temps per a la neu si tornes el mateix dia.")),
  h(2, "Sense cotxe: excursió d'un dia amb Tripcelona"),
  p(t("El diumenge 31 de gener sortim amb autocar a les 07:30 des de Barcelona, al costat de la Plaça Universitat (metro L1/L2). Arribem a Les Angles entre les 10:00 i les 10:30 i sortim a les 16:15, per ser a Barcelona cap a les 19:30.")),
  ul("Preu: 34 € per persona, amb autocar d'anada i tornada i guia.",
     "D'11:00 a 13:00 anem en grup al parc d'animals (15 €, es paga allà).",
     "La resta del dia és lliure: esquí o surf de neu (lloguer 25 € o 35 €), el tobogan Lou Bac o un passeig pel poble.",
     "No cal saber esquiar. Porta DNI, passaport o NIE/TIE: anem a França."),
  p(t("Tota la informació i la reserva, a l'"), a("excursió a Les Angles des de Barcelona", ANG), t(".")),
  h(2, "Què portar"),
  p(t("Roba de neu o d'abric per capes, calçat impermeable, guants, ulleres de sol i crema solar. El dinar no hi és inclòs: porta'l o menja al poble.")),
  h(2, "Preguntes freqüents"),
  h(3, "Quant es triga de Barcelona a Les Angles?"),
  p(t("Unes 2 hores i 40 minuts en cotxe, sense comptar parades. A la nostra excursió, amb una parada, arribem unes 3 hores després de sortir.")),
  h(3, "Es pot anar a Les Angles en un dia des de Barcelona?"),
  p(t("Sí. Sortint d'hora tens unes 6 hores allà i tornes a Barcelona al vespre.")),
  h(3, "Hi ha altres excursions a la neu des de Barcelona?"),
  p(t("Sí. El diumenge 10 de gener anem a "), a("Andorra i Grandvalira", AND), t(" (08:00–21:30, 36 €). Si prefereixes anar-hi pel teu compte, mira "), a("com anar a La Molina des de Barcelona", MOL), t(".")),
  p(t("Foto de portada: l'estació de Les Angles i el Capcir nevat, Jack ma, "), a("CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"), t(", Wikimedia Commons.")),
 ])
L["en"] = dict(
 title="How to get to Les Angles from Barcelona: car, train or day trip",
 seo_title="How to get to Les Angles from Barcelona: car, train or bus",
 seo_description="Barcelona to Les Angles: 203 km, about 2 h 40 by car through the Cadí tunnel; by train it's hard. Coach day trip on 31 January, €34.",
 excerpt="Car, train or coach day trip: how to get from Barcelona to Les Angles, the French Pyrenees resort with snow, an animal park and a toboggan.",
 body=[
  p(t("Les Angles is a village and ski resort in the French Pyrenees, in the Capcir, about 203 km from Barcelona. It has around 55 km of slopes, an animal park and the Lou Bac toboggan. Here is how to get there in a day.")),
  h(2, "By car: about 2 h 40 through the Cadí tunnel"),
  p(t("The fastest route is the C-16 to the Cadí tunnel (toll), Puigcerdà and, once in France, Mont-Louis. From Puigcerdà it is about 32 km. In winter carry chains or fit winter tyres: the last climb to the Capcir can be snowy.")),
  h(2, "By public transport: possible, but long"),
  p(t("There is no direct bus. You can take the Rodalies R3 train to Puigcerdà or Latour-de-Carol, the Train Jaune (yellow train) to Mont-Louis-La Cabanasse and then a regional bus or a taxi to the resort. With so many changes, there is hardly any time left for the snow if you come back the same day.")),
  h(2, "Without a car: day trip with Tripcelona"),
  p(t("On Sunday 31 January we leave by coach at 07:30 from Barcelona, next to Plaça Universitat (metro L1/L2). We arrive in Les Angles between 10:00 and 10:30 and leave at 16:15, back in Barcelona around 19:30.")),
  ul("Price: €34 per person, with return coach and guide.",
     "From 11:00 to 13:00 we visit the animal park as a group (€15, paid there).",
     "The rest of the day is free: skiing or snowboarding (rental €25 or €35), the Lou Bac toboggan or a walk around the village.",
     "You don't need to ski. Bring your ID card, passport or NIE/TIE: we go to France."),
  p(t("All the details and booking on the "), a("Les Angles day trip from Barcelona", ANG), t(" page.")),
  h(2, "What to bring"),
  p(t("Snow gear or warm clothes in layers, waterproof shoes, gloves, sunglasses and sun cream. Lunch is not included: bring your own or eat in the village.")),
  h(2, "Frequently asked questions"),
  h(3, "How long does it take from Barcelona to Les Angles?"),
  p(t("About 2 hours 40 minutes by car, without stops. On our trip, with one stop, we arrive about 3 hours after leaving.")),
  h(3, "Can you do Les Angles as a day trip from Barcelona?"),
  p(t("Yes. If you leave early you get about 6 hours there and are back in Barcelona in the evening.")),
  h(3, "Are there other snow day trips from Barcelona?"),
  p(t("Yes. On Sunday 10 January we go to "), a("Andorra and Grandvalira", AND), t(" (08:00–21:30, €36). If you'd rather go on your own, see "), a("how to get to La Molina from Barcelona", MOL), t(".")),
  p(t("Cover photo: Les Angles ski resort and the snowy Capcir, Jack ma, "), a("CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"), t(", Wikimedia Commons.")),
 ])
L["fr"] = dict(
 title="Comment aller aux Angles depuis Barcelone : voiture, train ou excursion",
 seo_title="Aller aux Angles depuis Barcelone : voiture, train ou bus",
 seo_description="De Barcelone aux Angles : 203 km, environ 2 h 40 en voiture par le tunnel du Cadí ; en train, c'est compliqué. Excursion en autocar le 31 janvier, 34 €.",
 excerpt="Voiture, train ou excursion en autocar : comment aller de Barcelone aux Angles, la station des Pyrénées avec neige, parc animalier et luge.",
 body=[
  p(t("Les Angles est un village et une station de ski des Pyrénées françaises, dans le Capcir, à environ 203 km de Barcelone. On y trouve environ 55 km de pistes, un parc animalier et la luge Lou Bac. Voici comment y aller dans la journée.")),
  h(2, "En voiture : environ 2 h 40 par le tunnel du Cadí"),
  p(t("Le plus rapide est la C-16 jusqu'au tunnel du Cadí (payant), Puigcerdà puis, en France, Mont-Louis. Depuis Puigcerdà, il reste environ 32 km. En hiver, prévoyez des chaînes ou des pneus hiver : la dernière montée vers le Capcir peut être enneigée.")),
  h(2, "En transports en commun : possible, mais long"),
  p(t("Il n'y a pas de bus direct. Il faut prendre le train R3 de Rodalies jusqu'à Puigcerdà ou Latour-de-Carol, le Train Jaune jusqu'à Mont-Louis-La Cabanasse, puis un bus régional ou un taxi jusqu'à la station. Avec autant de correspondances, il reste peu de temps pour la neige si vous rentrez le jour même.")),
  h(2, "Sans voiture : excursion d'une journée avec Tripcelona"),
  p(t("Le dimanche 31 janvier, nous partons en autocar à 07:30 de Barcelone, à côté de la Plaça Universitat (métro L1/L2). Nous arrivons aux Angles entre 10:00 et 10:30 et repartons à 16:15, pour être à Barcelone vers 19:30.")),
  ul("Prix : 34 € par personne, avec autocar aller-retour et guide.",
     "De 11:00 à 13:00, nous allons en groupe au parc animalier (15 €, à payer sur place).",
     "Le reste de la journée est libre : ski ou snowboard (location 25 € ou 35 €), la luge Lou Bac ou une balade dans le village.",
     "Pas besoin de skier. Prévoyez votre carte d'identité, passeport ou NIE/TIE : nous allons en France."),
  p(t("Toutes les infos et la réservation sur la page de l'"), a("excursion aux Angles depuis Barcelone", ANG), t(".")),
  h(2, "Quoi emporter"),
  p(t("Tenue de neige ou vêtements chauds en couches, chaussures imperméables, gants, lunettes de soleil et crème solaire. Le repas n'est pas inclus : apportez-le ou mangez au village.")),
  h(2, "Questions fréquentes"),
  h(3, "Combien de temps faut-il de Barcelone aux Angles ?"),
  p(t("Environ 2 h 40 en voiture, sans les pauses. Lors de notre excursion, avec une pause, nous arrivons environ 3 heures après le départ.")),
  h(3, "Peut-on aller aux Angles dans la journée depuis Barcelone ?"),
  p(t("Oui. En partant tôt, vous avez environ 6 heures sur place et rentrez à Barcelone le soir.")),
  h(3, "Y a-t-il d'autres excursions à la neige depuis Barcelone ?"),
  p(t("Oui. Le dimanche 10 janvier, nous allons en "), a("Andorre et à Grandvalira", AND), t(" (08:00–21:30, 36 €). Si vous préférez y aller seul, voyez "), a("comment aller à La Molina depuis Barcelone", MOL), t(".")),
  p(t("Photo de couverture : la station des Angles et le Capcir enneigé, Jack ma, "), a("CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"), t(", Wikimedia Commons.")),
 ])
L["it"] = dict(
 title="Come arrivare a Les Angles da Barcellona: auto, treno o gita",
 seo_title="Come arrivare a Les Angles da Barcellona: auto, treno o bus",
 seo_description="Da Barcellona a Les Angles: 203 km, circa 2 h 40 in auto dal tunnel del Cadí; in treno è complicato. Gita in pullman il 31 gennaio, 34 €.",
 excerpt="Auto, treno o gita in pullman: come arrivare da Barcellona a Les Angles, la stazione dei Pirenei francesi con neve, parco degli animali e slittino.",
 body=[
  p(t("Les Angles è un paese e una stazione sciistica dei Pirenei francesi, nel Capcir, a circa 203 km da Barcellona. Ha circa 55 km di piste, un parco degli animali e lo slittino Lou Bac. Ecco come arrivarci in giornata.")),
  h(2, "In auto: circa 2 h 40 dal tunnel del Cadí"),
  p(t("Il percorso più rapido è la C-16 fino al tunnel del Cadí (a pedaggio), Puigcerdà e, già in Francia, Mont-Louis. Da Puigcerdà mancano circa 32 km. In inverno porta le catene o monta gomme invernali: l'ultima salita verso il Capcir può essere innevata.")),
  h(2, "Con i mezzi pubblici: possibile, ma lungo"),
  p(t("Non c'è un autobus diretto. Si prende il treno R3 di Rodalies fino a Puigcerdà o Latour-de-Carol, il Treno Giallo (Train Jaune) fino a Mont-Louis-La Cabanasse e poi un autobus regionale o un taxi fino alla stazione. Con tanti cambi, resta poco tempo per la neve se torni in giornata.")),
  h(2, "Senza auto: gita di un giorno con Tripcelona"),
  p(t("Domenica 31 gennaio partiamo in pullman alle 07:30 da Barcellona, accanto a Plaça Universitat (metro L1/L2). Arriviamo a Les Angles tra le 10:00 e le 10:30 e ripartiamo alle 16:15, per essere a Barcellona verso le 19:30.")),
  ul("Prezzo: 34 € a persona, con pullman andata e ritorno e guida.",
     "Dalle 11:00 alle 13:00 andiamo in gruppo al parco degli animali (15 €, si paga sul posto).",
     "Il resto della giornata è libero: sci o snowboard (noleggio 25 € o 35 €), lo slittino Lou Bac o una passeggiata in paese.",
     "Non serve saper sciare. Porta carta d'identità, passaporto o NIE/TIE: andiamo in Francia."),
  p(t("Tutte le informazioni e la prenotazione nella pagina della "), a("gita a Les Angles da Barcellona", ANG), t(".")),
  h(2, "Cosa portare"),
  p(t("Abbigliamento da neve o abiti caldi a strati, scarpe impermeabili, guanti, occhiali da sole e crema solare. Il pranzo non è incluso: portalo o mangia in paese.")),
  h(2, "Domande frequenti"),
  h(3, "Quanto ci vuole da Barcellona a Les Angles?"),
  p(t("Circa 2 ore e 40 minuti in auto, senza soste. Nella nostra gita, con una sosta, arriviamo circa 3 ore dopo la partenza.")),
  h(3, "Si può andare a Les Angles in giornata da Barcellona?"),
  p(t("Sì. Partendo presto hai circa 6 ore sul posto e torni a Barcellona la sera.")),
  h(3, "Ci sono altre gite sulla neve da Barcellona?"),
  p(t("Sì. Domenica 10 gennaio andiamo in "), a("Andorra e a Grandvalira", AND), t(" (08:00–21:30, 36 €). Se preferisci andare per conto tuo, leggi "), a("come arrivare a La Molina da Barcellona", MOL), t(".")),
  p(t("Foto di copertina: la stazione di Les Angles e il Capcir innevato, Jack ma, "), a("CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"), t(", Wikimedia Commons.")),
 ])
import sys
for l, d in L.items():
    print(f"-- {l} title {len(d['seo_title'])} desc {len(d['seo_description'])}", file=sys.stderr)
def q(s): assert "$q$" not in s; return "$q$" + s + "$q$"
doc = lambda l: json.dumps({"type": "doc", "content": L[l]["body"]}, ensure_ascii=False)
es = L["es"]
out = [f"insert into posts (id,slug,title,excerpt,cover_id,content,status,seo_title,seo_description,reading_minutes,tags) values ('{PID}','como-ir-a-les-angles-desde-barcelona',{q(es['title'])},{q(es['excerpt'])},'06973903-a099-5603-898a-974dffd21976',{q(doc('es'))}::jsonb,'draft',{q(es['seo_title'])},{q(es['seo_description'])},3,array['nieve','les angles','excursiones desde Barcelona']) on conflict (id) do update set title=excluded.title, excerpt=excluded.excerpt, content=excluded.content, seo_title=excluded.seo_title, seo_description=excluded.seo_description, updated_at=now();"]
for l in ("ca", "en", "fr", "it"):
    d = L[l]
    for f, v in (("title", d["title"]), ("seo_title", d["seo_title"]), ("seo_description", d["seo_description"]), ("excerpt", d["excerpt"]), ("content", doc(l))):
        out.append(f"insert into content_translations (entity,entity_id,locale,field,value) values ('post','{PID}','{l}','{f}',to_jsonb({q(v)}::text)) on conflict (entity,entity_id,locale,field) do update set value=excluded.value, updated_at=now();")
print("\n".join(out))
