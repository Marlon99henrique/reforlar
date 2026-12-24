"""Faz as miniaturas redondas dos acabamentos (os botões Lisa, Grafiato...).

Trocou uma foto em site/img/acabamentos/? Rode, na pasta do projeto:
    python -m pip install --user pillow   (só na primeira vez)
    python scripts/miniaturas.py
"""
from pathlib import Path

from PIL import Image, ImageOps

PASTA = Path(__file__).resolve().parent.parent / "site" / "img" / "acabamentos"

if __name__ == "__main__":
    (PASTA / "mini").mkdir(exist_ok=True)
    for foto in sorted(PASTA.glob("*.jpg")):
        mini = ImageOps.fit(ImageOps.exif_transpose(Image.open(foto)).convert("RGB"), (160, 160))
        mini.save(PASTA / "mini" / foto.name, quality=80, optimize=True)
        print("Miniatura feita:", foto.name)
