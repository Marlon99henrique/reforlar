"""Prepara as fotos da pintura, do gesso e da elétrica a partir dos originais de arquivos/tintas/.

- site/img/sala/pintura-<acabamento>.jpg : a sala com cada acabamento
- site/img/sala/gesso.jpg              : a mesma sala com o forro pronto
- site/img/sala/eletrica.jpg           : a mesma sala com as luzes acesas
- site/img/acabamentos/marmorato-*.jpg   : o close de cada marmorato
- o grafiato é feito aqui: riscos verticais desenhados, em perspectiva,
  sobre as paredes da foto lisa. Quando existir uma foto boa do grafiato,
  salve em arquivos/tintas/grafiato.jpg e rode com --grafiato-da-foto.

Rode na pasta do projeto (precisa de pillow e numpy):
    python scripts/fotos_da_pintura.py
    python scripts/miniaturas.py
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
ORIG = RAIZ / "arquivos" / "tintas"
SALA = RAIZ / "site" / "img" / "sala"
CLOSE = RAIZ / "site" / "img" / "acabamentos"
MARMORATOS = ("classico", "veneziano", "travertino", "perolado")
W, H = 1344, 756

# As duas paredes na foto (perto, longe): x, y de cima, y de baixo
PAREDES = [((127, 92, 622), (363, 219, 523)), ((1344, 57, 642), (1027, 220, 523))]
# Interruptores e tomadas: ficam sem risco
LIVRES = [(151, 392, 172, 423), (333, 495, 346, 512), (1292, 383, 1317, 420), (1044, 494, 1067, 513)]


def abrir(nome):
    return Image.open(ORIG / f"{nome}.jpg").convert("RGB").resize((W, H), Image.LANCZOS)


def salvar(img, destino, q=86):
    img.save(destino, quality=q, optimize=True, progressive=True)
    print("Feita:", destino.relative_to(RAIZ))


def ruido(n, passo, rng):
    m = int(n / passo) + 3
    return np.interp(np.arange(n) / passo, np.arange(m), rng.random(m))


def grafiato(lisa):
    a = np.asarray(lisa, float)
    rng = np.random.default_rng(7)
    N, V = 9000, 260                       # riscos ao longo da parede, altura
    # cada risco nasce e morre em alturas diferentes
    rel = np.zeros((V, N))
    for passo, peso, trechos in ((11, .7, 16), (21, 1., 12), (34, .5, 9)):
        base = ruido(N, passo, rng)
        vida = np.array([ruido(V, V / trechos, rng) for _ in range(N // passo + 2)])
        ind = np.arange(N) // passo
        rel += peso * (base[None] - .5) * np.clip(vida[ind].T * 4 - 1.7, 0, 1)
    rel -= rel.mean()
    rel /= rel.std()
    sombra = np.roll(rel, 3, 1) - rel      # luz da varanda batendo de lado
    sombra /= sombra.std()
    K = 6
    for (x0, t0, b0), (x1, t1, b1) in PAREDES:
        xs = np.arange(min(x0, x1) * K, max(x0, x1) * K) / K
        f = (xs - x0) / (x1 - x0)
        topo, base = t0 + f * (t1 - t0), b0 + f * (b1 - b0)
        prof = 1 / (base - topo)
        u = (prof - prof.min()) / (prof.max() - prof.min()) * (N - 1)
        ys = np.arange(H)[:, None]
        v = (ys - topo) / (base - topo)
        dentro = (v > .004) & (v < .996)
        vi = np.clip((v * (V - 1)).astype(int), 0, V - 1)
        ui = np.broadcast_to(u.astype(int), v.shape)
        m = 1 + dentro * (.075 * np.clip(sombra[vi, ui], -2.2, 1.6) + .03 * np.clip(rel[vi, ui], -2, 2))
        m = m.reshape(H, -1, K).mean(2)    # reduz com suavidade
        esq = int(round(xs[0]))
        faixa = np.ones((H, W))
        faixa[:, esq:esq + m.shape[1]] = m[:, :W - esq]
        for x, y, x2, y2 in LIVRES:
            faixa[y:y2, x:x2] = 1
        a *= faixa[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8"))


def close(nome):
    """Um pedaço da parede da direita, perto da câmera, endireitado."""
    img = Image.open(ORIG / f"{nome}.jpg").convert("RGB")
    k = img.width / W
    (x0, t0, b0), (x1, t1, b1) = PAREDES[1]
    def ponto(x, v):
        f = (x - x0) / (x1 - x0)
        t, b = t0 + f * (t1 - t0), b0 + f * (b1 - b0)
        return x * k, (t + v * (b - t)) * k
    e, d, c, f = 1100, 1290, .12, .56
    quad = (*ponto(e, c), *ponto(e, f), *ponto(d, f), *ponto(d, c))
    g = img.transform((704, 704), Image.QUAD, quad, Image.BICUBIC)
    return g.filter(ImageFilter.UnsharpMask(3, 90, 1))


if __name__ == "__main__":
    lisa = abrir("lisa")
    salvar(lisa, SALA / "pintura-lisa.jpg")
    salvar(abrir("gesso"), SALA / "gesso.jpg")
    salvar(abrir("eletrica"), SALA / "eletrica.jpg")
    salvar(abrir("textura"), SALA / "pintura-textura.jpg")
    salvar(abrir("grafiato") if "--grafiato-da-foto" in sys.argv else grafiato(lisa), SALA / "pintura-grafiato.jpg")
    for tipo in MARMORATOS:
        salvar(abrir(f"marmorato-{tipo}"), SALA / f"pintura-marmorato-{tipo}.jpg")
        salvar(close(f"marmorato-{tipo}"), CLOSE / f"marmorato-{tipo}.jpg", 82)
