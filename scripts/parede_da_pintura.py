"""Prepara a parede da cena "Passe a luz na parede".

Lê a foto arquivos/tintas/parede-nova.jpg (parede iluminada pela
esquerda: metade ruim à esquerda, metade boa à direita) e grava
site/img/luz-parede.jpg com a luz igualada e o relevo mais visível.
O site (js/perto.js) usa essa imagem para a luz revelar os defeitos: longe
dela, as duas metades parecem iguais.

Rode na pasta do projeto (precisa de pillow e numpy):
    python scripts/parede_da_pintura.py
"""
from pathlib import Path

import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
FOTO = RAIZ / "arquivos" / "tintas" / "parede-nova.jpg"
SAIDA = RAIZ / "site" / "img" / "luz-parede.jpg"
MEIO = 671 / 1344          # onde fica a emenda entre as duas metades
COR = np.array([200, 192, 178], float)   # cor da parede; o tom médio (192) está no perto.js


def borrar(a, sigma):
    r = int(sigma * 3)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    for eixo in (0, 1):
        a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, r, mode="reflect"), k, "valid"), eixo, a)
    return a


if __name__ == "__main__":
    img = Image.open(FOTO).convert("RGB").resize((1344, 756), Image.LANCZOS)
    y = np.asarray(img, float) @ [0.299, 0.587, 0.114]
    relevo = y / borrar(y, 38) - 1                      # só o relevo, sem a luz da foto
    x = np.arange(1344) / 1344
    ruim = 1 / (1 + np.exp((x - MEIO - 0.004) * 900))   # 1 na metade ruim, 0 na boa
    relevo = relevo * (0.7 + 2.5 * ruim)
    relevo = 0.55 * np.tanh(relevo / 0.55)              # sem preto nem branco estourado
    final = COR * (1 + relevo[..., None])
    Image.fromarray(np.clip(final, 0, 255).astype("uint8")).save(SAIDA, quality=86, optimize=True, progressive=True)
    print("Feita:", SAIDA.relative_to(RAIZ), SAIDA.stat().st_size // 1024, "KB")
