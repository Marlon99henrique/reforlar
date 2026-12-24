"""Gera os vídeos das cenas "quadro" e "sanca" (computação gráfica).

    python scripts/cenas/gerar.py teste PASTA     (3 quadros da elétrica, para olhar)
    python scripts/cenas/gerar.py tudo PASTA      (o vídeo da elétrica, em site/video/)
    python scripts/cenas/gerar.py montar PASTA    (o vídeo do gesso, com os quadros
                                                   que o gesso.py fez no Blender)

Precisa do playwright e do imageio-ffmpeg. PASTA guarda os quadros soltos.
"""
import base64
import http.server
import subprocess
import sys
import threading
import time
from functools import partial
from pathlib import Path

import imageio_ffmpeg
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[2]
QUADROS, L, A = 72, 1088, 612
PASSADAS = {"quadro": 20}


class Calado(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main(modo, pasta):
    pasta = Path(pasta)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), partial(Calado, directory=str(RAIZ)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    for cena in (sys.argv[3:] or PASSADAS):
        (pasta / cena).mkdir(parents=True, exist_ok=True)
        lista = [0, QUADROS // 2, QUADROS - 1] if modo == "teste" else list(range(QUADROS))
        # Se a placa de vídeo cair no meio, abre de novo e continua de onde parou
        for tentativa in range(12):
            faltam = [n for n in lista if not (pasta / cena / f"{n:03}.jpg").exists()]
            if not faltam:
                break
            try:
                desenhar(srv.server_port, cena, faltam, pasta)
            except Exception as erro:
                print("de novo:", str(erro)[:90], flush=True)
        if modo == "tudo":
            montar(cena, pasta)


def desenhar(porta, cena, faltam, pasta):
    with sync_playwright() as p:
        nav = p.chromium.launch(channel="chromium", args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"])
        pg = nav.new_page()
        pg.goto(f"http://127.0.0.1:{porta}/scripts/cenas/cenas.html")
        pg.evaluate(f"preparar({L},{A})")
        for n in faltam:
            t0 = time.time()
            url = pg.evaluate(f"quadro('{cena}',{n / (QUADROS - 1)},{PASSADAS[cena]})")
            (pasta / cena / f"{n:03}.jpg").write_bytes(base64.b64decode(url.split(",")[1]))
            print(cena, n, round(time.time() - t0, 1), "s", flush=True)
        nav.close()


def montar(cena, pasta):
    saida = RAIZ / "site" / "video"
    saida.mkdir(exist_ok=True)
    ff = [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error"]
    quadros = str(pasta / cena / "%03d.jpg")
    # -g 4: quase todo quadro é "inteiro", para o vídeo andar liso com a rolagem
    subprocess.run(ff + ["-framerate", "24", "-i", quadros, "-vf", "nlmeans=s=5:p=5:r=13,hqdn3d=1:1:3:3,scale=1280:720:flags=lanczos",
                         "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-g", "4", "-bf", "0",
                         "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", str(saida / f"{cena}.mp4")], check=True)
    # A foto parada (sem JavaScript, "reduzir movimento" e enquanto o vídeo carrega)
    subprocess.run(ff + ["-i", str(pasta / cena / f"{QUADROS - 1:03}.jpg"), "-vf", "nlmeans=s=6:p=5:r=13,scale=1280:720:flags=lanczos",
                         "-q:v", "4", str(saida / f"{cena}.jpg")], check=True)


def montar_gesso(pasta):
    """Os quadros do Blender já vêm limpos: é só juntar."""
    saida = RAIZ / "site" / "video"
    ff = [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error"]
    quadros = sorted((pasta / "sanca").glob("*.png"))
    subprocess.run(ff + ["-framerate", "24", "-i", str(pasta / "sanca" / "%03d.png"),
                         "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-g", "4", "-bf", "0", "-aq-mode", "3",
                         "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", str(saida / "sanca.mp4")], check=True)
    subprocess.run(ff + ["-i", str(quadros[-1]), "-q:v", "3", str(saida / "sanca.jpg")], check=True)


if sys.argv[1] == "montar":
    montar_gesso(Path(sys.argv[2]))
else:
    main(sys.argv[1], sys.argv[2])
