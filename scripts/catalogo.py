"""Clasifica las películas de TMDB en arquetipos y arma los archivos de la web."""
import base64, json, os, re
from concurrent.futures import ThreadPoolExecutor

import requests

ROOT = os.path.join(os.path.dirname(__file__), "..")
CHUNK = 250

DENSA = {"REL": 65, "BRU": 70, "ARQ": 60, "CRO": 80, "GOL": 35, "SON": 55, "DIS": 10,
         "SUE": 75, "CEL": 45, "COR": 65, "FOG": 15, "CAZ": 65}
KW = {
    "GOL": ["heist", "robbery", "con artist", "con man", "bank robbery", "swindle", "scam", "theft", "thief", "caper"],
    "SUE": ["surrealism", "surreal", "dream", "nightmare", "avant-garde", "dreamlike", "experimental"],
    "CRO": ["mafia", "mobster", "gangster", "organized crime", "drug cartel", "drug dealer", "corruption"],
    "REL": ["serial killer", "detective", "investigation", "whodunit", "psychological thriller", "neo-noir", "film noir", "plot twist"],
    "ARQ": ["space", "dystopia", "alien", "artificial intelligence", "time travel", "cyberpunk", "space opera", "outer space"],
    "COR": ["love", "romance", "falling in love", "relationship", "lgbt"],
    "SON": ["satire", "black comedy", "dark comedy", "absurd", "parody", "social satire"],
    "DIS": ["slapstick", "slapstick comedy", "spoof", "buddy comedy", "stupidity"],
    "CAZ": ["supernatural horror", "possession", "haunted house", "monster", "slasher", "zombie", "folk horror", "ghost"],
    "FOG": ["family", "coming of age", "friendship", "adventure", "quest", "dinosaur", "magic"],
    "BRU": ["slice of life", "family drama", "daily life", "minimalism", "loneliness"],
}
GEN = {
    "Suspense": {"REL": 3}, "Misterio": {"REL": 2, "SUE": 1}, "Ciencia ficción": {"ARQ": 4},
    "Crimen": {"CRO": 2, "GOL": 1}, "Terror": {"CAZ": 5}, "Romance": {"COR": 3},
    "Aventura": {"FOG": 2, "ARQ": 1}, "Familia": {"FOG": 3}, "Animación": {"FOG": 5},
    "Fantasía": {"FOG": 2, "SUE": 1}, "Comedia": {"DIS": 2, "SON": 2}, "Acción": {"GOL": 1, "ARQ": 1, "FOG": 1},
    "Bélica": {"CEL": 1, "CRO": 1}, "Western": {"CEL": 2}, "Música": {"COR": 1},
    "Drama": {"COR": 1, "CRO": 1}, "Historia": {"CEL": 1}, "Documental": {"BRU": 3},
}


def director_map(directors):
    out = {}
    for name, arch in directors:
        name = name.replace("hermanos ", "")
        parts = re.split(r" y |, ", name)
        last = name.split()[-1]
        for p in parts:
            out[p if " " in p else p + " " + last] = arch
    return out


def classify(d, dmap):
    sc = {k: 0.0 for k in DENSA}
    genres = [g["name"] for g in d["genres"]]
    for g in genres:
        for k, v in GEN.get(g, {}).items():
            sc[k] += v
    kws = {k["name"].lower() for k in d.get("keywords", {}).get("keywords", [])}
    for k, words in KW.items():
        sc[k] += 2 * len(kws.intersection(words))
    dirs = [c["name"] for c in d["credits"]["crew"] if c["job"] == "Director"]
    for n in dirs:
        if n in dmap:
            sc[dmap[n]] += 4
    year = int(d["release_date"][:4])
    if year < 1965:
        sc["CEL"] += 5
    world = d["original_language"] != "en"
    if world and "Drama" in genres and not {"Crimen", "Suspense", "Terror"} & set(genres):
        sc["BRU"] += 3
    if "Comedia" in genres:
        if d["vote_average"] >= 7.3 or {"Drama", "Crimen"} & set(genres):
            sc["SON"] += 2
        else:
            sc["DIS"] += 2
    return max(sc, key=lambda k: sc[k]), dirs


def densa(arch, genres):
    v = DENSA[arch]
    if {"Drama", "Bélica", "Historia"} & set(genres):
        v += 12
    if {"Comedia", "Familia", "Animación"} & set(genres):
        v -= 15
    return max(0, min(100, v))


def build(bank_ids, details, films, directors):
    dmap = director_map(directors)
    bank_arch = {bid: films[i][4] for i, bid in enumerate(bank_ids) if bid}
    cat = []
    for d in details:
        if not d.get("poster_path") or not d.get("release_date"):
            continue
        arch, dirs = classify(d, dmap)
        arch = bank_arch.get(d["id"], arch)
        genres = [g["name"] for g in d["genres"]]
        prov = d.get("watch/providers", {}).get("results", {}).get("CL", {})
        cat.append({
            "id": d["id"], "t": d["title"], "o": d["original_title"], "y": int(d["release_date"][:4]),
            "d": ", ".join(dirs[:2]), "c": ", ".join(c["name"] for c in d["credits"]["cast"][:3]),
            "g": genres, "r": d.get("runtime") or 0, "w": int(d["original_language"] != "en"),
            "a": arch, "dn": densa(arch, genres), "v": round(d["vote_average"], 1), "n": d["vote_count"],
            "p": [p["provider_name"] for p in prov.get("flatrate", [])][:4],
            "s": (d.get("overview") or "")[:320], "pp": d["poster_path"],
        })
    cat.sort(key=lambda m: -m["n"])
    return cat


def posters(cat, outdir):
    os.makedirs(outdir, exist_ok=True)
    S = requests.Session()

    def fetch(m):
        r = S.get("https://image.tmdb.org/t/p/w154" + m["pp"], timeout=30)
        return "data:image/jpeg;base64," + base64.b64encode(r.content).decode() if r.ok else ""

    with ThreadPoolExecutor(8) as ex:
        imgs = list(ex.map(fetch, cat))
    for start in range(0, len(cat), CHUNK):
        part = {}
        for m, img in zip(cat[start:start + CHUNK], imgs[start:start + CHUNK]):
            m["pc"] = start // CHUNK
            if img:
                part[m["id"]] = img
        json.dump(part, open(os.path.join(outdir, "%d.json" % (start // CHUNK)), "w"), separators=(",", ":"))
    for m in cat:
        del m["pp"]
