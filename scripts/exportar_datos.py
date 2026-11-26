"""
exportar_datos.py — Prepara los datos que usa el dashboard (public/data/*.json).

Dashboard de los artículos de Finanzas I (Unidad II): Artículo I (Tema 85) y Artículo II
Autora: Colonio Yaringaño, Lucia Pamela · Código 2024200495A
Finanzas I (055D) · Facultad de Economía · UNCP · Unidad II · 2026-II

Lee, SOLO en modo lectura, las bases procesadas y las salidas de ambos artículos
(misma disposición de carpetas que generar_videos.py) y escribe:

    public/data/articulo1.json   series por banco y resultados del Artículo I
    public/data/articulo2.json   series por banco y resultados del Artículo II
    public/figuras/articuloN/    figuras SVG de cada artículo (copias)
    public/docs/articuloN/       artículo, diapositivas y póster en PDF (copias)

Antes de exportar verifica que el SHA-256 de cada base coincida con el que
reporta su artículo: el dashboard muestra exactamente los mismos datos.

Uso:
    python scripts/exportar_datos.py
"""
from __future__ import annotations

import hashlib
import json
import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd

RAIZ = Path(__file__).resolve().parents[1]
N3 = "N3_Base_de_datos_y_codigo_COLONIO_YARINGANO_LUCIA_PAMELA"
N2 = "N2_Desarrollo_COLONIO_YARINGANO_LUCIA_PAMELA"
BASE = "datos_procesados/datos_procesados_2024200495A.csv"

HASH = {
    "articulo1": "2b30700e11c1107a3b40e28d52f759f2ae269025a380992460b5e4cbd3e5ab36",
    "articulo2": "35817603ad4463ac8d60c0b198110568fc56bca4f932057cfeed540e65f50c3b",
}


def carpeta(n: int) -> Path:
    variable = f"ARTICULO{n}"
    if os.environ.get(variable):
        return Path(os.environ[variable])
    nombre = "COLONIO_YARINGANO_LUCIA_PAMELA_UNIDAD-II" if n == 1 else "COLONIO_YARINGANO_LUCIA_PAMELA_ARTICULO-II"
    return RAIZ.parent / nombre


def leer_base(n: int) -> pd.DataFrame:
    ruta = carpeta(n) / N3 / BASE
    huella = hashlib.sha256(ruta.read_bytes()).hexdigest()
    if huella != HASH[f"articulo{n}"]:
        sys.exit(f"El hash de {ruta} no coincide con el del Artículo {n}: {huella}")
    return pd.read_csv(ruta)


def redondear(serie: pd.Series, d: int) -> list:
    return [None if pd.isna(v) or np.isinf(v) else round(float(v), d) for v in serie]


def series_por_banco(d: pd.DataFrame, variables: dict[str, int]) -> dict:
    orden = d.groupby("entidad")["activo_total"].mean().sort_values(ascending=False).index
    salida = {}
    for banco in orden:
        b = d[d["entidad"] == banco].sort_values("fecha")
        salida[banco] = {v: redondear(b[v], dec) for v, dec in variables.items()}
    return salida


def articulo1() -> dict:
    d = leer_base(1)
    d["crec_activo"] = 100 * d.groupby("entidad")["activo_total"].pct_change(12)
    fechas = sorted(d["fecha"].unique())
    s = d.groupby("fecha")[["activo_total", "patrimonio", "creditos_atrasados", "creditos_directos"]].sum()
    sistema = {
        "apalancamiento": redondear(s["activo_total"] / s["patrimonio"], 3),
        "activo_total": redondear(s["activo_total"], 1),
        "patrimonio": redondear(s["patrimonio"], 1),
        "morosidad": redondear(100 * s["creditos_atrasados"] / s["creditos_directos"], 2),
        "ratio_capital_global": redondear(d.groupby("fecha")["ratio_capital_global"].median(), 2),
        "crec_activo": redondear(100 * s["activo_total"].pct_change(12), 2),
    }
    salidas = carpeta(1) / N2 / "articulo" / "salidas"
    beta = pd.read_csv(salidas / "beta_movil.csv")
    brechas = pd.read_csv(salidas / "brechas_ciclo.csv")
    return {
        "hash": HASH["articulo1"],
        "fechas": fechas,
        "sistema": sistema,
        "bancos": series_por_banco(d, {"apalancamiento": 3, "activo_total": 1, "patrimonio": 1,
                                       "morosidad": 2, "ratio_capital_global": 2, "crec_activo": 2}),
        "beta_movil": {c: (beta[c].tolist() if c == "fecha" else redondear(beta[c], 4)) for c in beta.columns},
        "brechas": {c: (brechas[c].tolist() if c == "fecha" else redondear(brechas[c], 3)) for c in brechas.columns},
    }


def articulo2() -> dict:
    d = leer_base(2)
    d["crec_credito"] = 100 * d.groupby("entidad")["credito_real"].pct_change(12)
    fechas = sorted(d["fecha"].unique())
    salidas = carpeta(2) / N3 / "salidas"
    s = pd.read_csv(salidas / "serie_sistema.csv")
    h2 = pd.read_csv(salidas / "tabla_h2_proyecciones.csv")
    h4 = pd.read_csv(salidas / "tabla_h4_descomposicion.csv")
    return {
        "hash": HASH["articulo2"],
        "fechas": fechas,
        "sistema": {
            "ratio_capital_global": redondear(s["ratio_capital_global"], 2),
            "limite_global": redondear(s["limite_global"], 2),
            "excedente_capital": redondear(s["excedente_sistema"], 2),
            "densidad_apr": redondear(s["densidad_apr"], 2),
            "crec_credito": redondear(s["crec_credito"], 2),
            "ratio_cet1": redondear(s["ratio_cet1"], 2),
            "tasa_referencia": redondear(s["tasa_referencia"], 2),
        },
        "bancos": series_por_banco(d, {"ratio_capital_global": 2, "limite_global": 2, "excedente_capital": 2,
                                       "densidad_apr": 2, "crec_credito": 2, "ratio_cet1": 2}),
        "h2": {c: redondear(h2[c], 4) for c in ["h", "promedio", "ee_promedio", "diferencial_por_1de"]}
              | {"ee_diferencial_por_1de": redondear(h2["ee_diferencial"] * h2["diferencial_por_1de"] / h2["diferencial"], 4)},
        "h4": h4.to_dict(orient="records"),
    }


N1 = "N1_Productos_COLONIO_YARINGANO_LUCIA_PAMELA"
FIGURAS = {
    1: ["fig_apalancamiento", "fig_mapa_calor", "fig_morosidad_capital", "fig_ciclos", "fig_adrian_shin",
        "fig_beta_movil", "fig_heterogeneidad", "fig_respuesta_dinamica"],
    2: ["fig_marco_regulatorio", "fig_densidad_apr", "fig_excedente_bancos", "fig_h1_dispersion",
        "fig_h2_proyecciones", "fig_h3_eventos", "fig_h4_descomposicion", "fig_capital_bancos", "fig_robustez"],
}
DOCUMENTOS = {"articulo.pdf": "Articulo_COLONIO_YARINGANO_LUCIA_PAMELA.pdf",
              "diapositivas.pdf": "Beamer_COLONIO_YARINGANO_LUCIA_PAMELA.pdf",
              "poster.pdf": "Poster_articulo_COLONIO_YARINGANO_LUCIA_PAMELA.pdf"}


def copiar_archivos() -> None:
    """Copia (sin modificar los originales) las figuras SVG y los PDF de cada artículo."""
    import shutil
    for n, figuras in FIGURAS.items():
        origen = (carpeta(n) / N2 / "articulo" / "salidas") if n == 1 else (carpeta(n) / N3 / "salidas")
        destino = RAIZ / "public" / "figuras" / f"articulo{n}"
        destino.mkdir(parents=True, exist_ok=True)
        for f in figuras:
            shutil.copyfile(origen / f"{f}.svg", destino / f"{f}.svg")
        docs = RAIZ / "public" / "docs" / f"articulo{n}"
        docs.mkdir(parents=True, exist_ok=True)
        for nuevo, original in DOCUMENTOS.items():
            shutil.copyfile(carpeta(n) / N1 / original, docs / nuevo)
        print(f"Artículo {n}: {len(figuras)} figuras y {len(DOCUMENTOS)} PDF copiados")


def main() -> int:
    destino = RAIZ / "public" / "data"
    destino.mkdir(parents=True, exist_ok=True)
    for nombre, funcion in [("articulo1", articulo1), ("articulo2", articulo2)]:
        datos = funcion()
        ruta = destino / f"{nombre}.json"
        ruta.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(f"{ruta.relative_to(RAIZ)}: {len(datos['bancos'])} bancos × {len(datos['fechas'])} meses "
              f"({ruta.stat().st_size / 1024:.0f} KB)")
    copiar_archivos()
    return 0


if __name__ == "__main__":
    sys.exit(main())
