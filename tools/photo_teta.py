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

# nom: (recadrage x0, y0, x1, y1 en fraction, [traits à effacer : (x0, y0, x1, y1, épaisseur) en pixels])
PHOTOS = {
    "mer": ((0.035, 0.03, 0.965, 0.975), []),
    "soiree": ((0.025, 0.03, 0.83, 0.97), [(1326, 520, 1370, 461, 22), (1337, 531, 1376, 463, 24), (1322, 532, 1336, 512, 16),
                                         (1300, 566, 1284, 586, 14), (1306, 560, 1288, 585, 16), (1294, 565, 1278, 585, 10)]),
}


def retouche(name, crop, erase):
    img = cv2.imread(os.path.join(SRC, f"{name}.jpg"), cv2.IMREAD_GRAYSCALE)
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
    for n, (c, e) in PHOTOS.items():
        retouche(n, c, e)
