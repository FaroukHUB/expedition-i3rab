# Agrandir les cartes (x4, Real-ESRGAN « anime 6B »)

Les cartes viennent de planches de 1080 px (environ 210 px par carte). Elles sont agrandies 4 fois avec le modèle libre Real-ESRGAN (BSD-3), sans PyTorch :

1. Télécharger `RealESRGAN_x4plus_anime_6B.pth` (releases GitHub de xinntao/Real-ESRGAN) dans `/tmp/esr/anime.pth`.
2. `pip install onnx onnxruntime pillow numpy`
3. `python3 convertir-modele.py` → `/tmp/esr/anime.onnx`
4. `python3 agrandir.py cartes/*.png` → `/tmp/esr/up/`, puis export en webp (640 px de large en portrait, 760 px en paysage).

Si la cliente fournit les cartes en haute définition, il suffit de remplacer les fichiers de `public/assets/cartes/` (mêmes noms).
