"""Construit src/data/recipes.json à partir des transcriptions.

    python tools/build_data.py [dossier_des_PDF]

- Lit data/transcripts/*.json (une liste de recettes par fichier, schéma dans data/TRANSCRIPTION_RULES.md)
- Fusionne les recettes coupées entre deux fichiers (continues_from_previous)
- Donne à chaque recette un identifiant lisible (gateau-a-l-orange, gateau-a-l-orange-2, ...)
- Découpe le titre manuscrit de Teta en PNG transparent (public/titres/<id>.png)
- Ajoute la photo d'illustration éventuelle (data/photos.json, clé = id de recette)
Le texte des recettes n'est jamais modifié ici.
"""
import glob, json, os, re, sys, unicodedata

import fitz
import numpy as np
from PIL import Image

for _s in (sys.stdout, sys.stderr):  # accents lisibles aussi dans la console Windows
    _s.reconfigure(encoding="utf-8")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDF_DIR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "pdfs")  # dossier des PDF (non versionnés)
INK = (35, 52, 122)  # couleur de son stylo bleu


def slug(s):
    s = unicodedata.normalize("NFD", s or "recette").encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "recette"


def page_key(p):  # "h1_p05" -> (1, 5)
    m = re.match(r"h(\d+)_p(\d+)", p)
    return int(m.group(1)), int(m.group(2))


_docs = {}


def pdf_page(p):
    n, pp = page_key(p)
    if n not in _docs:
        _docs[n] = fitz.open(os.path.join(PDF_DIR, f"Recettes Hend-{n}.pdf"))
    return _docs[n][pp - 1]


def words(text):
    """Les mots seuls, sans ponctuation ni majuscules : pour comparer à son texte."""
    return re.findall(r"[\w¼½¾⅓⅔⅛°]+", unicodedata.normalize("NFC", text).lower())


def check_steps(rid, method, steps, corrections=()):
    """Vérifie que la version en étapes garde exactement ses mots, dans le même ordre,
    hormis les petites corrections listées ([son texte, corrigé])."""
    flat = []
    for s in steps:
        flat += [s.get("n", ""), s["text"], *s.get("sub", [])]
    edited, original = " ".join(flat), " ".join(method)
    joined = " " + " ".join(words(original)) + " "
    for frm, to in corrections:
        f, t = " " + " ".join(words(frm)) + " ", " " + " ".join(words(to)) + " "
        if f not in joined:
            raise SystemExit(f"[{rid}] correction introuvable dans son texte : « {frm} »")
        joined = joined.replace(f, t)
    a, b = joined.split(), words(edited)
    if a != b:
        i = next((k for k, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
        raise SystemExit(f"[{rid}] les étapes changent ses mots près de : « {' '.join(a[max(0, i-3):i+3])} » "
                         f"≠ « {' '.join(b[max(0, i-3):i+3])} »")
    if original.count("[?]") != edited.count("[?]"):
        raise SystemExit(f"[{rid}] les marques [?] ne correspondent pas")


def main_run(profile, gap):
    """Plus grand bloc d'encre d'un profil, en tolérant des vides de `gap` pixels."""
    idx = np.where(profile > 3)[0]
    if len(idx) == 0:
        return None
    runs, start, prev = [], idx[0], idx[0]
    for i in idx[1:]:
        if i - prev > gap:
            runs.append((start, prev))
            start = i
        prev = i
    runs.append((start, prev))
    return max(runs, key=lambda r: profile[r[0]: r[1] + 1].sum())


def ink_png(page_id, top, bottom, out, pad=0.015, ink=None, x0=0.0, x1=1.0, cols=True, seuil=0.55):
    """Découpe une bande de la page et n'en garde que l'encre, en PNG transparent."""
    page = pdf_page(page_id)
    r = page.rect
    z = 1800 / r.width
    y0, y1 = max(0, (top - pad) * r.height), min(r.height, (bottom + pad) * r.height)
    pix = page.get_pixmap(matrix=fitz.Matrix(z, z), clip=fitz.Rect(0, y0, r.width, y1))
    a = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width, pix.n)[:, :, :3].astype(float)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    lum = 0.3 * R + 0.59 * G + 0.11 * B
    paper = np.percentile(lum, 70)
    alpha = np.clip((paper - 25 - lum) / 85, 0, 1)        # plus foncé que le papier
    if ink != "any":                                       # « any » : encre noire, crayon (la marge est exclue par x0)
        alpha *= np.clip((B - R + 12) / 30, 0, 1)          # bleu, pas la marge rouge
    else:
        alpha[alpha < seuil] = 0                           # sans filtre de couleur : seulement l'encre franche
        alpha[:, (alpha > 0).mean(0) > 0.6] = 0            # et pas les lignes verticales du quadrillage
    alpha[alpha < 0.2] = 0
    edge = int(alpha.shape[1] * 0.035)                     # bords du scan
    alpha[:, :max(edge, int(alpha.shape[1] * x0))] = 0
    alpha[:, min(alpha.shape[1] - edge, int(alpha.shape[1] * x1)):] = 0
    lines = (alpha > 0).mean(1) > 0.35                     # lignes du cahier, nettes
    alpha[lines] = 0
    faint = (alpha > 0).mean(1) > 0.10                     # lignes pâles : on ne garde que l'encre franche
    alpha[faint] = np.where(alpha[faint] < 0.5, 0, alpha[faint])
    # garder la ligne d'écriture principale (enlève les « x », gribouillis et la ligne voisine)
    rb = main_run(alpha.sum(1), gap=10)
    if rb is None:
        return None
    alpha[: rb[0]] = 0
    alpha[rb[1] + 1:] = 0
    if cols:
        cb = main_run(alpha.sum(0), gap=110)
        alpha[:, : cb[0]] = 0
        alpha[:, cb[1] + 1:] = 0
    cols, rows = np.where(alpha.sum(0) > 4)[0], np.where(alpha.sum(1) > 6)[0]
    if len(cols) == 0:
        return None
    pad = 14
    x0, x1 = max(0, cols[0] - pad), min(alpha.shape[1], cols[-1] + pad)
    yy0, yy1 = max(0, rows[0] - pad), min(alpha.shape[0], rows[-1] + pad)
    al = (alpha[yy0:yy1, x0:x1] * 255).astype(np.uint8)
    rgba = np.zeros((*al.shape, 4), np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2], rgba[..., 3] = *INK, al
    Image.fromarray(rgba, "RGBA").save(out, optimize=True)
    return round(al.shape[1] / al.shape[0], 3)


def main():
    files = sorted(glob.glob(os.path.join(ROOT, "data", "transcripts", "*.json")))
    raw = []
    for f in files:
        raw += json.load(open(f, encoding="utf-8"))
    raw.sort(key=lambda r: page_key(r["pages"][0]))

    merged = []
    for r in raw:
        if r.get("continues_from_previous") and not (merged and merged[-1].get("continues_on_next")):
            # fin de recette dont le début manque : on la garde seule, bien signalée
            r["title"] = r.get("title") or "Suite d'une recette (début manquant)"
            r["fragment"] = True
        elif r.get("continues_from_previous") and merged:
            prev = merged[-1]
            prev["pages"] += [p for p in r["pages"] if p not in prev["pages"]]
            prev["groups"] += [g for g in r.get("groups", []) if g.get("items")]
            prev["method"] += r.get("method", [])
            prev["notes"] += r.get("notes", [])
            continue
        elif not r.get("title") and merged:
            # liste sans titre écrite sous une recette : on la nomme d'après sa voisine, sans rien inventer
            r["title"] = f"Sans titre, sous « {merged[-1].get('title')} »"
            r["untitled"] = True
        merged.append(r)

    photos_path = os.path.join(ROOT, "data", "photos.json")
    photos = json.load(open(photos_path, encoding="utf-8")) if os.path.exists(photos_path) else {}
    steps_path = os.path.join(ROOT, "data", "steps.json")
    all_steps = json.load(open(steps_path, encoding="utf-8")) if os.path.exists(steps_path) else {}
    os.makedirs(os.path.join(ROOT, "public", "titres"), exist_ok=True)
    fix_path = os.path.join(ROOT, "data", "titres.json")
    title_fix = json.load(open(fix_path, encoding="utf-8")) if os.path.exists(fix_path) else {}

    seen, out = {}, []
    for r in merged:
        base = slug(r.get("title"))
        seen[base] = seen.get(base, 0) + 1
        rid = base if seen[base] == 1 else f"{base}-{seen[base]}"
        first = r["pages"][0]
        band = r.get("title_band") or {}
        ratio = None
        fx = title_fix.get(rid, {})
        band = {**band, **{k: fx[k] for k in ("top", "bottom") if k in fx}}
        if r.get("title") and band.get("bottom") and not r.get("untitled") and not fx.get("skip"):
            ratio = ink_png(first, band["top"], band["bottom"], os.path.join(ROOT, "public", "titres", f"{rid}.png"),
                            **{k: fx[k] for k in ("pad", "ink", "x0", "x1", "cols", "seuil") if k in fx})
        out.append({
            "id": rid,
            "title": r.get("title") or "Sans titre",
            "cahier": page_key(first)[0],
            "pages": r["pages"],
            "region": r.get("region"),
            "credit": r.get("credit"),
            "groups": [g for g in r.get("groups", []) if g.get("items")],
            "method": r.get("method", []),
            "notes": r.get("notes", []),
            "language": r.get("language", "fr"),
            "translation_fr": r.get("translation_fr"),
            "category": r.get("category", "gateaux"),
            "dish": r.get("dish_name_common"),
            "confidence": r.get("confidence", "medium"),
            "fragment": bool(r.get("fragment")),
            "untitled": bool(r.get("untitled")),
            "comments": r.get("transcriber_comments") or "",
            "titleImg": f"titres/{rid}.png" if ratio else None,
            "titleRatio": ratio,
            "photo": photos.get(rid),
            "steps": None,
            "corrections": [],
        })
        entry = all_steps.get(rid)
        if entry:
            entry = entry if isinstance(entry, dict) else {"steps": entry}
            out[-1]["steps"], out[-1]["corrections"] = entry["steps"], entry.get("corrections", [])
            check_steps(rid, out[-1]["method"], out[-1]["steps"], out[-1]["corrections"])
    missing = [r["id"] for r in out if r["method"] and not r["steps"]]
    if missing:
        print("Sans version en étapes (découpage automatique sur le site) :", ", ".join(missing))
    dest = os.path.join(ROOT, "src", "data", "recipes.json")
    json.dump(out, open(dest, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(out)} recettes -> {dest}")


if __name__ == "__main__":
    main()
