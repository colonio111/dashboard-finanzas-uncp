"""
generar_videos.py — Figuras animadas (MP4) del Módulo 3 del dashboard.

Dashboard de los artículos de Finanzas I (Unidad II): Artículo I (Tema 85) y Artículo II
Autora: Colonio Yaringaño, Lucia Pamela · Código 2024200495A
Finanzas I (055D) · Facultad de Economía · UNCP · Unidad II · 2026-II

Cada video anima una figura de los artículos con los mismos datos que producen
sus scripts de análisis. Las carpetas de ambos artículos se leen SOLO en modo
lectura; los videos se guardan en public/videos/ de este repositorio. No se
calcula ningún resultado nuevo: la animación muestra cómo se construye cada
figura en el tiempo.

Se espera esta disposición de carpetas (todas dentro de Documentos):
    COLONIO_YARINGANO_LUCIA_PAMELA_UNIDAD-II/        Artículo I
    COLONIO_YARINGANO_LUCIA_PAMELA_ARTICULO-II/      Artículo II
    COLONIO_YARINGANO_LUCIA_PAMELA_DASHBOARD/        este repositorio
Si están en otro lugar, se indican con las variables ARTICULO1 y ARTICULO2.

El estilo replica la paleta del dashboard: fondo crema, tinta casi negra,
acento bronce y azul profundo para la serie principal.

Uso:
    python scripts/generar_videos.py            genera los seis videos
    python scripts/generar_videos.py capital    genera solo el video indicado

Requiere ffmpeg en el PATH (https://ffmpeg.org/download.html).
"""
from __future__ import annotations

import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.animation import FFMpegWriter
from matplotlib.patches import FancyBboxPatch

import os

RAIZ = Path(__file__).resolve().parents[1]
N3_ART2 = "N3_Base_de_datos_y_codigo_COLONIO_YARINGANO_LUCIA_PAMELA"


def carpeta_articulo2() -> Path:
    if os.environ.get("ARTICULO2"):
        return Path(os.environ["ARTICULO2"])
    return RAIZ.parent / "COLONIO_YARINGANO_LUCIA_PAMELA_ARTICULO-II"


SALIDAS = carpeta_articulo2() / N3_ART2 / "salidas"
DATOS_ART2 = carpeta_articulo2() / N3_ART2 / "datos_procesados"
VIDEOS = RAIZ / "public" / "videos"

# ---------------------------------------------------------------------------
# Paleta del dashboard
# ---------------------------------------------------------------------------
CREMA = "#f7f5f1"
SUPERFICIE = "#fffdfa"
TINTA = "#262522"
TINTA_SUAVE = "#6e6861"
LINEA = "#e3ded7"
BRONCE = "#a4774c"
BRONCE_OSCURO = "#775533"
AZUL = "#183d54"
AZUL_SUAVE = "#c9d6de"
AZUL_MEDIO = "#6f8fa3"
ROJO = "#a4493d"

FPS = 30
ANCHO, ALTO, DPI = 16, 9, 120          # 1920 × 1080 px
FIRMA = "Lucia Pamela Colonio Yaringaño  ·  Finanzas I (055D)  ·  UNCP  ·  2026-II"


def estilo() -> None:
    plt.rcParams.update({
        "font.family": ["Inter", "DM Sans", "DejaVu Sans"],
        "font.size": 15,
        "axes.facecolor": SUPERFICIE, "figure.facecolor": CREMA,
        "axes.edgecolor": LINEA, "axes.linewidth": 1.0,
        "axes.spines.top": False, "axes.spines.right": False,
        "axes.grid": True, "grid.color": LINEA, "grid.linewidth": 0.8,
        "xtick.color": TINTA_SUAVE, "ytick.color": TINTA_SUAVE,
        "xtick.labelsize": 13, "ytick.labelsize": 13,
        "text.color": TINTA, "axes.labelcolor": TINTA_SUAVE,
    })


def coma(x: float, d: int = 2) -> str:
    return f"{x:,.{d}f}".replace(",", "X").replace(".", ",").replace("X", " ").replace("-", "−")


def lienzo(etiqueta: str, titulo: str, subtitulo: str, fuente: str):
    """Fondo, encabezado editorial, pie y barra de avance comunes a todos los videos."""
    fig = plt.figure(figsize=(ANCHO, ALTO), dpi=DPI)
    fig.text(0.045, 0.925, etiqueta.upper(), fontsize=13, color=BRONCE, weight="bold")
    fig.text(0.045, 0.865, titulo, fontsize=31, color=TINTA, family=["Lora", "DejaVu Serif"])
    fig.text(0.045, 0.825, subtitulo, fontsize=15, color=TINTA_SUAVE)
    fig.add_artist(plt.Line2D([0.045, 0.955], [0.06, 0.06], color=LINEA, lw=1))
    fig.text(0.045, 0.03, fuente, fontsize=11.5, color=TINTA_SUAVE)
    fig.text(0.955, 0.03, FIRMA, fontsize=11.5, color=TINTA_SUAVE, ha="right")
    # Barra de avance discreta bajo el encabezado
    fig.add_artist(plt.Line2D([0.045, 0.955], [0.795, 0.795], color=LINEA, lw=3, solid_capstyle="round"))
    avance = plt.Line2D([0.045, 0.045], [0.795, 0.795], color=BRONCE, lw=3, solid_capstyle="round")
    fig.add_artist(avance)
    return fig, avance


def tarjeta(fig, x, y, w, h, rotulo, color=TINTA):
    """Tarjeta de cifra; devuelve el texto del valor para actualizarlo en cada cuadro."""
    fig.add_artist(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=0.012",
                                  transform=fig.transFigure, fc=SUPERFICIE, ec=LINEA, lw=1.2))
    fig.text(x + 0.018, y + h - 0.045, rotulo.upper().replace("Β", "β"), fontsize=11.5, color=TINTA_SUAVE, weight="bold")
    return fig.text(x + 0.018, y + 0.03, "", fontsize=34, color=color, weight="bold")


def suavizar(t: float) -> float:
    """Curva de aceleración suave (ease-in-out) para los movimientos."""
    return 0.5 - 0.5 * np.cos(np.pi * np.clip(t, 0, 1))


def grabar(fig, nombre: str, cuadro, total: int) -> Path:
    """Escribe el MP4 (H.264, 30 fps) llamando a cuadro(k) para cada cuadro."""
    VIDEOS.mkdir(parents=True, exist_ok=True)
    salida = VIDEOS / nombre
    escritor = FFMpegWriter(fps=FPS, codec="libx264", bitrate=6000,
                            extra_args=["-pix_fmt", "yuv420p", "-preset", "veryfast"])
    with escritor.saving(fig, str(salida), DPI):
        for k in range(total):
            cuadro(k)
            escritor.grab_frame(facecolor=CREMA)
    plt.close(fig)
    return salida


MESES = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "set.", "oct.", "nov.", "dic."]


def nombre_mes(t: pd.Timestamp) -> str:
    return f"{MESES[t.month - 1]} {t.year}"


def ejes_fechas(ax, paso: int = 1) -> None:
    import matplotlib.dates as mdates
    ax.xaxis.set_major_locator(mdates.YearLocator(paso))
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%Y"))


# ---------------------------------------------------------------------------
# Video 1 · El mínimo que se movió (Figura 3 del Artículo II, panel A)
# ---------------------------------------------------------------------------
def video_capital() -> Path:
    s = pd.read_csv(SALIDAS / "serie_sistema.csv")
    s["t"] = pd.to_datetime(s["fecha"])
    n = len(s)
    hitos = {
        "2020-04": "Pandemia y Reactiva Perú",
        "2021-04": "D. U. 037-2021: el límite baja a 8 %",
        "2023-01": "Nuevos ponderadores de Basilea III",
        "2023-04": "Primer escalón del alza: 9 %",
        "2024-09": "9,5 %, tras dos postergaciones",
        "2025-03": "El límite vuelve a 10 %",
    }

    fig, avance = lienzo(
        "Artículo II · Figura animada 1",
        "El mínimo de capital se movió; la banca nunca se acercó a él",
        "Ratio de capital global del sistema frente al límite global vigente, 2016–2025 (% de los APR)",
        "Fuente: SBS (reporte B-2402) y normas del límite global · sistema = suma de los 15 bancos",
    )
    ax = fig.add_axes([0.065, 0.13, 0.62, 0.62])
    ax.set_xlim(s["t"].iloc[0], s["t"].iloc[-1] + pd.offsets.MonthEnd(2))
    ax.set_ylim(0, 21)
    ax.set_yticks(range(0, 21, 4))
    import matplotlib.dates as mdates
    ax.xaxis.set_major_locator(mdates.YearLocator(1))
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%Y"))

    linea_rcg, = ax.plot([], [], color=AZUL, lw=3, zorder=4)
    linea_lim, = ax.step([], [], where="post", color=BRONCE, lw=3, zorder=4)
    punto, = ax.plot([], [], "o", ms=11, color=AZUL, mec=SUPERFICIE, mew=2.5, zorder=5)
    relleno = [None]
    ax.text(0.01, 0.97, "—  Ratio de capital global", transform=ax.transAxes, color=AZUL, fontsize=14, weight="bold", va="top")
    ax.text(0.01, 0.91, "—  Límite global (mínimo legal)", transform=ax.transAxes, color=BRONCE, fontsize=14, weight="bold", va="top")
    ax.text(0.01, 0.85, "■  Excedente de capital", transform=ax.transAxes, color=AZUL_MEDIO, fontsize=14, weight="bold", va="top")

    v_mes = tarjeta(fig, 0.72, 0.60, 0.235, 0.145, "Mes")
    v_rcg = tarjeta(fig, 0.72, 0.44, 0.235, 0.145, "Ratio de capital global", AZUL)
    v_lim = tarjeta(fig, 0.72, 0.28, 0.235, 0.145, "Límite global vigente", BRONCE_OSCURO)
    v_exc = tarjeta(fig, 0.72, 0.12, 0.235, 0.145, "Excedente sobre el mínimo", TINTA)
    nota = fig.text(0.72, 0.095, "", fontsize=13, color=BRONCE_OSCURO, weight="bold", va="top")
    marcas = []
    rotulo_hito = ax.text(0, 20.3, "", fontsize=13, color=BRONCE_OSCURO, va="top", weight="bold",
                          bbox=dict(fc=SUPERFICIE, ec=LINEA, boxstyle="round,pad=0.35"), zorder=6)

    meses = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "set.", "oct.", "nov.", "dic."]
    cuadros_dibujo, cuadros_final = 14 * FPS, 4 * FPS

    def cuadro(k: int):
        p = suavizar(k / cuadros_dibujo) if k < cuadros_dibujo else 1.0
        i = max(1, int(round(p * (n - 1))) + 1)
        d = s.iloc[:i]
        linea_rcg.set_data(d["t"], d["ratio_capital_global"])
        linea_lim.set_data(d["t"], d["limite_global"])
        punto.set_data([d["t"].iloc[-1]], [d["ratio_capital_global"].iloc[-1]])
        if relleno[0] is not None:
            relleno[0].remove()
        relleno[0] = ax.fill_between(d["t"], d["limite_global"], d["ratio_capital_global"],
                                     step="post", color=AZUL_SUAVE, alpha=0.55, lw=0, zorder=2)
        u = d.iloc[-1]
        v_mes.set_text(f"{meses[u['t'].month - 1]} {u['t'].year}")
        v_rcg.set_text(f"{coma(u['ratio_capital_global'])} %")
        v_lim.set_text(f"{coma(u['limite_global'], 1)} %")
        v_exc.set_text(f"{coma(u['excedente_sistema'])} p. p.")
        for fecha, texto in hitos.items():
            if fecha <= u["fecha"] and fecha not in marcas:
                marcas.append(fecha)
                t0 = pd.Timestamp(fecha)
                ax.axvline(t0, color=TINTA_SUAVE, lw=1, ls=(0, (2, 3)), zorder=1)
                # Solo el hito más reciente lleva rótulo, para que los textos no se encimen
                derecha = t0 > pd.Timestamp("2022-06-01")
                rotulo_hito.set_position((t0 + pd.Timedelta(days=-25 if derecha else 25), 20.3))
                rotulo_hito.set_ha("right" if derecha else "left")
                rotulo_hito.set_text(texto)
        if k >= cuadros_dibujo:
            nota.set_text("Excedente: de 3,9 a 8,6 p. p. en la década")
            rotulo_hito.set_text("")
        avance.set_xdata([0.045, 0.045 + 0.91 * min(1.0, k / cuadros_dibujo)])
        return []

    VIDEOS.mkdir(parents=True, exist_ok=True)
    salida = VIDEOS / "video_01_capital_y_limite.mp4"
    escritor = FFMpegWriter(fps=FPS, codec="libx264", bitrate=6000,
                            extra_args=["-pix_fmt", "yuv420p", "-preset", "veryfast"])
    with escritor.saving(fig, str(salida), DPI):
        for k in range(cuadros_dibujo + cuadros_final):
            cuadro(k)
            escritor.grab_frame(facecolor=CREMA)
    plt.close(fig)
    return salida


# ---------------------------------------------------------------------------
# Video 2 · Excedente de cada banco, mes a mes (Figura 4 del Artículo II)
# ---------------------------------------------------------------------------
def video_bancos() -> Path:
    d = pd.read_csv(sorted(DATOS_ART2.glob("datos_procesados_*.csv"))[0])
    orden = d.groupby("entidad")["activo_total"].mean().sort_values(ascending=False).index
    tabla = d.pivot(index="fecha", columns="entidad", values="excedente_capital")[orden]
    limite = d.groupby("fecha")["limite_global"].first()
    fechas = pd.to_datetime(tabla.index)
    n, tope = len(tabla), 25.0

    fig, avance = lienzo(
        "Artículo II · Figura animada 2",
        "Cada banco con su propia holgura",
        "Excedente de capital sobre el límite global vigente, por banco (puntos porcentuales de los APR)",
        "Fuente: SBS (reporte B-2402) y normas del límite global · bancos ordenados por su activo promedio",
    )
    ax = fig.add_axes([0.2, 0.13, 0.49, 0.62])
    y = np.arange(len(orden))[::-1]
    barras = ax.barh(y, np.zeros(len(orden)), color=AZUL, height=0.62, zorder=3)
    ax.set_yticks(y, [b.replace(" Perú", "") for b in orden], fontsize=13.5)
    ax.set_xlim(-6.5, tope + 4)
    ax.axvline(0, color=BRONCE, lw=2.5, zorder=4)
    ax.text(0, len(orden) - 0.3, "  límite global", color=BRONCE_OSCURO, fontsize=13, weight="bold", va="bottom")
    ax.grid(axis="y", visible=False)
    valores = [ax.text(0, yi, "", va="center", fontsize=12.5, color=TINTA, zorder=5) for yi in y]

    v_mes = tarjeta(fig, 0.72, 0.60, 0.235, 0.145, "Mes")
    v_lim = tarjeta(fig, 0.72, 0.44, 0.235, 0.145, "Límite global vigente", BRONCE_OSCURO)
    v_med = tarjeta(fig, 0.72, 0.28, 0.235, 0.145, "Excedente mediano", AZUL)
    v_min = tarjeta(fig, 0.72, 0.12, 0.235, 0.145, "Menor excedente", TINTA)
    nota = fig.text(0.72, 0.095, "", fontsize=13, color=BRONCE_OSCURO, weight="bold", va="top")
    dibujo, final = 15 * FPS, 4 * FPS

    def cuadro(k):
        p = suavizar(k / dibujo) * (n - 1) if k < dibujo else n - 1
        i0 = int(np.floor(p)); i1 = min(i0 + 1, n - 1); w = p - i0
        fila = (1 - w) * tabla.iloc[i0].to_numpy() + w * tabla.iloc[i1].to_numpy()
        for b, v, t, yi in zip(barras, fila, valores, y):
            ancho = min(v, tope)
            b.set_width(ancho)
            b.set_color(ROJO if v < 0 else AZUL)
            t.set_position((max(ancho, 0) + 0.5, yi))
            t.set_text(coma(v, 1) + (" ▸" if v > tope else ""))
            t.set_color(ROJO if v < 0 else TINTA)
        actual = fechas[i0]
        v_mes.set_text(nombre_mes(actual))
        v_lim.set_text(f"{coma(limite.iloc[i0], 1)} %")
        v_med.set_text(f"{coma(float(np.median(fila)))} p. p.")
        j = int(np.argmin(fila))
        corto = orden[j].replace("Banco ", "").replace(" Perú", "").replace("Alfin Banco", "Alfin")
        v_min.set_text(f"{corto}: {coma(fila[j], 1)}")
        v_min.set_color(ROJO if fila[j] < 0 else TINTA)
        if k >= dibujo:
            nota.set_text("Alfin: 13 meses bajo el mínimo (2021–22)")
        avance.set_xdata([0.045, 0.045 + 0.91 * min(1.0, k / dibujo)])

    return grabar(fig, "video_02_excedente_por_banco.mp4", cuadro, dibujo + final)


# ---------------------------------------------------------------------------
# Video 3 · Cómo se recompuso el ratio de capital (H4, Figura 9)
# ---------------------------------------------------------------------------
def video_h4() -> Path:
    t = pd.read_csv(SALIDAS / "tabla_h4_descomposicion.csv")
    t = t[t["Grupo"] != "Sistema"].reset_index(drop=True)
    piezas = [("Aporte del capital (Δln PE)", "Capital (PE)", AZUL),
              ("Aporte de la densidad (−Δln APR/A)", "Densidad de los APR", BRONCE),
              ("Aporte del tamaño (−Δln A)", "Tamaño del balance", "#a8a29a")]
    sistema = pd.read_csv(SALIDAS / "tabla_h4_descomposicion.csv")
    alza = sistema[(sistema["Grupo"] == "Sistema") & sistema["Periodo"].str.startswith("Alza")].iloc[0]

    fig, avance = lienzo(
        "Artículo II · Figura animada 3 · H4",
        "El ratio de capital subió por más patrimonio",
        "Aportes al cambio del ratio de capital global por grupo y periodo (log × 100)",
        "Fuente: SBS · Δln RCG = Δln PE − Δln(APR/A) − Δln A · flexibilización: mar. 2021–mar. 2023; alza: mar. 2023–dic. 2025",
    )
    ax = fig.add_axes([0.065, 0.16, 0.62, 0.59])
    x = np.arange(len(t))
    etiquetas = [f"{g}\n{'Flexibilización' if p.startswith('Flex') else 'Alza'}" for g, p in zip(t["Grupo"], t["Periodo"])]
    ax.set_xticks(x, etiquetas, fontsize=13)
    ax.set_xlim(-0.6, len(t) - 0.4)
    ax.set_ylim(-22, 35)
    ax.axhline(0, color=TINTA_SUAVE, lw=1.2, zorder=3)
    ax.set_ylabel("log × 100")
    ax.grid(axis="x", visible=False)
    for j, (_, rotulo, color) in enumerate(piezas):
        ax.text([0.01, 0.2, 0.47][j], 0.97, "■  " + rotulo, transform=ax.transAxes, color=color, fontsize=13, weight="bold", va="top")
    ax.text(0.73, 0.97, "◆  Cambio total del ratio", transform=ax.transAxes, color=TINTA, fontsize=13, weight="bold", va="top")
    rects = {}
    rombos = ax.scatter([], [], marker="D", s=150, color=TINTA, edgecolor=SUPERFICIE, linewidth=2, zorder=6)

    v = [tarjeta(fig, 0.72, 0.60 - 0.16 * j, 0.235, 0.145, r, c)
         for j, (r, c) in enumerate([("Capital · sistema, alza", AZUL), ("Densidad · sistema, alza", BRONCE_OSCURO),
                                      ("Tamaño · sistema, alza", TINTA_SUAVE), ("Cambio del ratio", TINTA)])]
    nota = fig.text(0.72, 0.095, "", fontsize=13, color=BRONCE_OSCURO, weight="bold", va="top")
    fase = int(2.5 * FPS)
    total = 4 * fase + 4 * FPS

    def cuadro(k):
        for r in rects.values():
            r.remove()
        rects.clear()
        pos = np.zeros(len(t)); neg = np.zeros(len(t))
        for j, (col, _, color) in enumerate(piezas):
            f = suavizar((k - j * fase) / fase)
            vals = t[col].to_numpy() * f
            base = np.where(vals >= 0, pos, neg)
            rects[j] = ax.bar(x, vals, bottom=base, width=0.56, color=color, zorder=4)
            pos += np.where(vals >= 0, vals, 0); neg += np.where(vals < 0, vals, 0)
            v[j].set_text(("+" if alza[col] >= 0 else "−") + coma(abs(alza[col]) * f))
        f4 = suavizar((k - 3 * fase) / fase)
        if f4 > 0:
            rombos.set_offsets(np.c_[x, t["Δln RCG"].to_numpy()])
            rombos.set_alpha(f4)
            v[3].set_text(coma(alza["Δln RCG"] * f4))
        else:
            rombos.set_offsets(np.empty((0, 2)))
            v[3].set_text("")
        if k >= 4 * fase:
            nota.set_text("14,25 = 23,18 − 0,81 − 8,12")
        avance.set_xdata([0.045, 0.045 + 0.91 * min(1.0, k / (4 * fase))])

    return grabar(fig, "video_03_descomposicion_h4.mp4", cuadro, total)


# ---------------------------------------------------------------------------
# Video 4 · Respuesta del crédito a la tasa de referencia (H2, Figura 7)
# ---------------------------------------------------------------------------
def video_h2() -> Path:
    lp = pd.read_csv(SALIDAS / "tabla_h2_proyecciones.csv")
    escala = lp["diferencial_por_1de"] / lp["diferencial"]
    series = [
        ("A. Respuesta promedio del crédito (%)", lp["promedio"], lp["ee_promedio"], AZUL),
        ("B. Diferencia por +1 D. E. de excedente", lp["diferencial_por_1de"], lp["ee_diferencial"] * escala, BRONCE),
    ]
    fig, avance = lienzo(
        "Artículo II · Figura animada 4 · H2",
        "Más capital no amortiguó las alzas de la tasa",
        "Respuesta acumulada del crédito real a un alza de 1 punto en la tasa de referencia, h = 0, …, 24 meses",
        "Fuente: proyecciones locales en panel (Jordà, 2005) · errores de Driscoll y Kraay · bandas al 90 % y 95 %",
    )
    ejes = [fig.add_axes([0.065, 0.16, 0.29, 0.56]), fig.add_axes([0.40, 0.16, 0.29, 0.56])]
    objetos = []
    for ax, (titulo, y, ee, color) in zip(ejes, series):
        ax.set_xlim(0, 24); ax.set_xticks(range(0, 25, 6))
        ax.set_ylim(float((y - 1.96 * ee).min()) - 1, float((y + 1.96 * ee).max()) + 1)
        ax.axhline(0, color=TINTA_SUAVE, lw=1.2)
        ax.set_title(titulo, loc="left", fontsize=15, color=TINTA, pad=10)
        ax.set_xlabel("Meses después del alza")
        linea, = ax.plot([], [], color=color, lw=3, zorder=4)
        punto, = ax.plot([], [], "o", ms=10, color=color, mec=SUPERFICIE, mew=2, zorder=5)
        objetos.append([linea, punto, None, None])
    v_h = tarjeta(fig, 0.72, 0.52, 0.235, 0.145, "Horizonte")
    v_a = tarjeta(fig, 0.72, 0.36, 0.235, 0.145, "Respuesta promedio", AZUL)
    v_b = tarjeta(fig, 0.72, 0.20, 0.235, 0.145, "Diferencia por 1 D. E.", BRONCE_OSCURO)
    nota = fig.text(0.72, 0.175, "", fontsize=13, color=BRONCE_OSCURO, weight="bold", va="top")
    dibujo, final = 12 * FPS, 4 * FPS

    def cuadro(k):
        p = suavizar(k / dibujo) * 24 if k < dibujo else 24
        i = int(np.floor(p)) + 1
        for ax, (_, y, ee, color), obj in zip(ejes, series, objetos):
            h = lp["h"].iloc[:i]
            obj[0].set_data(h, y.iloc[:i]); obj[1].set_data([h.iloc[-1]], [y.iloc[i - 1]])
            for j, (z, a) in enumerate([(1.96, 0.13), (1.645, 0.22)]):
                if obj[2 + j] is not None:
                    obj[2 + j].remove()
                obj[2 + j] = ax.fill_between(h, y.iloc[:i] - z * ee.iloc[:i], y.iloc[:i] + z * ee.iloc[:i], color=color, alpha=a, lw=0)
        v_h.set_text(f"{i - 1} meses")
        v_a.set_text(f"{coma(series[0][1].iloc[i - 1])} %")
        v_b.set_text(f"{coma(series[1][1].iloc[i - 1])}")
        if k >= dibujo:
            nota.set_text("A 18 meses: −7,79 (p = 0,051)")
        avance.set_xdata([0.045, 0.045 + 0.91 * min(1.0, k / dibujo)])

    return grabar(fig, "video_04_tasa_y_excedente_h2.mp4", cuadro, dibujo + final)


# ---------------------------------------------------------------------------
# Videos del Artículo I (se leen de su carpeta, solo en modo lectura)
# ---------------------------------------------------------------------------
def carpeta_articulo1() -> Path:
    """Ruta de la carpeta del Artículo I (al mismo nivel que este repositorio)."""
    if os.environ.get("ARTICULO1"):
        return Path(os.environ["ARTICULO1"])
    return RAIZ.parent / "COLONIO_YARINGANO_LUCIA_PAMELA_UNIDAD-II"


def video_apalancamiento() -> Path:
    a1 = carpeta_articulo1()
    d = pd.read_csv(next((a1 / "N3_Base_de_datos_y_codigo_COLONIO_YARINGANO_LUCIA_PAMELA" / "datos_procesados")
                         .glob("datos_procesados_*.csv")))
    s = d.groupby("fecha")[["activo_total", "patrimonio"]].sum()
    s["L"] = s["activo_total"] / s["patrimonio"]
    s["g_act"] = 100 * (s["activo_total"] / s["activo_total"].shift(12) - 1)
    s["g_pat"] = 100 * (s["patrimonio"] / s["patrimonio"].shift(12) - 1)
    q = d.groupby("fecha")["apalancamiento"].quantile([0.25, 0.75]).unstack()
    t = pd.to_datetime(s.index); n = len(s)

    fig, avance = lienzo(
        "Artículo I · Figura animada 5",
        "Los bancos se desapalancaron, salvo en la pandemia",
        "Apalancamiento de la banca múltiple (activo total / patrimonio, veces), 2016–2025",
        "Fuente: SBS (reporte B-2201) · línea: sistema (suma de los 15 bancos) · banda: rango intercuartílico entre bancos",
    )
    ax = fig.add_axes([0.065, 0.13, 0.62, 0.62])
    ax.set_xlim(t[0], t[-1] + pd.offsets.MonthEnd(2)); ejes_fechas(ax)
    ax.set_ylim(5, 12)
    ax.axvspan(pd.Timestamp("2020-03-01"), pd.Timestamp("2021-12-31"), color=LINEA, alpha=0.6, lw=0, zorder=0)
    ax.text(pd.Timestamp("2020-03-15"), 11.75, "Pandemia", color=TINTA_SUAVE, fontsize=13, va="top")
    linea, = ax.plot([], [], color=AZUL, lw=3, zorder=4)
    punto, = ax.plot([], [], "o", ms=11, color=AZUL, mec=SUPERFICIE, mew=2.5, zorder=5)
    banda = [None]
    ax.text(0.01, 0.06, "—  Sistema", transform=ax.transAxes, color=AZUL, fontsize=14, weight="bold")
    ax.text(0.17, 0.06, "■  Rango intercuartílico entre bancos", transform=ax.transAxes, color=AZUL_MEDIO, fontsize=14, weight="bold")
    v_mes = tarjeta(fig, 0.72, 0.60, 0.235, 0.145, "Mes")
    v_L = tarjeta(fig, 0.72, 0.44, 0.235, 0.145, "Apalancamiento del sistema", AZUL)
    v_a = tarjeta(fig, 0.72, 0.28, 0.235, 0.145, "Activo, variación anual", TINTA)
    v_p = tarjeta(fig, 0.72, 0.12, 0.235, 0.145, "Patrimonio, variación anual", BRONCE_OSCURO)
    nota = fig.text(0.72, 0.095, "", fontsize=13, color=BRONCE_OSCURO, weight="bold", va="top")
    dibujo, final = 14 * FPS, 4 * FPS

    def cuadro(k):
        p = suavizar(k / dibujo) if k < dibujo else 1.0
        i = max(1, int(round(p * (n - 1))) + 1)
        linea.set_data(t[:i], s["L"].iloc[:i]); punto.set_data([t[i - 1]], [s["L"].iloc[i - 1]])
        if banda[0] is not None:
            banda[0].remove()
        banda[0] = ax.fill_between(t[:i], q[0.25].iloc[:i], q[0.75].iloc[:i], color=AZUL_SUAVE, alpha=0.6, lw=0, zorder=2)
        u = s.iloc[i - 1]
        v_mes.set_text(nombre_mes(t[i - 1]))
        v_L.set_text(f"{coma(u['L'])} veces")
        v_a.set_text("—" if np.isnan(u["g_act"]) else f"{u['g_act']:+.1f} %".replace(".", ",").replace("-", "−"))
        v_p.set_text("—" if np.isnan(u["g_pat"]) else f"{u['g_pat']:+.1f} %".replace(".", ",").replace("-", "−"))
        if "2020-12" <= s.index[i - 1] <= "2021-06":
            nota.set_text("2020: el activo creció 24,3 % y el patrimonio, 1,7 %")
        if k >= dibujo:
            nota.set_text("De 10,3 a 7,2 veces entre 2016 y 2025")
        avance.set_xdata([0.045, 0.045 + 0.91 * min(1.0, k / dibujo)])

    return grabar(fig, "video_05_apalancamiento_articulo1.mp4", cuadro, dibujo + final)


def video_beta() -> Path:
    a1 = carpeta_articulo1()
    b = pd.read_csv(a1 / "N2_Desarrollo_COLONIO_YARINGANO_LUCIA_PAMELA" / "articulo" / "salidas" / "beta_movil.csv")
    t = pd.to_datetime(b["fecha"]); n = len(b)
    fig, avance = lienzo(
        "Artículo I · Figura animada 6",
        "La prociclicidad subió con los años",
        "Pendiente β de la prueba de Adrian y Shin en ventanas móviles de 36 meses (fecha final de cada ventana)",
        "Fuente: SBS · efectos fijos por banco · errores de Driscoll y Kraay · banda: intervalo de confianza al 95 %",
    )
    ax = fig.add_axes([0.065, 0.13, 0.62, 0.62])
    ax.set_xlim(t.iloc[0], t.iloc[-1] + pd.offsets.MonthEnd(2)); ejes_fechas(ax)
    ax.set_ylim(0.6, 1.2)
    ax.axhline(1, color=BRONCE, lw=2, ls=(0, (5, 4)))
    ax.text(t.iloc[0] + pd.Timedelta(days=20), 1.008, "β = 1: el banco crece solo con deuda", color=BRONCE_OSCURO, fontsize=13, weight="bold")
    linea, = ax.plot([], [], color=AZUL, lw=3, zorder=4)
    punto, = ax.plot([], [], "o", ms=11, color=AZUL, mec=SUPERFICIE, mew=2.5, zorder=5)
    banda = [None]
    v_mes = tarjeta(fig, 0.72, 0.52, 0.235, 0.145, "Ventana que termina en")
    v_b = tarjeta(fig, 0.72, 0.36, 0.235, 0.145, "Pendiente β", AZUL)
    v_ic = tarjeta(fig, 0.72, 0.20, 0.235, 0.145, "Intervalo al 95 %", TINTA_SUAVE)
    nota = fig.text(0.72, 0.175, "", fontsize=13, color=BRONCE_OSCURO, weight="bold", va="top")
    dibujo, final = 12 * FPS, 4 * FPS

    def cuadro(k):
        p = suavizar(k / dibujo) if k < dibujo else 1.0
        i = max(1, int(round(p * (n - 1))) + 1)
        linea.set_data(t.iloc[:i], b["beta"].iloc[:i]); punto.set_data([t.iloc[i - 1]], [b["beta"].iloc[i - 1]])
        if banda[0] is not None:
            banda[0].remove()
        banda[0] = ax.fill_between(t.iloc[:i], b["inferior"].iloc[:i], b["superior"].iloc[:i], color=AZUL_SUAVE, alpha=0.6, lw=0, zorder=2)
        u = b.iloc[i - 1]
        v_mes.set_text(nombre_mes(t.iloc[i - 1]))
        v_b.set_text(coma(u["beta"], 3))
        v_ic.set_text(f"{coma(u['inferior'])} – {coma(u['superior'])}")
        if k >= dibujo:
            nota.set_text(f"β pasó de {coma(b['beta'].iloc[0])} a {coma(b['beta'].iloc[-1])}")
        avance.set_xdata([0.045, 0.045 + 0.91 * min(1.0, k / dibujo)])

    return grabar(fig, "video_06_beta_movil_articulo1.mp4", cuadro, dibujo + final)


VIDEOS_DISPONIBLES = {"capital": video_capital, "bancos": video_bancos, "h4": video_h4, "h2": video_h2,
                      "apalancamiento": video_apalancamiento, "beta": video_beta}


def main() -> int:
    estilo()
    pedidos = sys.argv[1:] or list(VIDEOS_DISPONIBLES)
    for nombre in pedidos:
        ruta = VIDEOS_DISPONIBLES[nombre]()
        print(f"Video guardado: {ruta.relative_to(RAIZ)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
