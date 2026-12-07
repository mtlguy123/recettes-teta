"""Cherche des photos libres de droits sur Wikimedia Commons pour une liste de plats.
Usage: python photo_candidates.py queries.json out_dir
queries.json: {"cle": "requete de recherche", ...}
Écrit out_dir/candidates.json et des vignettes out_dir/<cle>_<n>.jpg pour vérification visuelle."""
import json, sys, os, re, urllib.request, urllib.parse
UA = {"User-Agent": "family-recipe-site/1.0 (personal, non-commercial)"}
OK = ("CC0", "Public domain", "CC BY", "CC BY-SA", "PDM")
def get(url):
    # curl utilise le magasin de certificats de Windows (celui de Python peut être périmé)
    import subprocess, time
    for wait in (0, 5, 15, 40):
        time.sleep(wait)
        r = subprocess.run(["curl", "-sfL", "--max-time", "30", "-A", UA["User-Agent"], url], capture_output=True)
        if r.returncode == 0:
            time.sleep(1)  # rester poli avec l'API
            return r.stdout
    raise RuntimeError("échec: " + url)
def strip(h): return re.sub(r"<[^>]+>", "", h or "").strip()
qs, out = json.load(open(sys.argv[1], encoding="utf-8")), sys.argv[2]
os.makedirs(out, exist_ok=True)
prev = os.path.join(out, "candidates.json")
res = json.load(open(prev, encoding="utf-8")) if os.path.exists(prev) else {}
for key, q in qs.items():
    if res.get(key):
        continue
    api = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 6,
        "gsrsearch": q + " filetype:bitmap", "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 900})
    pages = json.loads(get(api)).get("query", {}).get("pages", {})
    cands = []
    for p in sorted(pages.values(), key=lambda p: p.get("index", 99)):
        ii = p["imageinfo"][0]; m = ii.get("extmetadata", {})
        lic = strip(m.get("LicenseShortName", {}).get("value"))
        if not lic.startswith(OK): continue
        n = len(cands)
        try:
            open(os.path.join(out, f"{key}_{n}.jpg"), "wb").write(get(ii["thumburl"]))
        except Exception as e:
            continue
        cands.append({"n": n, "title": p["title"], "thumb": ii["thumburl"], "page": ii["descriptionurl"],
                      "license": lic, "license_url": m.get("LicenseUrl", {}).get("value", ""),
                      "author": strip(m.get("Artist", {}).get("value"))[:120]})
        if len(cands) == 4: break
    res[key] = cands
    print(key, len(cands))
    json.dump(res, open(prev, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(res, open(os.path.join(out, "candidates.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
