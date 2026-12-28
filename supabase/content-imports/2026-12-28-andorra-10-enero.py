"""2026-12-28 owner: the Andorra trip of Sunday 10 Jan 2027 has NO Christmas market, free time instead.
3 Jan keeps the original page untouched. This copies the Andorra tour (snapshot in data/andorra-2026-12-28/)
into a new tour without the market text and photo, and moves the 10 Jan departure (8ada8ad1) onto it.
Run: python3 -I supabase/content-imports/2026-12-28-andorra-10-enero.py > supabase/content-imports/2026-12-28-andorra-10-enero.sql
"""

import json
import pathlib
import uuid

D = pathlib.Path(__file__).resolve().parent / "data" / "andorra-2026-12-28"
NS = uuid.UUID("0b8c1e2a-5d3f-4a7b-9c6e-1f2a3b4c5d6e")
SLUG = "andorra-nieve-grandvalira-andorra-la-vella"
NEW = str(uuid.uuid5(NS, SLUG))
DEP = "8ada8ad1-d721-4bfb-9038-161ef062494b"
MARKET_IMG = "b7120665-ec07-4655-a309-9b2a65574895"


def nid(old: str) -> str:
    return str(uuid.uuid5(NS, old))


def q(v) -> str:
    if v is None:
        return "null"
    if isinstance(v, (dict, list)):
        return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"


def jb(v) -> str:
    return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"


# (old, new) per locale; applied to every string of that locale.
REPL = {
    "es": [
        ("Andorra: nieve en Grandvalira + Andorra la Vella y su mercado de Navidad", "Andorra: nieve en Grandvalira + tiempo libre en Andorra la Vella"),
        ("Excursión de un día: nieve en Grandvalira y Navidad en Andorra la Vella", "Excursión de un día: nieve en Grandvalira y tiempo libre en Andorra la Vella"),
        ("Nieve en Grandvalira y Navidad en Andorra la Vella", "Nieve en Grandvalira y tiempo libre en Andorra la Vella"),
        ("con su mercado de Navidad, sus luces y sus tiendas", "con tiempo libre para pasear y hacer compras"),
        ("Mercado de Navidad en Andorra la Vella", "Tiempo libre en Andorra la Vella"),
        ("Shopping a precios más bajos, paseo por el centro, mercado de Navidad y luces navideñas.", "Tiempo libre: shopping a precios más bajos y paseo por el centro."),
        ("Domingo 3 de enero", "Domingo 10 de enero"),
    ],
    "en": [
        ("Andorra: snow at Grandvalira + Andorra la Vella and its Christmas market", "Andorra: snow at Grandvalira + free time in Andorra la Vella"),
        ("Snow at Grandvalira and Christmas in Andorra la Vella", "Snow at Grandvalira and free time in Andorra la Vella"),
        ("with its Christmas market, lights and shops", "with free time for a stroll and shopping"),
        ("Christmas market in Andorra la Vella", "Free time in Andorra la Vella"),
        ("Shopping at lower prices, a stroll through the centre, the Christmas market and Christmas lights.", "Free time: shopping at lower prices and a stroll through the centre."),
        ("Sunday 3 January", "Sunday 10 January"),
    ],
    "fr": [
        ("Andorre : neige à Grandvalira + Andorre-la-Vieille et son marché de Noël", "Andorre : neige à Grandvalira + temps libre à Andorre-la-Vieille"),
        ("Neige à Grandvalira et Noël à Andorre-la-Vieille", "Neige à Grandvalira et temps libre à Andorre-la-Vieille"),
        ("avec son marché de Noël, ses illuminations et ses boutiques", "avec du temps libre pour se promener et faire du shopping"),
        ("Marché de Noël à Andorre-la-Vieille", "Temps libre à Andorre-la-Vieille"),
        ("Shopping à prix plus bas, balade dans le centre, marché de Noël et illuminations.", "Temps libre : shopping à prix plus bas et balade dans le centre."),
        ("Dimanche 3 janvier", "Dimanche 10 janvier"),
    ],
    "ca": [
        ("Andorra: neu a Grandvalira + Andorra la Vella i el seu mercat de Nadal", "Andorra: neu a Grandvalira + temps lliure a Andorra la Vella"),
        ("Neu a Grandvalira i Nadal a Andorra la Vella", "Neu a Grandvalira i temps lliure a Andorra la Vella"),
        ("amb el seu mercat de Nadal, els llums i les botigues", "amb temps lliure per passejar i fer compres"),
        ("Mercat de Nadal a Andorra la Vella", "Temps lliure a Andorra la Vella"),
        ("Compres a preus més baixos, passeig pel centre, mercat de Nadal i llums nadalencs.", "Temps lliure: compres a preus més baixos i passeig pel centre."),
        ("Diumenge 3 de gener", "Diumenge 10 de gener"),
    ],
    "it": [
        ("Andorra: neve a Grandvalira + Andorra la Vella e il suo mercatino di Natale", "Andorra: neve a Grandvalira + tempo libero ad Andorra la Vella"),
        ("Neve a Grandvalira e Natale ad Andorra la Vella", "Neve a Grandvalira e tempo libero ad Andorra la Vella"),
        ("con il suo mercatino di Natale, le luci e i negozi", "con tempo libero per passeggiare e fare shopping"),
        ("Mercatino di Natale ad Andorra la Vella", "Tempo libero ad Andorra la Vella"),
        ("Shopping a prezzi più bassi, passeggiata in centro, mercatino di Natale e luci natalizie.", "Tempo libero: shopping a prezzi più bassi e passeggiata in centro."),
        ("Domenica 3 gennaio", "Domenica 10 gennaio"),
    ],
}


def fix(v, loc):
    if isinstance(v, str):
        for a, b in REPL[loc]:
            v = v.replace(a, b)
        return v
    if isinstance(v, list):
        return [fix(x, loc) for x in v]
    if isinstance(v, dict):
        return {k: fix(x, loc) for k, x in v.items()}
    return v


def load(n):
    return json.loads((D / n).read_text())


def insert(table, row):
    cols = ", ".join(row)
    vals = ", ".join(q(v) for v in row.values())
    return f"insert into public.{table} ({cols}) values ({vals}) on conflict (id) do update set " + ", ".join(
        f"{c}=excluded.{c}" for c in row if c != "id") + ";"


def main():
    out = ["-- Andorra 10 Jan 2027 without Christmas market. Generated by 2026-12-28-andorra-10-enero.py", "begin;"]
    t = load("tour.json")[0]
    skip = {"created_at", "updated_at", "published_at"}
    row = {k: fix(v, "es") for k, v in t.items() if k not in skip}
    row.update(id=NEW, slug=SLUG, status="published", hero_image_id=None)
    out.append(insert("tours", row))
    for r in load("imgs.json"):
        if r["id"] == MARKET_IMG:
            continue
        r = {k: v for k, v in r.items() if k not in ("media", "created_at", "updated_at")}
        r.update(id=nid(r["id"]), tour_id=NEW)
        out.append(insert("tour_images", r))
    sub = {}
    for name in ("itin.json", "faqs.json"):
        table = "tour_itinerary" if name == "itin.json" else "tour_faqs"
        for r in load(name):
            r = {k: v for k, v in r.items() if k not in ("created_at", "updated_at")}
            sub[r["id"]] = nid(r["id"])
            r.update(id=sub[r["id"]], tour_id=NEW)
            out.append(insert(table, fix(r, "es")))
    for name in ("tr_tour.json", "tr_sub.json"):
        for r in load(name):
            eid = NEW if r["entity_id"] == t["id"] else sub.get(r["entity_id"])
            if eid is None:
                continue
            val = fix(r["value"], r["locale"])
            out.append(
                "insert into public.content_translations (entity, entity_id, locale, field, value, updated_at) values ("
                f"{q(r['entity'])}, {q(eid)}, {q(r['locale'])}, {q(r['field'])}, {jb(val)}, now()) "
                "on conflict (entity, entity_id, locale, field) do update set value=excluded.value, updated_at=now();"
            )
    out.append(f"update public.tour_departures set tour_id={q(NEW)} where id={q(DEP)};")
    out.append(f"update public.tours set published_at=coalesce(published_at, now()) where id={q(NEW)};")
    out.append("commit;")
    print("\n".join(out))


main()
