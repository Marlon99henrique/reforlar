"""Gera as imagens PNG do site:

- site/img/og-image.jpg (1200x630): a prévia que aparece quando alguém
  manda o link do site no WhatsApp (e nas redes sociais).
- site/img/apple-touch-icon.png (180x180): o ícone quando alguém salva o
  site na tela inicial do celular.
- site/img/icone-192.png e icone-512.png: o mesmo ícone, para o Android.

Como usar (da raiz do projeto):
    python -m pip install --user pillow   (só na primeira vez)
    python scripts/gerar_imagens.py

Para mudar: troque as cores e os textos aqui embaixo e rode de novo.
As letras (Fraunces e DM Sans) são baixadas do repositório do Google Fonts
para uma pasta temporária. Elas não vão para o site.
"""
import tempfile
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

# ---------- Troque aqui ----------
NOME = "Reforlar"
TITULO = ("O capricho está", "no detalhe.")
LINHA = "Pintura · Elétrica · Gesso"
NOITE = "#0E0C0A"
GESSO = "#F3EEE6"
OURO = "#DDC39B"
OURO_LUZ = (221, 195, 155)

RAIZ = Path(__file__).resolve().parent.parent
IMG = RAIZ / "site" / "img"
LETRAS = {
    "Fraunces.ttf": "https://github.com/google/fonts/raw/main/ofl/fraunces/Fraunces%5BSOFT,WONK,opsz,wght%5D.ttf",
    "Fraunces-Italico.ttf": "https://github.com/google/fonts/raw/main/ofl/fraunces/Fraunces-Italic%5BSOFT,WONK,opsz,wght%5D.ttf",
    "DMSans.ttf": "https://github.com/google/fonts/raw/main/ofl/dmsans/DMSans%5Bopsz,wght%5D.ttf",
}


def baixar_letras():
    """Baixa as letras para uma pasta temporária só delas."""
    pasta = Path(tempfile.gettempdir()) / "reforlar-letras"
    pasta.mkdir(exist_ok=True)
    caminhos = {}
    for nome, url in LETRAS.items():
        destino = pasta / nome
        if not destino.exists():
            urllib.request.urlretrieve(url, destino)
        caminhos[nome] = destino
    return caminhos


def letra(caminho, tamanho, peso, otico=36):
    """Abre uma letra "variável" no peso pedido. O tamanho ótico (eixo da
    Fraunces) fica em 36: traço mais firme, que não some quando a imagem
    aparece pequena no WhatsApp. Os outros eixos ficam no padrão."""
    f = ImageFont.truetype(str(caminho), tamanho)
    valores = []
    for eixo in f.get_variation_axes():
        nome = eixo["name"]
        nome = (nome.decode("utf-8", "ignore") if isinstance(nome, bytes) else str(nome)).lower()
        if "weight" in nome:
            valores.append(peso)
        elif "optical" in nome:
            valores.append(min(max(otico, eixo["minimum"]), eixo["maximum"]))
        else:
            valores.append(eixo["default"])
    f.set_variation_by_axes(valores)
    return f


def luz(img, desenhar, desfoque):
    """Desenha numa camada à parte, desfoca e junta: vira um brilho."""
    camada = Image.new("RGBA", img.size, (0, 0, 0, 0))
    desenhar(ImageDraw.Draw(camada))
    img.alpha_composite(camada.filter(ImageFilter.GaussianBlur(desfoque)))


def linha_de_luz(img, caixa, desfoque):
    """A linha dourada da sanca, com o brilho em volta."""
    luz(img, lambda d: d.rounded_rectangle(caixa, radius=4, fill=OURO_LUZ + (235,)), desfoque)
    ImageDraw.Draw(img).rounded_rectangle(caixa, radius=4, fill=OURO)


def gerar_og(fraunces, italico, dmsans):
    """A sala pronta, escurecida do lado esquerdo, com o nome e a frase."""
    foto = Image.open(IMG / "sala" / "luxo.jpg").convert("RGBA")
    img = ImageOps.fit(foto, (1200, 630), Image.LANCZOS)
    sombra = Image.new("L", (1200, 1))
    for x in range(1200):
        sombra.putpixel((x, 0), int(235 - 175 * min(1, max(0, (x - 350) / 700))))
    escuro = Image.new("RGBA", img.size, NOITE)
    escuro.putalpha(sombra.resize(img.size))
    img.alpha_composite(escuro)
    d = ImageDraw.Draw(img)
    d.text((80, 92), NOME, font=letra(fraunces, 54, 400), fill=GESSO)
    d.text((76, 232), TITULO[0], font=letra(fraunces, 104, 300), fill=GESSO)
    d.text((76, 342), TITULO[1], font=letra(italico, 104, 300), fill=OURO)
    d.text((80, 512), LINHA, font=letra(dmsans, 36, 500), fill=GESSO)
    img.convert("RGB").save(IMG / "og-image.jpg", quality=86, optimize=True, progressive=True)


def gerar_icones(fraunces):
    # Desenha grande e diminui, para ficar nítido em todos os tamanhos
    E = 512 / 180
    img = Image.new("RGBA", (512, 512), NOITE)
    linha_de_luz(img, tuple(int(v * E) for v in (58, 40, 122, 46)), 18)
    d = ImageDraw.Draw(img)
    f = letra(fraunces, int(92 * E), 500)
    esq, topo, dir_, baixo = d.textbbox((0, 0), "R", font=f)
    x = (512 - (dir_ - esq)) / 2 - esq
    y = 108 * E - (baixo - topo) / 2 - topo
    d.text((x, y), "R", font=f, fill=GESSO)
    for nome, lado in (("apple-touch-icon", 180), ("icone-192", 192), ("icone-512", 512)):
        img.convert("RGB").resize((lado, lado), Image.LANCZOS).save(IMG / f"{nome}.png", optimize=True)


if __name__ == "__main__":
    caminhos = baixar_letras()
    gerar_og(caminhos["Fraunces.ttf"], caminhos["Fraunces-Italico.ttf"], caminhos["DMSans.ttf"])
    gerar_icones(caminhos["Fraunces.ttf"])
    print("Imagens geradas em", IMG)
