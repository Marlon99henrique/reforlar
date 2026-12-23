"""Prepara um vídeo seu para as cenas "de perto" do site.

    python scripts/preparar_video.py meu-video.mp4 sanca
    python scripts/preparar_video.py meu-video.mp4 quadro

Corta em 6 segundos, tira o som, ajusta para 1280 x 720 e cria a foto parada
(o último momento do vídeo). Precisa de: python -m pip install --user imageio-ffmpeg
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import imageio_ffmpeg

if len(sys.argv) != 3 or sys.argv[2] not in ("sanca", "quadro"):
    sys.exit(__doc__)
origem, nome = sys.argv[1:]
pasta = Path(__file__).resolve().parents[1] / "site" / "video"
ff = [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error"]
with tempfile.TemporaryDirectory() as tmp:
    novo, foto = Path(tmp) / "v.mp4", Path(tmp) / "f.jpg"
    subprocess.run(ff + ["-i", origem, "-t", "6", "-an", "-r", "24", "-vf",
                         "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720",
                         "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-g", "4", "-bf", "0",
                         "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(novo)], check=True)
    subprocess.run(ff + ["-sseof", "-0.2", "-i", str(novo), "-frames:v", "1", "-q:v", "4", str(foto)], check=True)
    (pasta / f"{nome}.mp4").write_bytes(novo.read_bytes())
    (pasta / f"{nome}.jpg").write_bytes(foto.read_bytes())
mb = (pasta / f"{nome}.mp4").stat().st_size / 1e6
print(f"Pronto: site/video/{nome}.mp4 ({mb:.1f} MB)" + (". Pesado: use um vídeo mais curto." if mb > 4 else ""))
