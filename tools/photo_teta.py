"""Retouche douce des photos de Teta : on nettoie, on ne « rajeunit » pas.

    python tools/photo_teta.py

Lit photos-teta/*.jpg (originaux, non versionnés), écrit public/teta/<nom>.jpg.
- recadre la bordure blanche du tirage
- débruite légèrement le grain, rééquilibre le contraste (CLAHE doux), accentue un peu
- teinte chaude, comme un tirage ancien sur le papier du site
- efface ce qu'on demande (ex. la cigarette) par remplissage à partir des alentours
"""
import os

import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, "photos-teta"), os.path.join(ROOT, "public", "teta")

def doigt_fourchette(img):
    """Photo à la fourchette : la cigarette est posée sur le bout de l'index.
    On recrée le bout du doigt en recopiant un morceau de l'index pris plus bas sur son axe,
    puis on remplit le reste (le pull) à partir des alentours."""
    cig = np.zeros_like(img)
    pts = np.array([(618, 1188), (640, 1176), (668, 1172), (700, 1182), (722, 1200), (718, 1214),
                    (700, 1226), (676, 1232), (650, 1222), (628, 1212), (616, 1200)], np.int32)
    cv2.fillPoly(cig, [pts], 255)
    cig = cv2.dilate(cig, np.ones((5, 5), np.uint8))
    cx, cy, ax, by, ang = 668, 1200, 34, 17, -28
    doigt = np.zeros_like(img)
    cv2.ellipse(doigt, (cx, cy), (ax, by), ang, 0, 360, 255, -1)
    t = np.deg2rad(ang)
    cv2.line(doigt, (int(cx - np.cos(t) * ax * 1.2), int(cy - np.sin(t) * ax * 1.2)), (cx, cy), 255, by * 2)
    doigt = cv2.bitwise_and(doigt, cv2.dilate(cig, np.ones((9, 9), np.uint8)))
    decale = cv2.warpAffine(img, np.float32([[1, 0, 62], [0, 1, -33]]), img.shape[::-1], borderMode=cv2.BORDER_REFLECT)
    fondu = cv2.GaussianBlur(doigt, (0, 0), 2) / 255.0
    img = (img * (1 - fondu) + decale * fondu).astype(np.uint8)
    reste = cv2.bitwise_and(cig, cv2.bitwise_not(cv2.erode(doigt, np.ones((3, 3), np.uint8))))
    img = cv2.inpaint(img, reste, 7, cv2.INPAINT_TELEA)
    bruit = np.random.default_rng(1).normal(0, 3, img.shape)
    return np.clip(img + bruit * cv2.GaussianBlur(cig, (0, 0), 3) / 255.0, 0, 255).astype(np.uint8)


# nom: (recadrage x0, y0, x1, y1 en fraction, [traits à effacer : (x0, y0, x1, y1, épaisseur) en pixels])
# options : "avant" = retouche faite sur l'original avant tout ; "doux" = photo déjà nettoyée, on ne fait que la teinte
PHOTOS = {
    "mer": ((0.035, 0.03, 0.965, 0.975), []),
    "soiree": ((0.025, 0.03, 0.83, 0.97), [(1326, 520, 1370, 461, 22), (1337, 531, 1376, 463, 24), (1322, 532, 1336, 512, 16),
                                         (1300, 566, 1284, 586, 14), (1306, 560, 1288, 585, 16), (1294, 565, 1278, 585, 10)]),
    # recadrée au format du tirage (4:5), la main à la fourchette gardée à droite
    "fourchette": ((0.1145, 0.0, 1.0, 1.0), [], {"avant": doigt_fourchette, "doux": True}),
}


def retouche(name, crop, erase, opts=None):
    opts = opts or {}
    img = cv2.imread(os.path.join(SRC, f"{name}.jpg"), cv2.IMREAD_GRAYSCALE)
    if "avant" in opts:
        img = opts["avant"](img)
    if erase:
        mask = np.zeros_like(img)
        for x0, y0, x1, y1, w in erase:
            cv2.line(mask, (x0, y0), (x1, y1), 255, w)
        img = cv2.inpaint(img, mask, 11, cv2.INPAINT_TELEA)
        # le remplissage est lisse : on y remet du grain pour qu'il ne se voie pas
        noise = np.random.default_rng(1).normal(0, 4, img.shape)
        soft = cv2.GaussianBlur(mask, (0, 0), 3) / 255.0
        img = np.clip(img + noise * soft, 0, 255).astype(np.uint8)
    h, w = img.shape
    x0, y0, x1, y1 = crop
    img = img[int(y0 * h): int(y1 * h), int(x0 * w): int(x1 * w)]
    if not opts.get("doux"):
        img = cv2.fastNlMeansDenoising(img, None, h=7, templateWindowSize=7, searchWindowSize=21)
        img = cv2.createCLAHE(clipLimit=1.6, tileGridSize=(8, 8)).apply(img)
        blur = cv2.GaussianBlur(img, (0, 0), 2)
        img = cv2.addWeighted(img, 1.35, blur, -0.35, 0)
    # tirage chaud : noirs encre brune, blancs papier
    g = img.astype(float) / 255
    dark, light = np.array([26, 30, 40]), np.array([210, 228, 240])  # BGR : brun chaud, papier crème
    out = (dark + (light - dark) * g[..., None]).astype(np.uint8)
    if out.shape[1] > 1400:
        s = 1400 / out.shape[1]
        out = cv2.resize(out, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    os.makedirs(OUT, exist_ok=True)
    cv2.imwrite(os.path.join(OUT, f"{name}.jpg"), out, [cv2.IMWRITE_JPEG_QUALITY, 84])
    print(name, out.shape[1], "x", out.shape[0])


if __name__ == "__main__":
    import sys
    for n, (c, e, *o) in PHOTOS.items():
        if len(sys.argv) > 1 and n not in sys.argv[1:]:
            continue
        retouche(n, c, e, *o)
