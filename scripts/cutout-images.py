"""Détourage des images sur fond blanc + export WebP optimisé."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
SRC, DST = sys.argv[1], sys.argv[2]
def cutout(path, maxside):
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(np.int16)
    white = (a.min(axis=2) > 232) & ((a.max(axis=2) - a.min(axis=2)) < 22)
    lab, n = ndimage.label(white)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    bg = ndimage.binary_dilation(bg, iterations=1) & (a.min(axis=2) > 200)   # absorbe le liseré clair
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    alpha = np.asarray(Image.fromarray(alpha).filter(__import__('PIL.ImageFilter', fromlist=['x']).GaussianBlur(0.8)))
    rgba = np.dstack([np.asarray(im), alpha]); out = Image.fromarray(rgba, 'RGBA')
    bb = out.getbbox(); out = out.crop(bb)
    out.thumbnail((maxside, maxside), Image.LANCZOS)
    return out
jobs = {  # fichier source -> (nom web, taille max)
 '02-ile-paisible.png': ('ile-nominale', 900), '03-ile-atelier-volcan.png': ('ile-verbale', 900),
 '04-avion-orange.png': ('avion-inna', 520), '04-avion-ambre.png': ('avion-kana', 520), '04-avion-bleu.png': ('avion-maful', 520),
 '05-navire.png': ('navire-jarr', 700),
 '06-capitaine-orange.png': ('capitaine-inna', 520), '06-capitaine-ambre.png': ('capitaine-kana', 520), '06-capitaine-bleu.png': ('capitaine-maful', 520), '06-capitaine-mer.png': ('capitaine-jarr', 600),
 '07-equipier-orange.png': ('equipier-inna', 300), '07-equipier-ambre.png': ('equipier-kana', 300), '07-equipier-bleu.png': ('equipier-maful', 300), '07-equipier-creme.png': ('equipier-jarr', 300),
 '09-carte-parchemin.png': ('carte-parchemin', 500),
 '10-medaille-etoile.png': ('grade-matelot', 256), '10-boussole.png': ('grade-navigateur', 256), '10-casquette.png': ('grade-lieutenant', 256), '10-couronne.png': ('grade-capitaine', 256),
}
for src, (name, size) in jobs.items():
    im = cutout(f'{SRC}/{src}', size); im.save(f'{DST}/{name}.webp', 'WEBP', quality=86, method=6)
    print(name, im.size)
for src, name, w in [('01-fond-mer.png', 'fond-mer', 1672), ('08-aventure.png', 'accueil', 1672)]:
    im = Image.open(f'{SRC}/{src}').convert('RGB'); im.save(f'{DST}/{name}.webp', 'WEBP', quality=82, method=6); print(name, im.size)
