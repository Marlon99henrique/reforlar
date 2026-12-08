"""Testes automáticos do site.

Rodar da raiz do projeto:  python -m unittest discover -s testes -v

Cada classe confere uma parte do site. Se um teste falhar, a mensagem
explica o que está errado.
"""
import json
import re
import struct
import unittest
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITE = RAIZ / "site"

# troque para "lancamento" quando o irmão confirmar os textos (LEIAME)
FASE = "previa"


def ler(caminho_relativo):
    """Lê um arquivo dentro de site/ como texto."""
    return (SITE / caminho_relativo).read_text(encoding="utf-8")


class Pagina(HTMLParser):
    """Lê um HTML e guarda as tags, o texto e os comentários."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []          # lista de (tag, dict de atributos)
        self.texto = ""         # todo o texto visível junto
        self.comentarios = []
        self._pilha_ignorar = 0

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))
        if tag in ("script", "style"):
            self._pilha_ignorar += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self._pilha_ignorar:
            self._pilha_ignorar -= 1

    def handle_data(self, data):
        if not self._pilha_ignorar:
            self.texto += data

    def handle_comment(self, data):
        self.comentarios.append(data)

    @property
    def texto_limpo(self):
        """Texto com espaços e quebras de linha juntados num espaço só."""
        return " ".join(self.texto.split())

    def todas(self, tag):
        return [a for t, a in self.tags if t == tag]


def analisar(caminho_relativo):
    pagina = Pagina()
    pagina.feed(ler(caminho_relativo))
    return pagina


class Trecho(HTMLParser):
    """Pega só o pedaço do HTML dentro do elemento com um certo id."""

    VAZIAS = {"area", "base", "br", "col", "embed", "hr", "img", "input",
              "link", "meta", "source", "track", "wbr"}

    def __init__(self, id_alvo):
        super().__init__(convert_charrefs=True)
        self.id_alvo = id_alvo
        self.nivel = 0
        self.tags = []
        self.texto = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if self.nivel == 0 and a.get("id") == self.id_alvo:
            self.nivel = 1
            self.tags.append((tag, a))
            return
        if self.nivel:
            self.tags.append((tag, a))
            if tag not in self.VAZIAS:
                self.nivel += 1

    def handle_endtag(self, tag):
        if self.nivel and tag not in self.VAZIAS:
            self.nivel -= 1

    def handle_data(self, data):
        if self.nivel:
            self.texto += data

    @property
    def texto_limpo(self):
        return " ".join(self.texto.split())

    def todas(self, tag):
        return [a for t, a in self.tags if t == tag]

    def com_classe(self, classe):
        return [a for t, a in self.tags if classe in a.get("class", "").split()]


def trecho(id_alvo, pagina="index.html"):
    t = Trecho(id_alvo)
    t.feed(ler(pagina))
    return t


def arquivos_do_site():
    """Todos os HTML e JS publicados."""
    return list(SITE.rglob("*.html")) + list((SITE / "js").glob("*.js"))


def tamanho_png(caminho):
    """Largura e altura de um PNG, lidas do cabeçalho do arquivo."""
    with open(caminho, "rb") as f:
        cabecalho = f.read(24)
    assert cabecalho[:8] == bytes.fromhex("89504e470d0a1a0a"), "não é PNG"
    return struct.unpack(">II", cabecalho[16:24])


def blocos_media(css, condicao):
    """Trechos (início, fim) de cada bloco @media com a condição dada."""
    trechos = []
    inicio = 0
    while True:
        i = css.find(condicao, inicio)
        if i < 0:
            return trechos
        abre = css.index("{", i)
        nivel = 0
        for j in range(abre, len(css)):
            if css[j] == "{":
                nivel += 1
            elif css[j] == "}":
                nivel -= 1
                if nivel == 0:
                    trechos.append((abre, j))
                    break
        inicio = abre + 1


def regra(css, seletor):
    """Texto entre { e } da primeira regra cuja lista de seletores tem `seletor`."""
    for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
        seletores = [s.split("*/")[-1].strip() for s in m.group(1).split(",")]
        if seletor in seletores:
            return m.group(2)
    return None


def corpo_da_funcao(js, nome):
    """O texto de uma função do main.js, do nome até a chave que fecha."""
    corpo = js[js.index(f"function {nome}()"):]
    return corpo[:corpo.index(chr(10) + "}" + chr(10))]


# ---------------------------------------------------------------- Publicação
class TestPublicacao(unittest.TestCase):
    def test_so_a_pasta_site_vai_para_a_internet(self):
        wf = (RAIZ / ".github" / "workflows" / "publicar.yml").read_text(encoding="utf-8")
        for trecho_ in ("path: site", "python -m unittest discover -s testes -v",
                        "node --test testes/", "needs: testes"):
            self.assertIn(trecho_, wf)

    def test_rascunho_da_manha_saiu(self):
        for velho in ("index.html", "css", "js", "tests"):
            self.assertFalse((RAIZ / velho).exists(), f"{velho} do rascunho ainda está na raiz")

