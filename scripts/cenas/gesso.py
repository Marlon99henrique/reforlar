"""A cena do gesso (site/video/sanca.mp4), feita no Blender (gratuito).

A história: as placas encaixam uma a uma, a massa cobre emendas e
parafusos, e a luz corre pela sanca até o canto.

    blender -b -P scripts/cenas/gesso.py -- PASTA todos          (todos os quadros)
    blender -b -P scripts/cenas/gesso.py -- PASTA 0,45,89 0.5 48 (teste: quadros, tamanho, qualidade)

Depois:  python scripts/cenas/gerar.py montar PASTA
Se parar no meio, rode de novo: ele continua de onde parou.
Medidas em metros. O canto da sala fica em (0, 0) e a sala cresce para x e y.
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

QUADROS = 90
args = sys.argv[sys.argv.index("--") + 1:]
PASTA = Path(args[0])
LISTA = list(range(QUADROS)) if args[1] == "todos" else [int(n) for n in args[1].split(",")]
ESCALA = float(args[2]) if len(args) > 2 else 1.0
AMOSTRAS = int(args[3]) if len(args) > 3 else 40

LONGE = 5.2          # até onde o teto vai
Z1, Z2, Z3 = 2.50, 2.64, 2.86     # forro baixo, degrau do meio, teto de cima
B1, B2 = 0.62, 0.98               # onde termina cada degrau

random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene


def suave(a, b, x):
    x = min(1, max(0, (x - a) / (b - a)))
    return x * x * (3 - 2 * x)


# ---------------------------------------------------------------- materiais
def material(nome):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links


def simples(nome, cor, aspero=.6, metal=0.0):
    m, n, _ = material(nome)
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = aspero
    b.inputs["Metallic"].default_value = metal
    return m


def conta(n, l, op, a, b=None, c=None):
    """Um nó de conta. a, b e c podem ser número ou saída de outro nó."""
    no = n.new("ShaderNodeMath")
    no.operation = op
    for i, v in enumerate((a, b, c)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            no.inputs[i].default_value = v
        else:
            l.new(v, no.inputs[i])
    return no.outputs[0]


def caminho(n, l):
    """Distância ao longo da sanca: 0 na ponta esquerda, cresce até o canto e
    segue pela direita. Vira a "régua" da massa e da luz."""
    geo = n.new("ShaderNodeNewGeometry")
    sep = n.new("ShaderNodeSeparateXYZ")
    l.new(geo.outputs["Position"], sep.inputs[0])
    x, y = sep.outputs[0], sep.outputs[1]
    return geo, conta(n, l, "SUBTRACT", y, x)      # -LONGE (esquerda) a +LONGE (direita)


def ruido(n, l, geo, escala, detalhe=3):
    r = n.new("ShaderNodeTexNoise")
    r.inputs["Scale"].default_value = escala
    r.inputs["Detail"].default_value = detalhe
    l.new(geo.outputs["Position"], r.inputs["Vector"])
    return r.outputs["Fac"]


FRENTES = {}         # nós que mudam a cada quadro


def gesso_pronto(nome, recorte):
    """Gesso pintado. Com recorte=True só existe onde a massa já passou."""
    m, n, l = material(nome)
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (.80, .765, .70, 1)
    b.inputs["Roughness"].default_value = .62
    geo, s = caminho(n, l)
    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .10
    bump.inputs["Distance"].default_value = .002
    altura = ruido(n, l, geo, 160, 4)
    l.new(bump.outputs[0], b.inputs["Normal"])
    if not recorte:
        l.new(altura, bump.inputs["Height"])
        return m
    frente = n.new("ShaderNodeValue")
    FRENTES.setdefault("massa", []).append(frente)
    onda = conta(n, l, "MULTIPLY", conta(n, l, "SUBTRACT", ruido(n, l, geo, 4.5, 2), .5), .55)
    falta = conta(n, l, "SUBTRACT", conta(n, l, "ADD", frente.outputs[0], onda), s)
    # borda da massa ainda molhada: mais grossa e com brilho
    beira = n.new("ShaderNodeMapRange")
    beira.inputs["From Max"].default_value = .10
    l.new(falta, beira.inputs["Value"])
    l.new(conta(n, l, "ADD", conta(n, l, "MULTIPLY", beira.outputs[0], 1.2), conta(n, l, "MULTIPLY", altura, .25)), bump.inputs["Height"])
    molhado = n.new("ShaderNodeMapRange")
    molhado.inputs["From Max"].default_value = .9
    molhado.inputs["To Min"].default_value = .30
    molhado.inputs["To Max"].default_value = .62
    l.new(falta, molhado.inputs["Value"])
    l.new(molhado.outputs[0], b.inputs["Roughness"])
    vazio = n.new("ShaderNodeBsdfTransparent")
    mistura = n.new("ShaderNodeMixShader")
    l.new(conta(n, l, "GREATER_THAN", falta, 0.0), mistura.inputs[0])
    l.new(vazio.outputs[0], mistura.inputs[1])
    l.new(b.outputs[0], mistura.inputs[2])
    l.new(mistura.outputs[0], n["Material Output"].inputs["Surface"])
    return m


def luz_que_corre(nome, cor, forca):
    m, n, l = material(nome)
    n.remove(n["Principled BSDF"])
    _, s = caminho(n, l)
    frente = n.new("ShaderNodeValue")
    FRENTES.setdefault(nome, []).append(frente)
    acesa = n.new("ShaderNodeMapRange")
    acesa.inputs["From Max"].default_value = .55
    l.new(conta(n, l, "SUBTRACT", frente.outputs[0], s), acesa.inputs["Value"])
    e = n.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*cor, 1)
    l.new(conta(n, l, "MULTIPLY", acesa.outputs[0], forca), e.inputs["Strength"])
    l.new(e.outputs[0], n["Material Output"].inputs["Surface"])
    return m


PRONTO = gesso_pronto("gesso pronto", False)
MASSA = gesso_pronto("massa", True)
PLACA = simples("placa", (.50, .485, .45), .85)
PARAFUSO = simples("parafuso", (.10, .10, .10), .35, .9)
METAL = simples("perfil de metal", (.62, .63, .64), .34, 1.0)
PAREDE = simples("parede", (.29, .22, .155), .8)
ESCURO = simples("vao", (.03, .028, .026), .9)
ARO = simples("aro do spot", (.72, .69, .63), .4)
QUENTE = (1.0, .64, .20)
FITA1 = luz_que_corre("fita1", QUENTE, 12)
FITA2 = luz_que_corre("fita2", QUENTE, 7)


# ---------------------------------------------------------------- formas
def objeto(nome, verts, faces, mat, quina=0.0, liso=False):
    me = bpy.data.meshes.new(nome)
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    ob = bpy.data.objects.new(nome, me)
    cena.collection.objects.link(ob)
    if quina:
        mod = ob.modifiers.new("quina", "BEVEL")
        mod.width = quina
        mod.segments = 3
        mod.limit_method = "ANGLE"
    if liso:
        for p in me.polygons:
            p.use_smooth = True
    return ob


def caixa(nome, a, b, mat, quina=0.0):
    c = [(a[i] + b[i]) / 2 for i in range(3)]
    h = [abs(b[i] - a[i]) / 2 for i in range(3)]
    v = [(sx * h[0], sy * h[1], sz * h[2]) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    ob = objeto(nome, v, f, mat, quina)
    ob.location = c
    return ob


def faixa_em_l(nome, perfil, mat, quina=.0025):
    """Leva um perfil (distância da parede, altura) pelo L da sala, com a
    quina em meia-esquadria."""
    v, f, k = [], [], len(perfil)
    for d, z in perfil:
        v += [(d, LONGE, z), (d, d, z), (LONGE, d, z)]
    for i in range(k):
        j = (i + 1) % k
        for t in (0, 1):
            f.append((i * 3 + t, i * 3 + t + 1, j * 3 + t + 1, j * 3 + t))
    ob = objeto(nome, v, f, mat, quina)
    ob.data.validate()
    # Normais para fora
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def redondo(nome, r1, r2, z1, z2, mat, centro, lados=64):
    v, f = [], []
    for r, z in ((r1, z1), (r2, z2)):
        v += [(math.cos(a) * r, math.sin(a) * r, z) for a in (i * math.tau / lados for i in range(lados))]
    f = [(i, (i + 1) % lados, lados + (i + 1) % lados, lados + i) for i in range(lados)]
    ob = objeto(nome, v, f, mat, liso=True)
    ob.location = centro
    return ob


def disco(nome, r, z, mat, centro, lados=48):
    v = [(math.cos(i * math.tau / lados) * r, math.sin(i * math.tau / lados) * r, z) for i in range(lados)]
    ob = objeto(nome, v, [tuple(range(lados))], mat)
    ob.location = centro
    return ob


# ---- paredes, chão e teto de cima
caixa("parede esquerda", (-.1, -.1, -.1), (0, LONGE, 3), PAREDE)
caixa("parede do fundo", (-.1, -.1, -.1), (LONGE, 0, 3), PAREDE)
caixa("chao", (-.1, -.1, -.2), (LONGE, LONGE, 0), simples("chao", (.16, .11, .075), .5))
caixa("teto de cima", (0, 0, Z3), (LONGE, LONGE, Z3 + .1), PRONTO)

# ---- os dois degraus da sanca, com a aba que esconde a fita de luz
E = .0125                                        # grossura da placa
ABA = .055
faixa_em_l("aba do forro", [(B1 - .022, Z1 - .006), (B1, Z1 - .006), (B1, Z1 + ABA), (B1 - .022, Z1 + ABA)], PRONTO, .003)
faixa_em_l("friso", [(B1 - .060, Z1 - .006), (B1 - .034, Z1 - .006), (B1 - .034, Z1 + .010), (B1 - .060, Z1 + .010)], PRONTO, .002)
faixa_em_l("degrau do meio", [(B1 - .31, Z2), (B2, Z2), (B2, Z2 + ABA), (B2 - .022, Z2 + ABA), (B2 - .022, Z2 + E), (B1 - .31, Z2 + E)], PRONTO, .003)
faixa_em_l("costas de baixo", [(B1 - .27, Z1 + .02), (B1 - .26, Z1 + .02), (B1 - .26, Z2 + .02), (B1 - .27, Z2 + .02)], PRONTO, 0)
faixa_em_l("costas de cima", [(B2 - .25, Z2 + .006), (B2 - .24, Z2 + .006), (B2 - .24, Z3), (B2 - .25, Z3)], PRONTO, 0)
faixa_em_l("fita de baixo", [(B1 - .060, Z1 + .030), (B1 - .040, Z1 + .030), (B1 - .040, Z1 + .033), (B1 - .060, Z1 + .033)], FITA1, 0)
faixa_em_l("fita de cima", [(B2 - .060, Z2 + .030), (B2 - .040, Z2 + .030), (B2 - .040, Z2 + .033), (B2 - .060, Z2 + .033)], FITA2, 0)

# ---- a estrutura de metal, que se vê antes das placas
for d in (.05, .30, .54):
    faixa_em_l(f"perfil {d}", [(d, Z1 + .016), (d + .045, Z1 + .016), (d + .045, Z1 + .019), (d + .003, Z1 + .019), (d + .003, Z1 + .045), (d, Z1 + .045)], METAL, 0)
for k in range(9):
    p = .72 + k * .5
    caixa(f"travessa y {k}", (.02, p, Z1 + .020), (B1 - .04, p + .040, Z1 + .023), METAL)
    caixa(f"travessa x {k}", (p, .02, Z1 + .020), (p + .040, B1 - .04, Z1 + .023), METAL)
faixa_em_l("vao escuro", [(0, Z1 + .10), (B1 - .27, Z1 + .10), (B1 - .27, Z1 + .11), (0, Z1 + .11)], ESCURO, 0)

# ---- as placas: 4 na esquerda, a do canto e 4 na direita
SPOTS = [(.31, 3.10), (.31, 1.90), (.31, .31), (1.90, .31), (3.10, .31)]
LARGO = B1 - .066
cortes = [LARGO, 1.30, 2.50, 3.70, 4.90]
FRESTA = .0035
placas = []
for i in range(3, -1, -1):
    placas.append(((0.004, cortes[i] + FRESTA), (LARGO, cortes[i + 1] - FRESTA)))
placas.append(((.004, .004), (LARGO, LARGO - FRESTA)))
for i in range(4):
    placas.append(((cortes[i] + FRESTA, .004), (cortes[i + 1] - FRESTA, LARGO)))
placas.reverse()                                 # da esquerda para a direita da tela
moveis = []
for i, (a, b) in enumerate(placas):
    ob = caixa(f"placa {i}", (*a, Z1), (*b, Z1 + E), PLACA, .003)
    grupo = [ob]
    nx, ny = max(2, round((b[0] - a[0]) / .24)), max(2, round((b[1] - a[1]) / .24))
    for ix in range(nx + 1):
        for iy in range(ny + 1):
            if 0 < ix < nx and 0 < iy < ny:
                continue
            x = a[0] + .028 + (b[0] - a[0] - .056) * ix / nx
            y = a[1] + .028 + (b[1] - a[1] - .056) * iy / ny
            grupo.append(disco("parafuso", .0055, -.0006, PARAFUSO, (x, y, Z1), 20))
    # furos dos spots: um disco escuro na placa, até o spot entrar
    for sx, sy in SPOTS:
        if a[0] < sx < b[0] and a[1] < sy < b[1]:
            grupo.append(disco("furo", .044, -.0008, ESCURO, (sx, sy, Z1)))
    moveis.append([(o, o.location.copy()) for o in grupo])

# ---- a massa: uma pele fina, com os furos dos spots
v, f = [], []
G = .02                                          # malha
def dentro(x, y):
    return (x < B1 - .061 or y < B1 - .061)
indice = {}
def ponto(x, y):
    chave = (round(x, 4), round(y, 4))
    if chave not in indice:
        indice[chave] = len(v)
        v.append((x, y, Z1 - .0022))
    return indice[chave]
LIM = B1 - .061
def tabela(ate):
    return [LIM * i / 12 for i in range(12)] + [LIM + (ate - LIM) * i / 40 for i in range(41)]
eixo = tabela(4.95)
for i in range(len(eixo) - 1):
    for j in range(len(eixo) - 1):
        if eixo[i] >= LIM - 1e-6 and eixo[j] >= LIM - 1e-6:
            continue
        f.append((ponto(eixo[i], eixo[j]), ponto(eixo[i], eixo[j + 1]), ponto(eixo[i + 1], eixo[j + 1]), ponto(eixo[i + 1], eixo[j])))
objeto("massa", v, f, MASSA)

# ---- spots: aro, cone escuro e lâmpada
lampadas = []
for k, (x, y) in enumerate(SPOTS):
    m, n, l = material(f"lampada {k}")
    n.remove(n["Principled BSDF"])
    e = n.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (1, .74, .46, 1)
    l.new(e.outputs[0], n["Material Output"].inputs["Surface"])
    pecas = [redondo("aro", .054, .050, -.0028, -.0075, ARO, (x, y, Z1)), redondo("aro2", .050, .043, -.0075, -.0070, ARO, (x, y, Z1)),
             redondo("cone", .043, .030, -.0070, -.0030, ESCURO, (x, y, Z1)), disco("lampada", .031, -.0032, m, (x, y, Z1))]
    dado = bpy.data.lights.new(f"facho {k}", "SPOT")
    dado.spot_size, dado.spot_blend, dado.shadow_soft_size, dado.color = math.radians(74), .85, .03, (1, .72, .44)
    facho = bpy.data.objects.new(f"facho {k}", dado)
    facho.location = (x, y, Z1 - .02)
    cena.collection.objects.link(facho)
    lampadas.append((e, dado, [(o, o.location.copy()) for o in pecas], y - x))


# ---------------------------------------------------------------- luz da obra e câmera
def area(nome, de, para, tamanho, cor):
    d = bpy.data.lights.new(nome, "AREA")
    d.size, d.color = tamanho, cor
    o = bpy.data.objects.new(nome, d)
    o.location = de
    o.rotation_euler = (Vector(para) - Vector(de)).to_track_quat("-Z", "Y").to_euler()
    cena.collection.objects.link(o)
    return d


OBRA = area("luz da obra", (4.3, 1.1, 1.15), (.5, .8, 2.5), .55, (.93, .95, 1.0))      # rasante: mostra emenda e parafuso
CHEIA = area("luz macia", (2.6, 4.4, .7), (.6, .6, 2.6), 2.4, (1.0, .84, .66))
mundo = bpy.data.worlds.new("mundo")
cena.world = mundo
mundo.use_nodes = True
FUNDO = mundo.node_tree.nodes["Background"]
FUNDO.inputs[0].default_value = (.9, .82, .72, 1)

cam_dado = bpy.data.cameras.new("camera")
cam = bpy.data.objects.new("camera", cam_dado)
cena.collection.objects.link(cam)
cena.camera = cam
cam_dado.lens = 30
cam_dado.dof.use_dof = True
cam_dado.dof.aperture_fstop = 2.0


def momento(t):
    """Põe tudo no lugar para o momento t (0 a 1)."""
    e = suave(0, 1, t)
    de = Vector((1.98, 1.72, 1.62)).lerp(Vector((2.42, 2.30, 1.30)), e)
    para = Vector((.86, .30, 2.47)).lerp(Vector((.98, .42, 2.41)), e)
    cam.location = de
    cam.rotation_euler = (para - de).to_track_quat("-Z", "Y").to_euler()
    cam_dado.dof.focus_distance = (Vector((.55, .75, 2.5)) - de).length
    # 1. as placas sobem e encaixam, uma depois da outra
    for i, grupo in enumerate(moveis):
        ini = -.10 + i * .045
        k = 1 - suave(ini, ini + .13, t)
        for o, casa in grupo:
            o.location = casa + Vector((0, 0, -.34 * k))
            o.hide_render = k > .995
    # 2. a massa passa por cima
    massa = -5.6 + 11.6 * suave(.30, .66, t) if t > .30 else -9
    for no in FRENTES["massa"]:
        no.outputs[0].default_value = massa
    # 3. a luz corre: primeiro embaixo, depois em cima
    for nome, a, b in (("fita1", .54, .86), ("fita2", .64, .96)):
        for no in FRENTES[nome]:
            no.outputs[0].default_value = -4.4 + 9.6 * suave(a, b, t)
    # 4. os spots entram com a massa e acendem com a luz
    for emissao, facho, pecas, s in lampadas:
        entra = suave(0, .5, (massa - s - .25))
        for o, casa in pecas:
            o.location = casa + Vector((0, 0, -.05 * (1 - entra)))
            o.hide_render = entra <= 0
        liga = suave(.70, .80, t - s * .022)
        emissao.inputs["Strength"].default_value = .02 + 9 * liga
        facho.energy = 42 * liga
    fim = suave(.52, .90, t)
    OBRA.energy = 46 * (1 - fim) + 1.5
    CHEIA.energy = 8 * (1 - fim) + 34 * fim
    FUNDO.inputs[1].default_value = .03 * (1 - fim) + .02 + .13 * fim


# ---------------------------------------------------------------- desenho
cena.render.engine = "CYCLES"
c = cena.cycles
c.device = "CPU"
c.samples = AMOSTRAS
c.use_adaptive_sampling = True
c.adaptive_threshold = .04
c.max_bounces = 7
c.diffuse_bounces = 5
c.transparent_max_bounces = 6
c.sample_clamp_indirect = 4
c.caustics_reflective = c.caustics_refractive = False
c.use_denoising = True
c.denoiser = "OPENIMAGEDENOISE"
cena.render.use_persistent_data = True
cena.render.threads_mode = "FIXED"
cena.render.threads = 24                         # deixa folga para o computador
cena.render.resolution_x, cena.render.resolution_y = 1440, 810
cena.render.resolution_percentage = int(100 * ESCALA)
cena.view_settings.view_transform = "AgX"
cena.view_settings.look = "AgX - Medium High Contrast"
cena.view_settings.exposure = .55
cena.render.image_settings.file_format = "PNG"

(PASTA / "sanca").mkdir(parents=True, exist_ok=True)
for q in LISTA:
    arquivo = PASTA / "sanca" / f"{q:03}.png"
    if arquivo.exists():
        continue
    momento(q / (QUADROS - 1))
    cena.render.filepath = str(arquivo)
    bpy.ops.render.render(write_still=True)
    print("QUADRO", q, flush=True)
