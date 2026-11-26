"""
generar_portadas.py — Portadas de las tarjetas del inicio y miniaturas de los videos.

Dashboard de los artículos de Finanzas I (Unidad II)
Autora: Colonio Yaringaño, Lucia Pamela · Código 2024200495A

Las portadas son gráficos sin texto dibujados con los mismos datos del dashboard
(public/data/*.json), con la paleta del sitio. Las miniaturas de los videos son
el último cuadro de cada MP4 (requiere ffmpeg).

Uso (después de exportar_datos.py y generar_videos.py):
    python scripts/generar_portadas.py
"""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap

RAIZ = Path(__file__).resolve().parents[1]
DATOS = RAIZ / "public" / "data"
PORTADAS = RAIZ / "public" / "assets" / "portadas"
VIDEOS = RAIZ / "public" / "videos"

CREMA, SUPERFICIE, LINEA = "#f7f5f1", "#fffdfa", "#e3ded7"
AZUL, BRONCE, TINTA_SUAVE = "#183d54", "#a4774c", "#6e6861"


def lienzo():
    fig = plt.figure(figsize=(6, 5.8), dpi=200, facecolor=SUPERFICIE)
    ax = fig.add_axes([0.05, 0.06, 0.9, 0.88], facecolor=SUPERFICIE)
    ax.set_axis_off()
    return fig, ax


def portada_articulo1() -> None:
    d = json.loads((DATOS / "articulo1.json").read_text(encoding="utf-8"))
    x = np.arange(len(d["fechas"]))
    fig, ax = lienzo()
    for serie in d["bancos"].values():
        y = np.array([np.nan if v is None else v for v in serie["apalancamiento"]])
        y[(y < 2) | (y > 16)] = np.nan      # meses atípicos de patrimonio casi nulo
        ax.plot(x, y, color=AZUL, alpha=0.22, lw=1.1)
    y = np.array(d["sistema"]["apalancamiento"], dtype=float)
    ax.fill_between(x, 3, y, color=BRONCE, alpha=0.10, lw=0)
    ax.plot(x, y, color=BRONCE, lw=4.5, solid_capstyle="round")
    ax.set_ylim(3, 15.5)
    ax.set_xlim(-2, len(x) + 1)
    fig.savefig(PORTADAS / "articulo1.png", facecolor=SUPERFICIE)
    plt.close(fig)


def portada_articulo2() -> None:
    d = json.loads((DATOS / "articulo2.json").read_text(encoding="utf-8"))
    matriz = np.array([[np.nan if v is None else v for v in s["excedente_capital"]] for s in d["bancos"].values()])
    mapa = LinearSegmentedColormap.from_list("excedente", ["#a4493d", "#efe6da", "#9fb6c4", AZUL])
    fig, ax = lienzo()
    ax.imshow(np.clip(matriz, -4, 18), aspect="auto", cmap=mapa, vmin=-4, vmax=18, interpolation="nearest")
    for i in range(1, matriz.shape[0]):
        ax.axhline(i - 0.5, color=SUPERFICIE, lw=2.2)
    fig.savefig(PORTADAS / "articulo2.png", facecolor=SUPERFICIE)
    plt.close(fig)


def miniaturas() -> list[Path]:
    salidas = []
    for video in sorted(VIDEOS.glob("*.mp4")):
        destino = VIDEOS / "miniaturas" / (video.stem + ".jpg")
        destino.parent.mkdir(exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-sseof", "-0.5", "-i", str(video), "-frames:v", "1",
                        "-vf", "scale=960:-1", "-q:v", "3", str(destino)], check=True)
        salidas.append(destino)
    return salidas


def portada_videos(fotos: list[Path]) -> None:
    from PIL import Image, ImageOps
    lado, margen = 1200, 26
    hoja = Image.new("RGB", (lado, int(lado * 5.8 / 6)), SUPERFICIE)
    ancho = (lado - 3 * margen) // 2
    alto = (hoja.height - 4 * margen) // 3
    for k, foto in enumerate(fotos[:6]):
        img = ImageOps.fit(Image.open(foto).convert("RGB"), (ancho, alto), centering=(0.3, 0.5))
        fila, col = divmod(k, 2)
        hoja.paste(img, (margen + col * (ancho + margen), margen + fila * (alto + margen)))
    hoja.save(PORTADAS / "videos.png")


def main() -> None:
    PORTADAS.mkdir(parents=True, exist_ok=True)
    portada_articulo1()
    portada_articulo2()
    portada_videos(miniaturas())
    for ruta in sorted(PORTADAS.glob("*.png")):
        print(ruta.relative_to(RAIZ))


if __name__ == "__main__":
    main()
