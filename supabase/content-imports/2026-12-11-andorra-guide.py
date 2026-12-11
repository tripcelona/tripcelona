import json, uuid
TOUR='05b2e54e-917c-4bed-8a33-13110a86e2cb'
DEP='d8e9bc68-9214-4338-8d59-3e36ec897868'
L=['es','en','fr','ca','it']
def q(s): return "'"+s.replace("'","''")+"'"
def J(v): return q(json.dumps(v, ensure_ascii=False))+"::jsonb"
P=lambda s:{"type":"paragraph","content":[{"type":"text","text":s}]}
H=lambda s:{"type":"heading","attrs":{"level":3},"content":[{"type":"text","text":s}]}
def table(head, rows):
    r=[{"type":"tableRow","content":[{"type":"tableHeader","content":[P(head[0])]},{"type":"tableHeader","content":[P(head[1])]}]}]
    for a,b in rows: r.append({"type":"tableRow","content":[{"type":"tableHeader","content":[P(a)]},{"type":"tableCell","content":[P(b)]}]})
    return {"type":"table","content":r}
def bl(items): return {"type":"bulletList","content":[{"type":"listItem","content":[P(i)]} for i in items]}
ROUTE={"type":"routeMap","attrs":{"title":"Barcelona → Grandvalira → Andorra la Vella","points":[{"lat":41.3953,"lng":2.183,"name":"Barcelona (Arc de Triomf)"},{"lat":42.5768,"lng":1.6676,"name":"Grandvalira"},{"lat":42.5063,"lng":1.5218,"name":"Andorra la Vella"}]}}

C={}
C['es']=dict(
 title="Andorra: nieve en Grandvalira + Andorra la Vella y su mercado de Navidad",
 summary="Nieve en Grandvalira y Navidad en Andorra la Vella, en un solo día desde Barcelona.",
 seo_description="Excursión de un día en autocar desde Barcelona: nieve en Grandvalira y compras y mercado de Navidad en Andorra la Vella. Domingo 27 de diciembre, de 08:00 a 21:30, desde 36 € por persona.",
 highlights=["Nieve en Grandvalira","Mercado de Navidad y luces en Andorra la Vella","Shopping y tiempo libre en el centro","Autocar privado ida y vuelta desde Barcelona"],
 inclusions=["Autocar privado ida y vuelta","Guía de Tripcelona todo el día","Paseo guiado opcional de 20–30 minutos","Plano de la ciudad","Asistencia durante el viaje"],
 exclusions=["Comida y bebida","Compras y gastos personales","Forfait y material de esquí en Grandvalira","Entradas como Caldea u otras actividades"],
 packing_list=["DNI o pasaporte en vigor","Ropa de abrigo","Guantes y gorro","Gafas de sol","Calzado cómodo e impermeable"],
 meeting_point="Arc de Triomf, junto a Estació del Nord (fuera de la estación) · C/ d'Alí Bei 80, 08013 Barcelona · Metro L1 Arc de Triomf · Llegar 15 minutos antes (la ubicación exacta te la enviamos en el ticket que recibirás después del pago)",
 intro=["Un día de invierno en Andorra con dos paradas: primero la nieve de Grandvalira y después Andorra la Vella, con su mercado de Navidad, sus luces y sus tiendas. Todo a unas 3 horas de Barcelona en autocar.",
        "En Grandvalira subimos a la montaña para disfrutar de la nieve. En Andorra la Vella tienes tiempo libre para hacer compras, pasear por el centro y junto al río Valira, y quien quiera puede unirse a un paseo guiado opcional de 20–30 minutos."],
 glance="De un vistazo", head=("Dato","Detalle"),
 rows=[("Destino","Grandvalira + Andorra la Vella"),("Trayecto","Unas 3 horas"),("Salida de Barcelona","08:00"),("Vuelta desde Andorra","17:00"),("Llegada a Barcelona","21:30 (según el tráfico)")],
 inc_l="Incluido", exc_l="Por tu cuenta", doc_l="Documentación", doc="DNI o pasaporte en vigor (puede haber control fronterizo)",
 route_h="La ruta", notes_h="Notas prácticas",
 notes=["Andorra está fuera de la UE: puede haber control fronterizo.","En la aduana hay límites de compra (sobre todo tabaco y alcohol).","En diciembre hace frío, sobre todo en Grandvalira."],
 itin=[("08:00","Salida desde Arc de Triomf (junto a la Estació del Nord)",None),
       (None,"Parada de descanso","Paramos para estirar las piernas, ir al baño o tomar un café. Máximo 30 minutos."),
       (None,"Grandvalira (2 h)","Subimos a la montaña para disfrutar de la nieve. Fotos, paseo y ese paisaje blanco que solo se ve en invierno."),
       (None,"Andorra la Vella","Shopping a precios más bajos, paseo por el centro, mercado de Navidad y luces navideñas. Y no te pierdas el río Valira y el Pont d'Engordany, un rincón precioso para pasear y hacer fotos. Paseo guiado opcional de 20–30 minutos."),
       ("17:00","Vuelta desde Andorra",None),
       ("21:30","Llegada a Barcelona (Arc de Triomf)","Si hay tráfico o algún imprevisto, podemos llegar un poco más tarde.")],
 faq=[("¿Hay precio para niños?","No. El precio es el mismo para todos porque cada niño ocupa su propia plaza en el autocar."),
      ("¿Hay nieve?","Sí, hay nieve. Nuestra última excursión fue el 8 de diciembre de 2026: fuimos a Grandvalira y disfrutamos de la nieve. Puedes ver los vídeos al final de esta página."),
      ("¿Necesito documentación?","Sí, DNI o pasaporte en vigor (puede haber control fronterizo)."),
      ("¿El forfait de esquí está incluido?","No. En Grandvalira disfrutamos de la nieve. Si quieres esquiar, el forfait y el material van por tu cuenta."),
      ("¿Puedo hacer compras en Andorra?","Sí, hay tiempo libre en Andorra la Vella. Ten en cuenta los límites de compra en la aduana, sobre todo de tabaco y alcohol."),
      ("¿A qué hora volvemos?","Salimos de Andorra a las 17:00 y llegamos a Barcelona (Arc de Triomf, junto a Estació del Nord) hacia las 21:30. Si hay tráfico o algún imprevisto, podemos llegar un poco más tarde."),
      ("¿Dónde es el punto de encuentro?","En Arc de Triomf, junto a Estació del Nord (fuera de la estación). Llega 15 minutos antes. La ubicación exacta te la enviamos en el ticket que recibirás después del pago.")],
)
C['en']=dict(
 title="Andorra: snow at Grandvalira + Andorra la Vella and its Christmas market",
 summary="Snow at Grandvalira and Christmas in Andorra la Vella, in one day from Barcelona.",
 seo_description="Day trip by coach from Barcelona: snow at Grandvalira, shopping and the Christmas market in Andorra la Vella. Sunday 27 December, 08:00 to 21:30, from €36 per person.",
 highlights=["Snow at Grandvalira","Christmas market and lights in Andorra la Vella","Shopping and free time in the centre","Private coach from Barcelona and back"],
 inclusions=["Private coach there and back","Tripcelona guide all day","Optional 20–30 minute guided walk","City map","Assistance during the trip"],
 exclusions=["Food and drinks","Shopping and personal expenses","Ski pass and ski equipment at Grandvalira","Tickets such as Caldea or other activities"],
 packing_list=["Valid ID card or passport","Warm clothes","Gloves and hat","Sunglasses","Comfortable waterproof shoes"],
 meeting_point="Arc de Triomf, next to Estació del Nord (outside the station) · C/ d'Alí Bei 80, 08013 Barcelona · Metro L1 Arc de Triomf · Arrive 15 minutes early (we send the exact location in the ticket you receive after payment)",
 intro=["A winter day in Andorra with two stops: first the snow at Grandvalira, then Andorra la Vella with its Christmas market, lights and shops. All about 3 hours from Barcelona by coach.",
        "At Grandvalira we go up the mountain to enjoy the snow. In Andorra la Vella you have free time to shop, stroll through the centre and along the Valira river, and anyone who wants can join an optional 20–30 minute guided walk."],
 glance="At a glance", head=("Item","Details"),
 rows=[("Destination","Grandvalira + Andorra la Vella"),("Journey","About 3 hours"),("Departure from Barcelona","08:00"),("Return from Andorra","17:00"),("Arrival in Barcelona","21:30 (depending on traffic)")],
 inc_l="Included", exc_l="On your own", doc_l="Documents", doc="Valid ID card or passport (there may be a border check)",
 route_h="The route", notes_h="Practical notes",
 notes=["Andorra is outside the EU: there may be a border check.","Customs has purchase limits (especially tobacco and alcohol).","December is cold, especially at Grandvalira."],
 itin=[("08:00","Departure from Arc de Triomf (next to Estació del Nord)",None),
       (None,"Rest stop","We stop to stretch our legs, use the toilet or have a coffee. 30 minutes at most."),
       (None,"Grandvalira (2 h)","We go up the mountain to enjoy the snow. Photos, a walk and that white landscape you only see in winter."),
       (None,"Andorra la Vella","Shopping at lower prices, a stroll through the centre, the Christmas market and Christmas lights. Don't miss the Valira river and the Pont d'Engordany, a lovely spot for a walk and photos. Optional 20–30 minute guided walk."),
       ("17:00","Return from Andorra",None),
       ("21:30","Arrival in Barcelona (Arc de Triomf)","If there is traffic or something unexpected, we may arrive a little later.")],
 faq=[("Is there a children's price?","No. The price is the same for everyone because each child takes their own seat on the coach."),
      ("Is there snow?","Yes, there is snow. Our last trip was on 8 December 2026: we went to Grandvalira and enjoyed the snow. You can watch the videos at the end of this page."),
      ("Do I need documents?","Yes, a valid ID card or passport (there may be a border check)."),
      ("Is the ski pass included?","No. At Grandvalira we enjoy the snow. If you want to ski, the ski pass and equipment are at your own expense."),
      ("Can I go shopping in Andorra?","Yes, there is free time in Andorra la Vella. Keep in mind the customs purchase limits, especially for tobacco and alcohol."),
      ("What time do we get back?","We leave Andorra at 17:00 and arrive in Barcelona (Arc de Triomf, next to Estació del Nord) around 21:30. If there is traffic or something unexpected, we may arrive a little later."),
      ("Where is the meeting point?","At Arc de Triomf, next to Estació del Nord (outside the station). Arrive 15 minutes early. We send the exact location in the ticket you receive after payment.")],
)
C['fr']=dict(
 title="Andorre : neige à Grandvalira + Andorre-la-Vieille et son marché de Noël",
 summary="Neige à Grandvalira et Noël à Andorre-la-Vieille, en une journée depuis Barcelone.",
 seo_description="Excursion d'une journée en autocar depuis Barcelone : neige à Grandvalira, shopping et marché de Noël à Andorre-la-Vieille. Dimanche 27 décembre, de 08h00 à 21h30, à partir de 36 € par personne.",
 highlights=["Neige à Grandvalira","Marché de Noël et illuminations à Andorre-la-Vieille","Shopping et temps libre dans le centre","Autocar privé aller-retour depuis Barcelone"],
 inclusions=["Autocar privé aller-retour","Guide Tripcelona toute la journée","Visite guidée facultative de 20 à 30 minutes","Plan de la ville","Assistance pendant le voyage"],
 exclusions=["Repas et boissons","Achats et dépenses personnelles","Forfait et matériel de ski à Grandvalira","Entrées comme Caldea ou autres activités"],
 packing_list=["Carte d'identité ou passeport en cours de validité","Vêtements chauds","Gants et bonnet","Lunettes de soleil","Chaussures confortables et imperméables"],
 meeting_point="Arc de Triomf, à côté de l'Estació del Nord (à l'extérieur de la gare) · C/ d'Alí Bei 80, 08013 Barcelone · Métro L1 Arc de Triomf · Arriver 15 minutes avant (nous t'envoyons l'emplacement exact dans le billet que tu recevras après le paiement)",
 intro=["Une journée d'hiver en Andorre avec deux étapes : d'abord la neige de Grandvalira, puis Andorre-la-Vieille avec son marché de Noël, ses illuminations et ses boutiques. Le tout à environ 3 heures de Barcelone en autocar.",
        "À Grandvalira, nous montons en montagne pour profiter de la neige. À Andorre-la-Vieille, tu as du temps libre pour faire du shopping, te promener dans le centre et au bord de la Valira, et qui veut peut suivre une visite guidée facultative de 20 à 30 minutes."],
 glance="En un coup d'œil", head=("Info","Détail"),
 rows=[("Destination","Grandvalira + Andorre-la-Vieille"),("Trajet","Environ 3 heures"),("Départ de Barcelone","08h00"),("Retour d'Andorre","17h00"),("Arrivée à Barcelone","21h30 (selon la circulation)")],
 inc_l="Inclus", exc_l="À ta charge", doc_l="Documents", doc="Carte d'identité ou passeport en cours de validité (il peut y avoir un contrôle à la frontière)",
 route_h="Le trajet", notes_h="Notes pratiques",
 notes=["L'Andorre est hors de l'UE : il peut y avoir un contrôle à la frontière.","La douane limite les achats (surtout tabac et alcool).","En décembre il fait froid, surtout à Grandvalira."],
 itin=[("08:00","Départ d'Arc de Triomf (à côté de l'Estació del Nord)",None),
       (None,"Pause","Nous nous arrêtons pour nous dégourdir les jambes, aller aux toilettes ou prendre un café. 30 minutes maximum."),
       (None,"Grandvalira (2 h)","Nous montons en montagne pour profiter de la neige. Photos, balade et ce paysage blanc que l'on ne voit qu'en hiver."),
       (None,"Andorre-la-Vieille","Shopping à prix plus bas, balade dans le centre, marché de Noël et illuminations. Ne manque pas la Valira et le Pont d'Engordany, un joli coin pour se promener et prendre des photos. Visite guidée facultative de 20 à 30 minutes."),
       ("17:00","Retour d'Andorre",None),
       ("21:30","Arrivée à Barcelone (Arc de Triomf)","En cas de circulation ou d'imprévu, nous pouvons arriver un peu plus tard.")],
 faq=[("Y a-t-il un tarif enfant ?","Non. Le prix est le même pour tous, car chaque enfant occupe sa propre place dans l'autocar."),
      ("Y a-t-il de la neige ?","Oui, il y a de la neige. Notre dernière excursion a eu lieu le 8 décembre 2026 : nous sommes allés à Grandvalira et avons profité de la neige. Tu peux voir les vidéos en bas de cette page."),
      ("Ai-je besoin de documents ?","Oui, une carte d'identité ou un passeport en cours de validité (il peut y avoir un contrôle à la frontière)."),
      ("Le forfait de ski est-il inclus ?","Non. À Grandvalira, nous profitons de la neige. Si tu veux skier, le forfait et le matériel sont à ta charge."),
      ("Puis-je faire du shopping en Andorre ?","Oui, il y a du temps libre à Andorre-la-Vieille. Attention aux limites d'achat à la douane, surtout pour le tabac et l'alcool."),
      ("À quelle heure rentrons-nous ?","Nous quittons l'Andorre à 17h00 et arrivons à Barcelone (Arc de Triomf, à côté de l'Estació del Nord) vers 21h30. En cas de circulation ou d'imprévu, nous pouvons arriver un peu plus tard."),
      ("Où est le point de rendez-vous ?","À Arc de Triomf, à côté de l'Estació del Nord (à l'extérieur de la gare). Arrive 15 minutes avant. Nous t'envoyons l'emplacement exact dans le billet que tu recevras après le paiement.")],
)
C['ca']=dict(
 title="Andorra: neu a Grandvalira + Andorra la Vella i el seu mercat de Nadal",
 summary="Neu a Grandvalira i Nadal a Andorra la Vella, en un sol dia des de Barcelona.",
 seo_description="Excursió d'un dia en autocar des de Barcelona: neu a Grandvalira, compres i mercat de Nadal a Andorra la Vella. Diumenge 27 de desembre, de 08:00 a 21:30, des de 36 € per persona.",
 highlights=["Neu a Grandvalira","Mercat de Nadal i llums a Andorra la Vella","Compres i temps lliure al centre","Autocar privat d'anada i tornada des de Barcelona"],
 inclusions=["Autocar privat d'anada i tornada","Guia de Tripcelona tot el dia","Passeig guiat opcional de 20–30 minuts","Plànol de la ciutat","Assistència durant el viatge"],
 exclusions=["Menjar i beguda","Compres i despeses personals","Forfet i material d'esquí a Grandvalira","Entrades com Caldea o altres activitats"],
 packing_list=["DNI o passaport vigent","Roba d'abric","Guants i gorro","Ulleres de sol","Calçat còmode i impermeable"],
 meeting_point="Arc de Triomf, al costat de l'Estació del Nord (fora de l'estació) · C/ d'Alí Bei 80, 08013 Barcelona · Metro L1 Arc de Triomf · Arriba 15 minuts abans (la ubicació exacta te l'enviem al tiquet que rebràs després del pagament)",
 intro=["Un dia d'hivern a Andorra amb dues parades: primer la neu de Grandvalira i després Andorra la Vella, amb el seu mercat de Nadal, els llums i les botigues. Tot a unes 3 hores de Barcelona en autocar.",
        "A Grandvalira pugem a la muntanya per gaudir de la neu. A Andorra la Vella tens temps lliure per fer compres, passejar pel centre i vora el riu Valira, i qui vulgui pot fer un passeig guiat opcional de 20–30 minuts."],
 glance="D'un cop d'ull", head=("Dada","Detall"),
 rows=[("Destinació","Grandvalira + Andorra la Vella"),("Trajecte","Unes 3 hores"),("Sortida de Barcelona","08:00"),("Tornada des d'Andorra","17:00"),("Arribada a Barcelona","21:30 (segons el trànsit)")],
 inc_l="Inclòs", exc_l="Pel teu compte", doc_l="Documentació", doc="DNI o passaport vigent (hi pot haver control fronterer)",
 route_h="La ruta", notes_h="Notes pràctiques",
 notes=["Andorra és fora de la UE: hi pot haver control fronterer.","A la duana hi ha límits de compra (sobretot tabac i alcohol).","Al desembre fa fred, sobretot a Grandvalira."],
 itin=[("08:00","Sortida des d'Arc de Triomf (al costat de l'Estació del Nord)",None),
       (None,"Parada de descans","Parem per estirar les cames, anar al lavabo o prendre un cafè. Màxim 30 minuts."),
       (None,"Grandvalira (2 h)","Pugem a la muntanya per gaudir de la neu. Fotos, passeig i aquest paisatge blanc que només es veu a l'hivern."),
       (None,"Andorra la Vella","Compres a preus més baixos, passeig pel centre, mercat de Nadal i llums nadalencs. I no et perdis el riu Valira i el Pont d'Engordany, un racó preciós per passejar i fer fotos. Passeig guiat opcional de 20–30 minuts."),
       ("17:00","Tornada des d'Andorra",None),
       ("21:30","Arribada a Barcelona (Arc de Triomf)","Si hi ha trànsit o algun imprevist, podem arribar una mica més tard.")],
 faq=[("Hi ha preu per a nens?","No. El preu és el mateix per a tothom perquè cada nen ocupa la seva pròpia plaça a l'autocar."),
      ("Hi ha neu?","Sí, hi ha neu. La nostra última excursió va ser el 8 de desembre de 2026: vam anar a Grandvalira i vam gaudir de la neu. Pots veure els vídeos al final d'aquesta pàgina."),
      ("Necessito documentació?","Sí, DNI o passaport vigent (hi pot haver control fronterer)."),
      ("El forfet d'esquí està inclòs?","No. A Grandvalira gaudim de la neu. Si vols esquiar, el forfet i el material van pel teu compte."),
      ("Puc fer compres a Andorra?","Sí, hi ha temps lliure a Andorra la Vella. Tingues en compte els límits de compra a la duana, sobretot de tabac i alcohol."),
      ("A quina hora tornem?","Sortim d'Andorra a les 17:00 i arribem a Barcelona (Arc de Triomf, al costat de l'Estació del Nord) cap a les 21:30. Si hi ha trànsit o algun imprevist, podem arribar una mica més tard."),
      ("On és el punt de trobada?","A Arc de Triomf, al costat de l'Estació del Nord (fora de l'estació). Arriba 15 minuts abans. La ubicació exacta te l'enviem al tiquet que rebràs després del pagament.")],
)
C['it']=dict(
 title="Andorra: neve a Grandvalira + Andorra la Vella e il suo mercatino di Natale",
 summary="Neve a Grandvalira e Natale ad Andorra la Vella, in un solo giorno da Barcellona.",
 seo_description="Gita di un giorno in pullman da Barcellona: neve a Grandvalira, shopping e mercatino di Natale ad Andorra la Vella. Domenica 27 dicembre, dalle 08:00 alle 21:30, da 36 € a persona.",
 highlights=["Neve a Grandvalira","Mercatino di Natale e luci ad Andorra la Vella","Shopping e tempo libero in centro","Pullman privato andata e ritorno da Barcellona"],
 inclusions=["Pullman privato andata e ritorno","Guida Tripcelona tutto il giorno","Passeggiata guidata facoltativa di 20–30 minuti","Mappa della città","Assistenza durante il viaggio"],
 exclusions=["Cibo e bevande","Acquisti e spese personali","Skipass e attrezzatura da sci a Grandvalira","Ingressi come Caldea o altre attività"],
 packing_list=["Carta d'identità o passaporto validi","Abiti caldi","Guanti e cappello","Occhiali da sole","Scarpe comode e impermeabili"],
 meeting_point="Arc de Triomf, accanto all'Estació del Nord (fuori dalla stazione) · C/ d'Alí Bei 80, 08013 Barcellona · Metro L1 Arc de Triomf · Arriva 15 minuti prima (la posizione esatta te la inviamo nel biglietto che riceverai dopo il pagamento)",
 intro=["Una giornata d'inverno in Andorra con due tappe: prima la neve di Grandvalira e poi Andorra la Vella, con il suo mercatino di Natale, le luci e i negozi. Il tutto a circa 3 ore da Barcellona in pullman.",
        "A Grandvalira saliamo in montagna per goderci la neve. Ad Andorra la Vella hai tempo libero per fare shopping, passeggiare in centro e lungo il fiume Valira, e chi vuole può unirsi a una passeggiata guidata facoltativa di 20–30 minuti."],
 glance="In breve", head=("Voce","Dettaglio"),
 rows=[("Destinazione","Grandvalira + Andorra la Vella"),("Viaggio","Circa 3 ore"),("Partenza da Barcellona","08:00"),("Rientro da Andorra","17:00"),("Arrivo a Barcellona","21:30 (secondo il traffico)")],
 inc_l="Incluso", exc_l="A tuo carico", doc_l="Documenti", doc="Carta d'identità o passaporto validi (può esserci il controllo di frontiera)",
 route_h="Il percorso", notes_h="Note pratiche",
 notes=["Andorra è fuori dall'UE: può esserci il controllo di frontiera.","In dogana ci sono limiti sugli acquisti (soprattutto tabacco e alcol).","A dicembre fa freddo, soprattutto a Grandvalira."],
 itin=[("08:00","Partenza da Arc de Triomf (accanto all'Estació del Nord)",None),
       (None,"Sosta","Ci fermiamo per sgranchire le gambe, andare in bagno o prendere un caffè. Massimo 30 minuti."),
       (None,"Grandvalira (2 h)","Saliamo in montagna per goderci la neve. Foto, passeggiata e quel paesaggio bianco che si vede solo in inverno."),
       (None,"Andorra la Vella","Shopping a prezzi più bassi, passeggiata in centro, mercatino di Natale e luci natalizie. Non perderti il fiume Valira e il Pont d'Engordany, un angolo bellissimo per passeggiare e fare foto. Passeggiata guidata facoltativa di 20–30 minuti."),
       ("17:00","Rientro da Andorra",None),
       ("21:30","Arrivo a Barcellona (Arc de Triomf)","In caso di traffico o imprevisti, potremmo arrivare un po' più tardi.")],
 faq=[("C'è un prezzo per bambini?","No. Il prezzo è uguale per tutti perché ogni bambino occupa il proprio posto sul pullman."),
      ("C'è la neve?","Sì, c'è la neve. La nostra ultima gita è stata l'8 dicembre 2026: siamo andati a Grandvalira e ci siamo goduti la neve. Puoi vedere i video in fondo a questa pagina."),
      ("Servono documenti?","Sì, carta d'identità o passaporto validi (può esserci il controllo di frontiera)."),
      ("Lo skipass è incluso?","No. A Grandvalira ci godiamo la neve. Se vuoi sciare, skipass e attrezzatura sono a tuo carico."),
      ("Posso fare acquisti in Andorra?","Sì, c'è tempo libero ad Andorra la Vella. Tieni presente i limiti di acquisto in dogana, soprattutto per tabacco e alcol."),
      ("A che ora torniamo?","Partiamo da Andorra alle 17:00 e arriviamo a Barcellona (Arc de Triomf, accanto all'Estació del Nord) verso le 21:30. In caso di traffico o imprevisti, potremmo arrivare un po' più tardi."),
      ("Dov'è il punto d'incontro?","Ad Arc de Triomf, accanto all'Estació del Nord (fuori dalla stazione). Arriva 15 minuti prima. La posizione esatta te la inviamo nel biglietto che riceverai dopo il pagamento.")],
)
def desc(c):
    rows=c['rows']+[(c['inc_l'],", ".join(c['inclusions'][:1]+[x[0].lower()+x[1:] if not x.startswith("Tripcelona") else x for x in c['inclusions'][1:]])), (c['exc_l'],", ".join(c['exclusions'][:1]+[x[0].lower()+x[1:] for x in c['exclusions'][1:]])), (c['doc_l'],c['doc'])]
    return {"type":"doc","content":[P(c['intro'][0]),P(c['intro'][1]),H(c['glance']),table(c['head'],rows),H(c['route_h']),ROUTE,H(c['notes_h']),bl(c['notes'])]}

ITIN_IDS=['c73547fd-4ff4-4bc7-b529-daa3e6fe0f2c',str(uuid.UUID('a1d0a000-0000-4000-8000-000000001211')),'bce7394c-b2f0-415c-bbf9-b6dc5f503896','1cb65fb6-cf71-4809-809c-0ea6c30204c8','a0d1e31f-c0fd-47ec-a544-8a123d963494','fa759b5f-307b-4be6-b6c9-07f24ecb20fd']
FAQ_IDS=[str(uuid.UUID('a1d0f000-0000-4000-8000-000000000001')),str(uuid.UUID('a1d0f000-0000-4000-8000-000000000002')),'32a1118f-9782-4bab-9d5f-1619326cd07a',str(uuid.UUID('a1d0f000-0000-4000-8000-000000000004')),'1c67ba54-02cc-47b7-b3a9-2e045c6eb3ce','647a9454-22cc-4a3c-90db-20038b5dfac7',str(uuid.UUID('a1d0f000-0000-4000-8000-000000000007'))]
out=["-- 2026-12-11 Andorra page per owner's guide (price, date and payment untouched)","begin;"]
es=C['es']
out.append(f"""update tours set title={q(es['title'])}, subtitle={q('Excursión de un día: nieve en Grandvalira y Navidad en Andorra la Vella')}, summary={q(es['summary'])}, seo_description={q(es['seo_description'])},
 highlights={J(es['highlights'])}, inclusions={J(es['inclusions'])}, exclusions={J(es['exclusions'])}, packing_list={J(es['packing_list'])},
 meeting_point={q(es['meeting_point'])}, description={J(desc(es))}, duration_minutes=810, updated_at=now() where id='{TOUR}';""")
out.append(f"update tour_departures set capacity=55, ends_at=starts_at + interval '13 hours 30 minutes', updated_at=now() where id='{DEP}';")
for i,(tl,ti,bo) in enumerate(es['itin']):
    out.append(f"insert into tour_itinerary (id,tour_id,sort_order,time_label,title,body) values ('{ITIN_IDS[i]}','{TOUR}',{i+1},{q(tl) if tl else 'null'},{q(ti)},{q(bo) if bo else 'null'}) on conflict (id) do update set sort_order=excluded.sort_order,time_label=excluded.time_label,title=excluded.title,body=excluded.body,updated_at=now();")
for i,(qq,aa) in enumerate(es['faq']):
    out.append(f"insert into tour_faqs (id,tour_id,sort_order,question,answer) values ('{FAQ_IDS[i]}','{TOUR}',{i+1},{q(qq)},{q(aa)}) on conflict (id) do update set sort_order=excluded.sort_order,question=excluded.question,answer=excluded.answer,updated_at=now();")
def tr(entity,eid,loc,field,val):
    return f"insert into content_translations (entity,entity_id,locale,field,value) values ('{entity}','{eid}','{loc}','{field}',{J(val)}) on conflict (entity,entity_id,locale,field) do update set value=excluded.value, updated_at=now();"
for loc in ['en','fr','ca','it']:
    c=C[loc]
    for f in ['title','summary','seo_description','highlights','inclusions','exclusions','packing_list','meeting_point']:
        out.append(tr('tour',TOUR,loc,f,c[f]))
    out.append(tr('tour',TOUR,loc,'description',desc(c)))
    for i,(tl,ti,bo) in enumerate(c['itin']):
        out.append(tr('tour_itinerary',ITIN_IDS[i],loc,'title',ti))
        if bo: out.append(tr('tour_itinerary',ITIN_IDS[i],loc,'body',bo))
    for i,(qq,aa) in enumerate(c['faq']):
        out.append(tr('tour_faq',FAQ_IDS[i],loc,'question',qq)); out.append(tr('tour_faq',FAQ_IDS[i],loc,'answer',aa))
out.append("commit;")
open('/tmp/andorra/andorra.sql','w').write("\n".join(out)+"\n")
print(len("\n".join(out)))
