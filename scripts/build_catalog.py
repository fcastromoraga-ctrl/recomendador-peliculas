"""Arma el catálogo del recomendador desde TMDB.

Uso: TMDB_TOKEN=<token> python3 scripts/build_catalog.py
(En la nube de Claude el token lo agrega el proxy; ahí basta con un valor cualquiera.)
Escribe web/catalog.json y web/posters/*.json (pósters chicos incrustados).
"""
import json, os, re, sys, time
from concurrent.futures import ThreadPoolExecutor

import requests

ROOT = os.path.join(os.path.dirname(__file__), "..")
API = "https://api.themoviedb.org/3"
S = requests.Session()
S.headers["Authorization"] = "Bearer " + os.environ.get("TMDB_TOKEN", "proxy")


def get(path, **params):
    params.setdefault("language", "es-MX")
    for i in range(5):
        r = S.get(API + path, params=params, timeout=30)
        if r.status_code == 429:
            time.sleep(2 + i)
            continue
        r.raise_for_status()
        return r.json()
    raise RuntimeError(path)


def load_js_array(name):
    src = open(os.path.join(ROOT, "web", "data.js"), encoding="utf8").read()
    m = re.search(r"const %s=(\[.*?\]);" % name, src, re.S)
    txt = re.sub(r"//[^\n]*", "", m.group(1))
    return json.loads(txt)


FILMS = load_js_array("FILMS")
DIRECTORS = load_js_array("DIRECTORS")

ids = {}  # id -> fuente


def add(results, src, min_votes=300):
    for m in results:
        if m.get("adult") or not m.get("poster_path") or not m.get("release_date"):
            continue
        if m.get("vote_count", 0) < min_votes:
            continue
        ids.setdefault(m["id"], src)


# 1. Películas del test (para tener sus pósters y su id)
bank_ids = []
for f in FILMS:
    year = f[2]
    res = get("/search/movie", query=f[1], year=year)["results"] or get("/search/movie", query=f[0])["results"]
    res = sorted(res, key=lambda m: -m.get("vote_count", 0))
    if not res:
        print("sin resultado:", f[0], file=sys.stderr)
        bank_ids.append(None)
        continue
    bank_ids.append(res[0]["id"])
    ids.setdefault(res[0]["id"], "test")

# 2. Listas generales
for p in range(1, 31):
    add(get("/movie/top_rated", page=p)["results"], "top")
for p in range(1, 11):
    add(get("/movie/popular", page=p)["results"], "popular", 500)
for g in get("/genre/movie/list")["genres"]:
    for p in range(1, 5):
        add(get("/discover/movie", with_genres=g["id"], sort_by="vote_count.desc", page=p)["results"], "genero")
for c in ["CL", "AR", "MX", "BR", "ES", "CO", "UY"]:
    for p in range(1, 4):
        add(get("/discover/movie", with_origin_country=c, sort_by="vote_count.desc", page=p)["results"], "latam", 100)

# 3. Filmografía de los directores del test
for name, _ in DIRECTORS:
    for part in re.split(r" y |, ", name.replace("hermanos ", "")):
        q = part if " " in part else part + " " + name.split()[-1]
        res = get("/search/person", query=q)["results"]
        if not res:
            continue
        cred = get("/person/%d/movie_credits" % res[0]["id"])
        add([m for m in cred.get("crew", []) if m.get("job") == "Director"], "director", 150)

print("ids:", len(ids), file=sys.stderr)


def detail(mid):
    try:
        return get("/movie/%d" % mid, append_to_response="credits,keywords,watch/providers")
    except Exception as e:
        print("error", mid, e, file=sys.stderr)
        return None


with ThreadPoolExecutor(8) as ex:
    details = [d for d in ex.map(detail, list(ids)) if d]

print("detalles:", len(details), file=sys.stderr)

sys.path.insert(0, os.path.dirname(__file__))
import catalogo  # noqa: E402

cat = catalogo.build(bank_ids, details, FILMS, DIRECTORS)
catalogo.posters(cat, os.path.join(ROOT, "web", "posters"))
json.dump({"bank_ids": bank_ids, "movies": cat}, open(os.path.join(ROOT, "web", "catalog.json"), "w", encoding="utf8"),
          ensure_ascii=False, separators=(",", ":"))
print("catálogo:", len(cat), file=sys.stderr)
