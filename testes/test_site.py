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


def sem_versao(caminho):
    """Tira o ?v=... que força o navegador a baixar o arquivo novo."""
    return (caminho or "").split("?")[0]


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

    def test_publicar_espera_o_pacote_num_job_separado(self):
        """O deploy-pages às vezes procura o pacote cedo demais e não acha (o
        primeiro envio da prévia falhou assim, 0,3 s depois do upload). Num
        job separado, que só começa quando o upload terminou, ele já existe."""
        wf = (RAIZ / ".github" / "workflows" / "publicar.yml").read_text(encoding="utf-8")
        jobs = re.split(r"\n  (?=[a-z_-]+:\n)", wf.split("\njobs:\n", 1)[1])
        upload = [j for j in jobs if "upload-pages-artifact" in j]
        deploy = [j for j in jobs if "deploy-pages" in j]
        self.assertEqual((len(upload), len(deploy)), (1, 1))
        self.assertIsNot(upload[0], deploy[0], "upload e deploy no mesmo job")
        nome_upload = upload[0].split(":", 1)[0].strip()
        self.assertRegex(deploy[0], rf"needs: {nome_upload}\b")

    def test_rascunho_da_manha_saiu(self):
        for velho in ("index.html", "css", "js", "tests"):
            self.assertFalse((RAIZ / velho).exists(), f"{velho} do rascunho ainda está na raiz")



# ---------------------------------------------------------------- Cores e letras
class TestCoresEFontes(unittest.TestCase):
    CORES = {
        "--cor-noite": "#15110e", "--cor-cartao": "#1f1914", "--cor-gesso": "#f4eee6",
        "--cor-texto": "#cbbfb2", "--cor-apoio": "#9c8f82", "--cor-ambar": "#ffb45e",
        "--cor-ambar-claro": "#ffc27a", "--cor-argila": "#e39a72", "--cor-tinta-botao": "#1a120b",
        "--cor-whatsapp": "#25d366", "--cor-marcador": "#c2d0d6", "--cor-rodape": "#0f0c0a",
    }
    FONTES = {"fraunces-600.woff2", "fraunces-500-italico.woff2", "manrope.woff2",
              "fraunces-light.woff2", "fraunces-light-italico.woff2", "dmsans.woff2"}

    def test_cores_exatas(self):
        css = ler("css/cores-e-fontes.css").lower()
        for nome, valor in self.CORES.items():
            achado = re.search(re.escape(nome) + r"\s*:\s*(#[0-9a-f]{6})", css)
            self.assertIsNotNone(achado, f"variável {nome} não encontrada")
            self.assertEqual(achado.group(1), valor, nome)

    def test_fontes_locais_existem(self):
        css = ler("css/cores-e-fontes.css")
        blocos = re.findall(r"@font-face\s*{([^}]*)}", css)
        self.assertEqual(len(blocos), 6)
        usadas = set()
        for bloco in blocos:
            self.assertRegex(bloco, r"font-display\s*:\s*swap")
            for url in re.findall(r"url\(['\"]?([^'\")]+)['\"]?\)", bloco):
                arquivo = (SITE / "css" / sem_versao(url)).resolve()
                self.assertTrue(arquivo.is_file(), f"fonte não existe: {url}")
                self.assertEqual(arquivo.parent, (SITE / "fonts").resolve())
                self.assertEqual(arquivo.read_bytes()[:4], b"wOF2", f"{url} não é woff2")
                usadas.add(arquivo.name)
        self.assertEqual(usadas, self.FONTES)

    def test_manrope_variavel_cobre_400_a_700(self):
        css = ler("css/cores-e-fontes.css")
        bloco = [b for b in re.findall(r"@font-face\s*{([^}]*)}", css) if "manrope.woff2" in b][0]
        self.assertRegex(bloco, r"font-weight:\s*400 700")


# ---------------------------------------------------------------- Página base
class TestIndexBase(unittest.TestCase):
    URL = "https://marlon99henrique.github.io/reforlar/"
    @classmethod
    def setUpClass(cls):
        cls.html = ler("index.html")
        cls.p = analisar("index.html")

    def meta(self, **filtro):
        for a in self.p.todas("meta"):
            if all(a.get(k) == v for k, v in filtro.items()):
                return a.get("content", "")
        return None

    def test_lang_e_sem_js(self):
        tag = self.p.todas("html")[0]
        self.assertEqual((tag.get("lang"), tag.get("class")), ("pt-BR", "sem-js"))

    def test_um_h1(self):
        h1 = re.findall(r"<h1>(.*?)</h1>", self.html, re.S)
        self.assertEqual(len(h1), 1)
        self.assertEqual(re.sub(r"<[^>]+>", "", h1[0]), "Casa nova, sem mudar de casa.")

    def test_head_seo(self):
        titulo = re.search(r"<title>(.*?)</title>", self.html, re.S).group(1)
        self.assertEqual(titulo, "Reforlar | Pintura, elétrica e gesso em Brasília")
        self.assertEqual(self.meta(name="description"),
            "Pintura, elétrica e gesso com visita para medir, orçamento por escrito e a casa entregue limpa. "
            "Peça seu orçamento pelo WhatsApp.")
        for prop in ("og:title", "og:description"):
            self.assertTrue(self.meta(property=prop), prop)
        self.assertEqual(self.meta(property="og:url"), self.URL)
        self.assertEqual(self.meta(property="og:image"), self.URL + "img/og-image.png")
        self.assertEqual(self.meta(name="twitter:card"), "summary_large_image")
        self.assertEqual(self.meta(name="theme-color"), "#15110E")
        canon = [a for a in self.p.todas("link") if a.get("rel") == "canonical"]
        self.assertEqual(canon[0]["href"], self.URL)

    def test_previa_nao_aparece_no_google(self):
        """Prévia: noindex. No lançamento, troque FASE e apague o meta (LEIAME)."""
        if FASE == "previa":
            self.assertEqual(self.meta(name="robots"), "noindex")
        else:
            self.assertIsNone(self.meta(name="robots"))

    def test_jsonld(self):
        dados = json.loads(re.search(
            r'<script type="application/ld\+json">(.*?)</script>', self.html, re.S).group(1))
        self.assertEqual(dados["@type"], "HomeAndConstructionBusiness")
        self.assertEqual(dados["name"], "Reforlar")
        self.assertEqual(dados["url"], self.URL)
        self.assertEqual(dados["telephone"], "+5561981964972")
        self.assertEqual(dados["image"], self.URL + "img/og-image.png")
        self.assertNotIn("aggregateRating", dados)

    def test_links_whatsapp_tem_reserva(self):
        links = [a for a in self.p.todas("a") if "data-wa" in a]
        self.assertTrue(links)
        for a in links:
            self.assertTrue(a.get("href", "").startswith("https://wa.me/55"), a)
            self.assertEqual(a.get("target"), "_blank", a)
            self.assertIn("noopener", a.get("rel", ""), a)
        chaves = {a["data-wa"] for a in links}
        self.assertLessEqual({"hero", "flutuante", "padrao"}, chaves)
    def test_scripts_classicos(self):
        scripts = [a for a in self.p.todas("script") if "src" in a]
        self.assertFalse([a for a in self.p.todas("script") if a.get("type") == "module"])
        self.assertEqual(
            [sem_versao(a["src"]) for a in scripts], ["js/config.js", "js/whatsapp.js", "js/main.js"]
        )
        for a in scripts:
            self.assertIn("defer", a)

    def test_sem_google_fonts(self):
        for pagina in SITE.glob("*.html"):
            self.assertNotIn("fonts.googleapis", pagina.read_text(encoding="utf-8"))
    def test_marcadores_de_secao(self):
        for pos, nome in [(m.start(), m.group(1)) for m in
                          re.finditer(r"<!-- ===== SEÇÃO: ([\w-]+) ===== -->", self.html)]:
            fim = self.html.find(f"<!-- ===== FIM: {nome} ===== -->", pos)
            self.assertGreater(fim, pos, f"falta o FIM da seção {nome}")
        for nome in ("TOPO", "INICIO", "RODAPE"):
            self.assertIn(f"SEÇÃO: {nome}", self.html)

    def test_fontes_principais_pre_carregadas(self):
        pre = [sem_versao(a["href"]) for a in self.p.todas("link") if a.get("rel") == "preload"]
        self.assertEqual(pre, ["fonts/fraunces-light.woff2", "fonts/dmsans.woff2", "img/sala/luxo.jpg"])

    def test_pular_para_o_conteudo(self):
        pular = [a for a in self.p.todas("a") if "pular" in a.get("class", "").split()]
        self.assertEqual(pular[0]["href"], "#conteudo")


class TestInicio(unittest.TestCase):
    """A primeira tela (a sala pronta) e a seção "A obra, etapa por etapa"."""

    def test_textos_e_botoes(self):
        s = trecho("inicio")
        for t in ("Pintura · Elétrica · Gesso", "Casa nova, sem mudar de casa."):
            self.assertIn(t, s.texto_limpo)
        selos = re.search(r'<ul class="lx-selos">(.*?)</ul>', ler("index.html"), re.S).group(1)
        self.assertEqual(re.findall(r"<li>(.*?)</li>", selos),
                         ["Visita para medir", "Orçamento por escrito", "Obra limpa"])
        # O botão do começo leva a mensagem "hero". (O botão flutuante só
        # aparece depois que ele sai da tela.)
        self.assertEqual([a.get("data-wa") for a in s.todas("a") if "data-wa" in a], ["hero"])
        ver = [a for a in s.todas("a") if "lx-rolar" in a.get("class", "").split()]
        self.assertEqual(ver[0]["href"], "#obra-parede")
        self.assertIn("Ver a obra", s.texto_limpo)

    def test_foto_do_inicio_e_a_mesma_do_fim_da_obra(self):
        inicio = [a["src"] for a in trecho("inicio").todas("img")]
        obra = [a["src"] for a in trecho("obra-parede").todas("img") if "lx-foto" in a.get("class", "")]
        self.assertEqual(inicio, ["img/sala/luxo.jpg"])
        self.assertEqual(obra, ["img/sala/antes.jpg", "img/sala/sem-gesso.jpg",
                                "img/sala/dia.jpg", "img/sala/luxo.jpg"])

    def test_etapas_da_obra(self):
        obra = trecho("obra-parede")
        for id_ in ("antes", "pintura", "gesso", "eletrica", "pronto"):
            self.assertTrue(trecho(id_).tags, id_)
        for rotulo in ("01 · Pintura", "02 · Gesso", "03 · Elétrica", "Essa pode ser a sua sala.",
                       "Role a página e veja a Reforlar reformar esta sala: tinta nova, teto de gesso e luz no lugar certo."):
            self.assertIn(rotulo, obra.texto_limpo)
        self.assertEqual([a.get("data-wa") for a in obra.todas("a") if "data-wa" in a], ["hero"])
        # o close da parede e o trilho são só enfeite: o texto fica nos botões
        for classe in ("lx-lupa", "lx-trilho", "lx-dica"):
            self.assertRegex(ler("index.html"), r'class="' + classe + r'" aria-hidden="true"')

    def test_quatro_acabamentos_com_close(self):
        obra = trecho("obra-parede")
        botoes = [a for a in obra.todas("button") if "data-acabamento" in a]
        self.assertEqual([b["data-acabamento"] for b in botoes], ["lisa", "grafiato", "marmorato", "textura"])
        self.assertEqual([b["aria-pressed"] for b in botoes], ["true", "false", "false", "false"])
        for b in botoes:
            self.assertTrue(b.get("data-descricao"), b)
            self.assertTrue((SITE / "img" / "acabamentos" / (b["data-acabamento"] + ".jpg")).is_file())
        for nome in ("Lisa", "Grafiato", "Marmorato", "Textura"):
            self.assertIn(nome, obra.texto_limpo)

    def test_sala_parada_sem_js_e_com_menos_movimento(self):
        """A obra só anda com JS e sem "reduzir movimento": a classe
        sala-viva é posta pelo main.js depois de conferir as duas coisas.
        Sem ela, as etapas ficam uma embaixo da outra, todas à vista."""
        css, js = ler("css/home.css"), ler("js/main.js")
        corpo = corpo_da_funcao(js, "iniciarSala")
        self.assertLess(corpo.index("menosMovimento()"), corpo.index("classList.add('sala-viva')"))
        self.assertIn("iniciarSala", corpo_da_funcao(js, "iniciar"))
        for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
            if re.search(r"opacity:\s*0\s*;", m.group(2)) and ".lx-etapa" in m.group(1):
                self.assertIn("sala-viva", m.group(1), "etapa escondida fora do modo com movimento")
        for m in re.finditer(r"infinite", css):
            self.assertTrue(any(a < m.start() < b for a, b in
                                blocos_media(css, "@media (prefers-reduced-motion: no-preference)")))

    def test_inicio_nao_alarga_a_pagina(self):
        self.assertIn("overflow-x: clip", regra(ler("css/home.css"), ".lx-hero") or "")


class TestRodapeEFlutuante(unittest.TestCase):
    def test_rodape(self):
        r = trecho("rodape")
        self.assertIn("privacidade.html", [a.get("href") for a in r.todas("a")])
        self.assertIn("padrao", [a.get("data-wa") for a in r.todas("a")])
        for t in ("Pintura, elétrica e gesso. Brasília e região.", "WhatsApp: (61) 98196-4972",
                  "Site feito pela Upgrade Lab"):
            self.assertIn(t, r.texto_limpo)
        credito = [a for a in r.todas("a") if a.get("href") == "https://marlon99henrique.github.io/upgrade-lab/"]
        self.assertEqual(len(credito), 1)
        self.assertEqual(credito[0].get("target"), "_blank")
        self.assertIn("noopener", credito[0].get("rel", ""))
        self.assertTrue([a for a in r.todas("span") if "data-ano" in a])

    def test_rodape_tem_fundo_proprio(self):
        self.assertIn("background: var(--cor-rodape)", regra(ler("css/estilo.css"), ".rodape") or "")

    def test_botao_flutuante(self):
        f = [a for a in analisar("index.html").todas("a") if "zap-flutuante" in a.get("class", "").split()]
        self.assertEqual(len(f), 1)
        self.assertEqual((f[0].get("data-wa"), f[0].get("aria-label")), ("flutuante", "Conversar no WhatsApp"))
        self.assertRegex(ler("css/estilo.css"), r"\.sem-js \.zap-flutuante\s*{[^}]*transform:\s*none")


class TestJavaScriptBase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.css, cls.js = ler("css/estilo.css"), ler("js/main.js")
        cls.iniciar = corpo_da_funcao(cls.js, "iniciar")
    def test_sem_js_so_sai_depois_de_tudo_iniciar(self):
        self.assertGreater(self.iniciar.index("remove('sem-js')"), self.iniciar.index("preencherAno"),
                           "a classe sem-js deve sair só no fim do iniciar()")
        self.assertIn("try", self.iniciar, "cada parte deve rodar protegida (try/catch)")
    def test_o_que_a_pessoa_digita_nunca_vira_html(self):
        self.assertNotIn("innerHTML", self.js)
        self.assertNotIn("insertAdjacentHTML", self.js)
    def test_movimento_sem_fim_so_para_quem_nao_pediu_para_reduzir(self):
        trechos = blocos_media(self.css, "@media (prefers-reduced-motion: no-preference)")
        for m in re.finditer(r"infinite", self.css):
            self.assertTrue(any(a < m.start() < b for a, b in trechos),
                            "animação sem fim fora do bloco no-preference: "
                            + self.css[max(0, m.start() - 120):m.start()])

    def test_secoes_acendem_quando_aparecem(self):
        self.assertIn("iniciarSecoes", self.iniciar)
        self.assertIn("acesa", corpo_da_funcao(self.js, "iniciarSecoes"))
        self.assertIn("var(--cor-ambar)", regra(self.css, ".marco") or "", "marco aceso é o padrão")
        blocos = blocos_media(self.css, "@media (prefers-reduced-motion: no-preference)")
        for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", self.css):
            if ".revela" in m.group(1) and re.search(r"opacity:\s*0\s*;", m.group(2)):
                self.assertTrue(any(a < m.start() < b for a, b in blocos), m.group(1))
                self.assertIn(":not(.sem-js)", m.group(1))

    def test_foco_visivel_e_fundo_vivo(self):
        self.assertRegex(self.css, r":focus-visible\s*{[^}]*var\(--cor-ambar\)")
        fundo = [a for a in analisar("index.html").todas("div") if a.get("class") == "fundo"]
        self.assertEqual([a.get("aria-hidden") for a in fundo], ["true"])


# ---------------------------------------------------------------- Serviços
class TestServicos(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html, cls.css, cls.js = ler("index.html"), ler("css/estilo.css"), ler("js/main.js")
        cls.s, cls.iniciar = trecho("servicos"), corpo_da_funcao(cls.js, "iniciar")

    def test_titulo_e_tres_servicos(self):
        for t in ("Três serviços, uma casa nova.", "Você contrata só o que precisa. Experimente cada um aqui embaixo."):
            self.assertIn(t, self.s.texto_limpo)
        for classe in ("servico", "dor", "checks"):
            self.assertEqual(len(self.s.com_classe(classe)), 3, classe)
        for id_ in ("servico-pintura", "servico-eletrica", "servico-gesso"):
            self.assertIn(f'id="{id_}"', self.html)
        self.assertIn("<!-- ===== SEÇÃO: SERVICOS ===== -->", self.html)

    def test_cada_demonstracao_tem_grupo_bolha_e_botao(self):
        for nome in ("pintura", "eletrica", "gesso"):
            d = trecho(f"demo-{nome}")
            bolhas = [a for _, a in d.tags if "data-bolha" in a]
            self.assertEqual([b.get("aria-live") for b in bolhas], ["polite"], nome)
            self.assertEqual([a.get("data-wa") for a in d.todas("a")], [nome], nome)
            grupos = [a for _, a in d.tags if a.get("role") == "group"]
            self.assertEqual(len(grupos), 1, nome)
            self.assertTrue(grupos[0].get("aria-label"), nome)
            for svg in d.todas("svg"):
                self.assertEqual(svg.get("aria-hidden"), "true", nome)

    def test_pintura_cinco_cores_e_resultado_parado(self):
        d = trecho("demo-pintura")
        botoes = [a for a in d.todas("button") if "data-cor" in a]
        self.assertEqual([(b["data-nome"], b["data-cor"]) for b in botoes], [
            ("Areia", "#C9B394"), ("Verde sálvia", "#8FA68E"), ("Terracota", "#C8693F"),
            ("Azul petróleo", "#2F5D6E"), ("Branco gelo", "#E9E4DC")])
        self.assertEqual([b.get("aria-pressed") for b in botoes], ["false", "true", "false", "false", "false"])
        self.assertEqual(d.com_classe("p-parede")[0].get("fill"), "#8FA68E")
        self.assertIn("Olá! Vi o site da Reforlar e quero pintar com a cor Verde sálvia.", d.texto_limpo)

    def test_eletrica_quatro_problemas(self):
        d = trecho("demo-eletrica")
        self.assertIn("ok", d.tags[0][1].get("class", "").split())
        textos = re.findall(r"<button[^>]*data-sintoma[^>]*>(.*?)</button>", self.html, re.S)
        self.assertEqual(textos, ["O disjuntor cai", "A tomada esquenta", "A luz pisca", "Quero luz nova"])
        botoes = [a for a in d.todas("button") if "data-sintoma" in a]
        self.assertEqual([b["data-msg"] for b in botoes], [
            "Olá! Vi o site da Reforlar. O disjuntor da minha casa fica caindo.",
            "Olá! Vi o site da Reforlar. Tenho uma tomada que esquenta.",
            "Olá! Vi o site da Reforlar. A luz aqui de casa fica piscando.",
            "Olá! Vi o site da Reforlar e quero uma iluminação nova."])
        self.assertEqual([b["data-resposta"] for b in botoes], [
            "Pode ser sobrecarga ou fiação que já não aguenta. Não troque por um disjuntor maior por conta própria: primeiro é preciso achar a causa.",
            "Tomada quente costuma ser mau contato ou aparelho forte demais para ela. Evite usar até alguém olhar.",
            "Pode ser a lâmpada, um mau contato ou a fiação. Na visita dá para descobrir qual.",
            "Dá para trocar por LED, colocar spots ou fita de luz na sanca. A escolha é feita junto com você."])
        respostas = [a for _, a in d.tags if "data-resposta-texto" in a]
        self.assertEqual([r.get("aria-live") for r in respostas], ["polite"])
        self.assertIn("Olá! Vi o site da Reforlar e preciso de um eletricista.", d.texto_limpo)

    def test_gesso_tres_tetos_e_resultado_parado(self):
        d = trecho("demo-gesso")
        botoes = [a for a in d.todas("button") if "data-escolha-teto" in a]
        self.assertEqual([b["data-escolha-teto"] for b in botoes], ["liso", "sanca", "spots"])
        self.assertEqual([b.get("aria-pressed") for b in botoes], ["false", "true", "false"])
        self.assertEqual([b["data-msg"] for b in botoes], [
            "Olá! Vi o site da Reforlar e quero um forro de gesso liso.",
            "Olá! Vi o site da Reforlar e quero um teto com sanca e luz embutida.",
            "Olá! Vi o site da Reforlar e quero um rebaixo de gesso com spots."])
        self.assertEqual([a["data-teto"] for _, a in d.tags if "data-teto" in a], ["sanca"])
        self.assertIn(botoes[1]["data-msg"], d.texto_limpo)

    def test_sem_js_somem_as_escolhas_e_alvos_de_toque(self):
        for seletor in (".sem-js .opcoes", ".sem-js .demo__dica", ".sem-js .resposta"):
            self.assertRegex(self.css, re.escape(seletor) + r"[^{]*\{[^}]*display:\s*none", seletor)
        self.assertIn("min-height: 44px", regra(self.css, ".opcao") or "")

    def test_js_das_demonstracoes(self):
        for funcao in ("iniciarPintura", "iniciarEletrica", "iniciarGesso"):
            self.assertIn(funcao, self.iniciar)
            self.assertIn("menosMovimento()", corpo_da_funcao(self.js, funcao), funcao)
        self.assertIn("mensagemDaCor", corpo_da_funcao(self.js, "iniciarPintura"))

    def test_escolha_da_pessoa_vence_a_automatica(self):
        for funcao in ("iniciarPintura", "iniciarGesso"):
            corpo = corpo_da_funcao(self.js, funcao)
            self.assertIn("pessoaEscolheu", corpo, funcao)
            self.assertIn("quandoAparecer", corpo, funcao)
        self.assertNotIn("quandoAparecer", corpo_da_funcao(self.js, "iniciarEletrica"), "a elétrica não toca sozinha")


# ---------------------------------------------------------------- Obras, Como funciona e seções que esperam material
def entre_marcadores(nome):
    """O HTML do index.html entre <!-- ===== SEÇÃO: NOME ===== --> e o FIM dela."""
    html = ler("index.html")
    inicio = html.index(f"<!-- ===== SEÇÃO: {nome} ===== -->")
    return html[inicio:html.index(f"<!-- ===== FIM: {nome} ===== -->", inicio)]


class TextoVisivel(HTMLParser):
    """Junta o texto que aparece na tela: fica de fora o que está em
    script, style ou dentro de um elemento com o atributo hidden."""

    VAZIAS = Trecho.VAZIAS

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.escondido = 0   # quantos níveis dentro de um elemento escondido
        self.texto = ""

    def handle_starttag(self, tag, attrs):
        if tag in self.VAZIAS:
            return
        if self.escondido:
            self.escondido += 1
        elif "hidden" in dict(attrs) or tag in ("script", "style"):
            self.escondido = 1

    def handle_endtag(self, tag):
        if tag not in self.VAZIAS and self.escondido:
            self.escondido -= 1

    def handle_data(self, data):
        if not self.escondido:
            self.texto += data


def texto_visivel(pagina="index.html"):
    leitor = TextoVisivel()
    leitor.feed(ler(pagina))
    return " ".join(leitor.texto.split())


class TestComoFunciona(unittest.TestCase):
    def test_cinco_passos_com_a_voz_a_gente(self):
        s = trecho("como-funciona")
        self.assertIn("Do primeiro oi à casa pronta", s.texto_limpo)
        self.assertEqual((len(s.todas("li")), len(s.com_classe("lamp"))), (5, 5))
        self.assertEqual(re.findall(r"<h3>(.*?)</h3>", entre_marcadores("COMO_FUNCIONA")),
            ["Você chama no WhatsApp", "Visita para medir", "Orçamento por escrito", "Obra com data", "Entrega limpa"])
        self.assertIn("A gente vai até a sua casa, mede tudo e tira as dúvidas.", s.texto_limpo)
        self.assertNotIn("Ele vai até", ler("index.html"))

    def test_luzes_acendem_uma_vez_e_aparecem_acesas_sem_js(self):
        js, css = ler("js/main.js"), ler("css/estilo.css")
        self.assertIn("iniciarComoFunciona", corpo_da_funcao(js, "iniciar"))
        self.assertIn("ligando", corpo_da_funcao(js, "iniciarComoFunciona"))
        self.assertIn("var(--cor-ambar)", regra(css, ".lamp") or "", "lâmpada acesa é o padrão")


class TestSecoesQueEsperamMaterial(unittest.TestCase):
    SECOES = ("obras", "quem-faz", "opinioes", "perguntas")

    def test_comecam_escondidas_com_o_link_do_menu(self):
        html = ler("index.html")
        for id_ in self.SECOES:
            self.assertIn("hidden", trecho(id_).tags[0][1], id_)
            self.assertIn(f"<!-- ===== SEÇÃO: {id_.upper().replace('-', '_')} ===== -->", html)
        links = {a.get("data-link"): a for a in analisar("index.html").todas("a") if "data-link" in a}
        self.assertEqual(set(links), {"obras", "perguntas"})
        for a in links.values():
            self.assertIn("hidden", a)

    def test_exemplo_so_dentro_de_secao_escondida(self):
        total = len(re.findall(r"\bdata-exemplo\b", ler("index.html")))
        dentro = sum(len([a for _, a in trecho(id_).tags if "data-exemplo" in a]) for id_ in self.SECOES)
        # Quando todo o material real chegar, não sobra exemplo: 0 == 0 vale.
        self.assertEqual(total, dentro)

    def test_chaves_mostram_secao_link_e_botao(self):
        js = ler("js/main.js")
        corpo = corpo_da_funcao(js, "aplicarChaves")
        for t in ("'quem-faz'", "data-link", "data-botao-obras", "Ver obras", "#obras"):
            self.assertIn(t, corpo)
        iniciar = corpo_da_funcao(js, "iniciar")
        self.assertLess(iniciar.index("aplicarChaves"), iniciar.index("iniciarSecoes"))

    def test_cada_secao_comeca_com_o_marco(self):
        for id_ in ("servicos", "obras", "como-funciona", "quem-faz", "opinioes", "perguntas"):
            marcos = trecho(id_).com_classe("marco")
            self.assertEqual([m.get("aria-hidden") for m in marcos], ["true"], id_)

    def test_textos_das_secoes(self):
        self.assertIn("Obras entregues", trecho("obras").texto_limpo)
        self.assertIn("Quem vai na sua casa", trecho("quem-faz").texto_limpo)
        self.assertIn("Quem já reformou", trecho("opinioes").texto_limpo)
        seis = ["Vocês atendem em quais bairros?", "A visita para o orçamento é paga?",
                "O material está incluído no orçamento?", "Quanto tempo leva para pintar um apartamento?",
                "Vocês dão garantia do serviço?", "Como é o pagamento?"]
        # Pergunta que o irmão não souber responder sai (design 7.8);
        # as que ficam seguem a ordem e o texto das seis.
        perguntas = re.findall(r"<summary>(.*?)</summary>", entre_marcadores("PERGUNTAS"))
        self.assertGreaterEqual(len(perguntas), 1)
        self.assertEqual(perguntas, [p for p in seis if p in perguntas])


class TestObras(unittest.TestCase):
    def test_comparador_acessivel(self):
        s = trecho("obras")
        faixas = [a for a in s.todas("input") if a.get("type") == "range"]
        self.assertGreaterEqual(len(faixas), 1)
        for f in faixas:
            self.assertEqual(f.get("aria-label"), "Arraste para comparar o antes e o depois")
            self.assertEqual((f.get("min"), f.get("max"), f.get("value")), ("0", "100", "50"))
        self.assertRegex(ler("css/estilo.css"), r"\.ad:focus-within[^{]*\{", "a alça mostra o foco do teclado")
        self.assertIn("iniciarObras", corpo_da_funcao(ler("js/main.js"), "iniciar"))

    def test_escolha_de_obra_so_com_mais_de_uma(self):
        s = trecho("obras")
        grupo = [a for _, a in s.tags if "obras__escolha" in a.get("class", "").split()]
        self.assertEqual(len(grupo), 1)
        self.assertIn("hidden", grupo[0])
        obras = s.com_classe("obra")
        self.assertTrue(1 <= len(obras) <= 6, f"cabem de 1 a 6 obras (tem {len(obras)})")
        ids = [o.get("data-obra-id") for o in obras]
        self.assertNotIn(None, ids, "toda obra tem data-obra-id")
        if len(obras) > 1:
            botoes = [b.get("data-obra") for b in s.todas("button") if "data-obra" in b]
            self.assertEqual(sorted(botoes), sorted(ids), "um botão para cada obra, com o mesmo número")


class TestTextosVisiveis(unittest.TestCase):
    def test_nada_de_texto_de_exemplo_visivel(self):
        for pagina in SITE.glob("*.html"):
            texto = texto_visivel(pagina.name)
            for marcador in ("[", "Resposta vem", "Resposta a confirmar", "Opinião real",
                             "Nome · bairro", "TODO", "Lorem", "Foto do seu irmão"):
                self.assertNotIn(marcador, texto, f"{marcador!r} visível em {pagina.name}")

    def test_sem_estrelas_e_sem_preco(self):
        for arquivo in arquivos_do_site():
            conteudo = arquivo.read_text(encoding="utf-8")
            for proibido in ("★", "☆", "aggregateRating"):
                self.assertNotIn(proibido, conteudo, f"{proibido} em {arquivo.name}")
            self.assertNotIn("r$", conteudo.lower(), arquivo.name)


# ---------------------------------------------------------------- Contato
class TestContato(unittest.TestCase):
    def test_textos_e_marco(self):
        c = trecho("contato")
        for t in ("Vamos ver a sua casa?", "O formulário abre o WhatsApp com a mensagem pronta."):
            self.assertIn(t, c.texto_limpo)
        self.assertEqual([m.get("aria-hidden") for m in c.com_classe("marco")], ["true"])

    def test_formulario(self):
        f = trecho("form-contato")
        form = f.todas("form")[0]
        self.assertNotIn("action", form)
        self.assertNotEqual(form.get("method", "").lower(), "post")
        self.assertIn("novalidate", form)
        campos = {a["id"]: a for a in f.todas("input") + f.todas("textarea") if a.get("id")}
        self.assertEqual(set(campos), {"campo-nome", "campo-bairro", "campo-detalhe"})
        rotulos = {a.get("for") for a in f.todas("label")}
        for id_ in campos:
            self.assertIn(id_, rotulos, id_)
        self.assertIn("required", campos["campo-nome"])
        self.assertIn("required", campos["campo-bairro"])
        self.assertNotIn("required", campos["campo-detalhe"])
        servicos = [a for a in f.todas("input") if a.get("name") == "servico"]
        self.assertEqual([(a.get("type"), a.get("value")) for a in servicos],
                         [("checkbox", "pintura"), ("checkbox", "elétrica"), ("checkbox", "gesso")])
        self.assertIn("O que você quer fazer?", f.texto_limpo)

    def test_aviso_junto_de_cada_campo(self):
        f = trecho("form-contato")
        erros = {a["data-erro"]: a for _, a in f.tags if "data-erro" in a}
        self.assertEqual(set(erros), {"nome", "bairro", "servicos"})
        for e in erros.values():
            self.assertEqual(e.get("aria-live"), "polite")
        corpo = corpo_da_funcao(ler("js/main.js"), "iniciarFormulario")
        for t in ("primeiroCampoFaltando", "focus()", "aria-invalid", "window.location.href", "servicosMarcados"):
            self.assertIn(t, corpo)

    def test_previa(self):
        c = trecho("contato")
        self.assertEqual([p.get("aria-hidden") for p in c.com_classe("previa")], ["true"])
        self.assertTrue([a for _, a in c.tags if "data-previa" in a])
        js = ler("js/main.js")
        self.assertIn("iniciarPrevia", corpo_da_funcao(js, "iniciar"))
        self.assertIn("partesDaPrevia", corpo_da_funcao(js, "iniciarPrevia"))
        self.assertIn("var(--cor-marcador)", regra(ler("css/estilo.css"), ".previa__vazio") or "")

    def test_sem_js_vira_botao(self):
        css = ler("css/estilo.css")
        for seletor in (".sem-js .form", ".sem-js .previa"):
            self.assertRegex(css, re.escape(seletor) + r"[^{]*\{[^}]*display:\s*none", seletor)
        self.assertRegex(css, r"\.sem-js \.contato-sem-js\s*{[^}]*display:\s*inline-flex")
        self.assertIn("contato", [a.get("data-wa") for a in trecho("contato").todas("a")])
        self.assertIn("min-height: 44px", regra(css, ".chip span") or "")


# ---------------------------------------------------------------- Privacidade, Google, imagens e guia
class TestPrivacidade(unittest.TestCase):
    def test_pagina(self):
        p = analisar("privacidade.html")
        self.assertEqual(p.todas("html")[0].get("lang"), "pt-BR")
        self.assertEqual(len(p.todas("h1")), 1)
        self.assertEqual([sem_versao(a.get("href")) for a in p.todas("link") if a.get("rel") == "stylesheet"],
                         ["css/cores-e-fontes.css", "css/estilo.css"])
        self.assertIn("index.html", [a.get("href") for a in p.todas("a")])
        texto = p.texto_limpo
        for t in ("LGPD", "Quem é o responsável", "Os seus direitos", "só abre o WhatsApp", "GitHub", "Reforlar"):
            self.assertIn(t, texto)
        for velho in ("Upgrade Lab, de Brasília", "atendimento automático"):
            self.assertNotIn(velho, texto)

    def test_previa_tambem_fora_do_google(self):
        """Na prévia, a Política também fica fora do Google (sai no lançamento)."""
        robots = [a.get("content") for a in analisar("privacidade.html").todas("meta")
                  if a.get("name") == "robots"]
        self.assertEqual(robots, ["noindex"] if FASE == "previa" else [])


class TestArquivos(unittest.TestCase):
    URL = "https://marlon99henrique.github.io/reforlar/"
    def test_referencias_locais_existem(self):
        externos = ("http:", "https:", "#", "mailto:", "tel:")
        for pagina in SITE.glob("*.html"):
            for _, a in analisar(pagina.name).tags:
                for attr in ("href", "src"):
                    valor = a.get(attr)
                    if not valor or valor.startswith(externos):
                        continue
                    alvo = SITE / valor.split("#")[0].split("?")[0]
                    self.assertTrue(alvo.is_file(), f"{pagina.name}: {valor} não existe")
        for css in (SITE / "css").glob("*.css"):
            # Tira as imagens escritas dentro do próprio CSS (data:), que
            # podem ter url(...) dentro delas e não são arquivos.
            texto = re.sub(r"""url\(\s*(["'])data:.*?\1\s*\)""", "", css.read_text(encoding="utf-8"))
            for url in re.findall(r"url\(['\"]?([^'\")]+)['\"]?\)", texto):
                if url.startswith(("data:", "http")):
                    continue
                self.assertTrue((css.parent / sem_versao(url)).resolve().is_file(), f"{css.name}: {url}")

    def test_imagens_com_alt(self):
        for pagina in SITE.glob("*.html"):
            for img in analisar(pagina.name).todas("img"):
                self.assertIn("alt", img, f"{pagina.name}: {img}")

    def test_imagens_de_compartilhamento(self):
        self.assertEqual(tamanho_png(SITE / "img" / "og-image.png"), (1200, 630))
        self.assertEqual(tamanho_png(SITE / "img" / "apple-touch-icon.png"), (180, 180))
        self.assertLess((SITE / "img" / "og-image.png").stat().st_size, 300_000)

    def test_favicon(self):
        self.assertTrue(ET.parse(SITE / "img" / "favicon.svg").getroot().tag.endswith("svg"))
        self.assertNotIn("<text", ler("img/favicon.svg"), "favicon só com path, sem depender de fonte")

    def test_robots_sitemap(self):
        robots = ler("robots.txt")
        self.assertIn("Allow: /", robots)
        self.assertIn(f"Sitemap: {self.URL}sitemap.xml", robots)
        ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        urls = {u.text for u in ET.parse(SITE / "sitemap.xml").getroot().findall("s:url/s:loc", ns)}
        self.assertEqual(urls, {self.URL, self.URL + "privacidade.html"})


class TestLeiame(unittest.TestCase):
    def test_leiame(self):
        texto = (RAIZ / "LEIAME.md").read_text(encoding="utf-8")
        for secao in ("## Como o projeto está organizado", "## Como ver o site no seu computador",
                      "## Como rodar os testes", "## Como mudar o número ou as mensagens do WhatsApp",
                      "## Chaves liga/desliga", "## Como colocar o material do seu irmão",
                      "## Como mudar as demonstrações", "## Como publicar e como lançar",
                      "## O que ainda falta preencher", "## Avisos importantes"):
            self.assertIn(secao, texto)
        falta = texto.split("## O que ainda falta preencher", 1)[1].split("\n## ", 1)[0]
        for item in ("promessas", "orientações da elétrica", "região", "perguntas", "fotos", "opiniões", "CNPJ"):
            self.assertIn(item, falta)
        self.assertIn('FASE = "lancamento"', texto)

    def test_leiame_explica_como_publicar_de_novo(self):
        """Se a publicação falhar no GitHub (e não num teste), o dono precisa
        saber rodar de novo do jeito certo: "Re-run failed jobs" falha outra vez."""
        texto = (RAIZ / "LEIAME.md").read_text(encoding="utf-8")
        publicar = texto.split("## Como publicar e como lançar", 1)[1].split("\n## ", 1)[0]
        for t in ("Run workflow", "Re-run failed jobs"):
            self.assertIn(t, publicar)
