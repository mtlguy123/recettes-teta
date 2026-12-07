"""Rend chaque page des PDF en JPG pour le web (public/pages/h{n}_p{pp}.jpg)."""
import fitz, sys, os
pdf_dir, out = sys.argv[1], sys.argv[2]
for i in (1, 2, 3, 4):
    d = fitz.open(os.path.join(pdf_dir, f"Recettes Hend-{i}.pdf"))
    for n, p in enumerate(d):
        z = 1400 / p.rect.width
        p.get_pixmap(matrix=fitz.Matrix(z, z)).save(os.path.join(out, f"h{i}_p{n+1:02d}.jpg"), jpg_quality=70)
