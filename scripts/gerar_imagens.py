"""Gera as imagens PNG do site:

- site/img/og-image.png (1200x630): a prévia que aparece quando alguém
  manda o link do site no WhatsApp (e nas redes sociais).
- site/img/apple-touch-icon.png (180x180): o ícone quando alguém salva o
  site na tela inicial do celular.

Como usar (da raiz do projeto):
    python -m pip install --user pillow   (só na primeira vez)
    python scripts/gerar_imagens.py

Para mudar: troque as cores e os textos aqui embaixo e rode de novo.
As letras (Fraunces e Manrope) são baixadas do repositório do Google Fonts
para uma pasta temporária. Elas não vão para o site.
"""
import tempfile
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

# ---------- Troque aqui ----------
NOME = "Reforlar"
LINHA = "Pintura · Elétrica · Gesso"
FRASE = "Casa nova, sem mudar de casa."
NOITE = "#15110E"
GESSO = "#F4EEE6"
TEXTO = "#CBBFB2"
AMBAR = "#FFB45E"
AMBAR_LUZ = (255, 180, 94)

RAIZ = Path(__file__).resolve().parent.parent
IMG = RAIZ / "site" / "img"
LETRAS = {
    "Fraunces.ttf": "https://github.com/google/fonts/raw/main/ofl/fraunces/Fraunces%5BSOFT,WONK,opsz,wght%5D.ttf",
    "Manrope.ttf": "https://github.com/google/fonts/raw/main/ofl/manrope/Manrope%5Bwght%5D.ttf",
}


def baixar_letras():
    """Baixa as duas letras para uma pasta temporária só delas."""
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
    """A linha âmbar da sanca, com o brilho em volta."""
    luz(img, lambda d: d.rounded_rectangle(caixa, radius=4, fill=AMBAR_LUZ + (235,)), desfoque)
    ImageDraw.Draw(img).rounded_rectangle(caixa, radius=4, fill=AMBAR)


def gerar_og(fraunces, manrope):
    img = Image.new("RGBA", (1200, 630), NOITE)
    # Luz quente no canto, como no fundo do site
    luz(img, lambda d: d.ellipse((700, -320, 1500, 420), fill=AMBAR_LUZ + (60,)), 150)
    linha_de_luz(img, (80, 150, 220, 156), 10)
    d = ImageDraw.Draw(img)
    d.text((80, 185), NOME, font=letra(fraunces, 120, 600), fill=GESSO)
    d.text((84, 350), LINHA, font=letra(manrope, 40, 600), fill=AMBAR)
    d.text((84, 425), FRASE, font=letra(manrope, 36, 400), fill=TEXTO)
    img.convert("RGB").save(IMG / "og-image.png", optimize=True)


def gerar_icone(fraunces):
    img = Image.new("RGBA", (180, 180), NOITE)
    linha_de_luz(img, (52, 34, 128, 42), 8)
    d = ImageDraw.Draw(img)
    f = letra(fraunces, 104, 600)
    esq, topo, dir_, baixo = d.textbbox((0, 0), "R", font=f)
    x = (180 - (dir_ - esq)) / 2 - esq
    y = 112 - (baixo - topo) / 2 - topo
    d.text((x, y), "R", font=f, fill=GESSO)
    img.convert("RGB").save(IMG / "apple-touch-icon.png", optimize=True)


if __name__ == "__main__":
    caminhos = baixar_letras()
    gerar_og(caminhos["Fraunces.ttf"], caminhos["Manrope.ttf"])
    gerar_icone(caminhos["Fraunces.ttf"])
    print("Imagens geradas em", IMG)
