# Transcription rules — Teta Hend's recipe notebooks

Source images: 1700px-wide JPG scans of handwritten pages (French cursive, blue ballpoint, 1960s-80s),
rendered from the PDFs (one JPG per page, named h{notebook}_p{page}.jpg)
These are a grandmother's personal recipes. Fidelity is everything: the family will cook from this.

## How to read
- Open each page with the Read tool. Where writing is small or unclear, crop and enlarge a region with Python:
  `cd` into the scratchpad folder first, then e.g.
  python -c "import fitz;p=fitz.Pixmap(r'<path>');import sys" ... or simpler with fitz:
    import fitz; src=fitz.open(r'<jpg>'); page=src[0]; r=page.rect
    clip=fitz.Rect(0, r.height*0.40, r.width, r.height*0.70)
    page.get_pixmap(clip=clip, matrix=fitz.Matrix(2,2)).save(r'<scratchpad>/zoom_<name>.png')
  then Read the zoom PNG. (Use plain `python`, not `python -I`, so the fitz module is found.)
- Zoom on every page at least once for the ingredient quantities. Quantities are the most important thing.

## What to write — EXACTLY as she wrote it
- Keep her words, spelling, abbreviations and punctuation: "B.P.", "cuil.", "c. à s.", "gr", "verre", "tasse", "once", "zeste".
  Do NOT modernise, correct, translate, reorder or complete anything. Do NOT add steps she did not write.
- Exception 1 — ditto marks (″ 〃 " under a word): write the repeated word inside curly braces, e.g. line
  "2½ 〃 sucre" under "1 verre de galette" becomes "2½ {verres} sucre". Braces = editorial expansion.
- Exception 2 — accents: keep exactly what is written; do not add missing accents.
- Fractions: use ½ ¼ ¾ ⅓ ⅔ ⅛.
- Unreadable word: write your best guess followed by [?], e.g. "farine [?]". Fully unreadable: "[illisible]".
- Crossed-out text: omit it unless it was replaced by nothing; then mention in notes.
- Margin names (who gave the recipe, e.g. "Hilda", "Mme Hanny", "Daad") go in "credit". Copy the name as written; if unsure add [?].
- Other margin notes (e.g. "x", oven temperatures, "pour 8 pers.") go in "notes" verbatim (ignore lone "x" marks).
- Arabic text: transcribe in Arabic script exactly, set "language": "ar", and add a faithful French translation in "translation_fr" (clearly a translation).
- A page may hold several recipes: one object each. A recipe continuing onto the next page: one object, both pages listed.
  If the first page of your range starts mid-recipe, transcribe that text as an object with "continues_from_previous": true and title null.
  If the last page of your range ends mid-recipe, set "continues_on_next": true.

## Output
Write ONE JSON file (UTF-8) with an array of recipe objects to the path you are given. Schema:
{
  "title": "Gâteau aux amandes",                 // as written
  "pages": ["h1_p02"],
  "region": {"page": "h1_p02", "top": 0.03, "bottom": 0.52},   // fraction of page HEIGHT where this recipe sits (title line to last line), on its first page; estimate to ±0.03 by looking
  "title_band": {"top": 0.03, "bottom": 0.09},   // fraction of page height covering just the handwritten title line, on the first page
  "credit": null,                                 // or "Hilda"
  "groups": [                                     // ingredient lists; name null unless she wrote a sub-heading like "Crème" or "Pâte"
    {"name": null, "items": ["1 verre de galette", "2½ {verres} sucre"]}
  ],
  "method": ["paragraph as written", "..."],      // her instructions, split only where she started a new line/paragraph; [] if none
  "notes": [],
  "language": "fr",
  "translation_fr": null,
  "category": "gateaux",   // one of: gateaux, biscuits-petits-fours, cremes-desserts, tartes, pates-de-base, libanais, sales, boissons
  "dish_name_common": "Gâteau aux amandes",       // standard modern name of the dish for searching a photo (e.g. "Kugelhopf", "Savoyard / Charlotte", "Barazek", "Sfouf"); your knowledge, not hers
  "confidence": "high|medium|low",                // your overall reading confidence
  "transcriber_comments": ""                      // anything the family should double-check
}

## Readable steps (data/steps.json) — a second, separate pass
The verbatim "method" above never changes. For the site's "En étapes" view, add an entry in data/steps.json,
keyed by recipe id: {"steps": [{"text": "...", "sub": ["...", ...]}], "corrections": [["her text", "fixed"], ...]}
("n": "I" on a step when she numbered it herself).
- Same words, same order, nothing added or removed (her repetitions included).
- Only punctuation, capitals and grouping may change: one main step per phase, the smaller actions inside it in "sub".
- Obvious slips (spelling, accents, a doubled word, a missing article, agreement) may be fixed, but only if
  listed in "corrections" as [her exact text, corrected text]. The site shows that list under the steps.
  Make the corrected text fully right: articles contract after à / de (« à le » → « au », « de les » → « des »),
  so list the whole phrase: ["à la gruyère", "au gruyère"], not ["la gruyère", "le gruyère"].
  Never "correct" a word you can't read or a quantity: those go in transcriber_comments for the family.
- Keep [?] and {braces} exactly where they are.
tools/build_data.py applies the listed corrections to her text, then checks word by word and stops if anything
else differs, or if a listed correction is not in her text.
