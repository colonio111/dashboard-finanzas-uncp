# Dashboard · Artículos de Finanzas I (Unidad II)

Dashboard web de los dos artículos de investigación de Finanzas I (055D), Facultad de Economía, Universidad Nacional del Centro del Perú, 2026-II.

- **Módulo 1 · Artículo I (Tema 85):** prociclicidad del apalancamiento de la banca múltiple peruana, 2016–2025.
- **Módulo 2 · Artículo II:** excedente de capital regulatorio y oferta de crédito en la transición a Basilea III, 2016–2025.
- **Módulo 3 · Galería de videos:** figuras animadas de ambos artículos.

Autora: Lucia Pamela Colonio Yaringaño · Código 2024200495A · Docente: Dr. Ciro Iván Machacuay Meza

## Estructura

| Ruta | Contenido |
|---|---|
| `src/` | Código TypeScript del sitio: `app.ts` (rutas y vistas), `graficos.ts` (gráficos SVG interactivos) y `contenido.ts` (textos y cifras de cada artículo) |
| `public/` | Sitio publicado en GitHub Pages: `index.html`, `style.css`, `assets/` (JavaScript compilado y portadas), `data/`, `figuras/`, `docs/` y `videos/` |
| `scripts/exportar_datos.py` | Lee las bases de ambos artículos (verifica su SHA-256) y genera `public/data/*.json`; copia las figuras SVG y los PDF |
| `scripts/generar_videos.py` | Genera los seis videos del Módulo 3 |
| `scripts/generar_portadas.py` | Dibuja las portadas del inicio y las miniaturas de los videos |
| `.github/workflows/deploy.yml` | Publica la carpeta `public/` en GitHub Pages en cada `push` a `main` |

## Secciones del sitio

- `#/` · Inicio con las tres tarjetas.
- `#/articulo/1` y `#/articulo/2` · Panel con mapa de calor por banco y año, detalle por banco con gráfico descargable (PNG y Excel), figuras del artículo y enlaces al PDF, diapositivas, póster y repositorio.
- `#/articulo/N/estudio` · Rueda de capítulos (introducción, antecedentes, métodos, resultados, discusión y conclusiones) con cifras clave y gráficos interactivos.
- `#/videos` · Galería de figuras animadas, con filtro por artículo.

## Cómo actualizar el sitio

Requiere Python 3.11 o superior (`pandas`, `numpy`, `matplotlib`), [ffmpeg](https://ffmpeg.org/download.html) y Node.js 18 o superior.

```bash
python scripts/exportar_datos.py      # datos, figuras y PDF
python scripts/generar_videos.py      # videos (~3 min)
python scripts/generar_portadas.py    # portadas y miniaturas
npm install                           # solo la primera vez
npm run build                         # compila src/ en public/assets/
```

Para verlo en la computadora antes de publicarlo: `python -m http.server 8000 --directory public` y abrir http://localhost:8000.

## Videos

| Archivo | Artículo | Qué muestra |
|---|---|---|
| `video_01_capital_y_limite.mp4` | II | Ratio de capital global del sistema frente al límite global vigente |
| `video_02_excedente_por_banco.mp4` | II | Excedente de capital de cada banco, mes a mes |
| `video_03_descomposicion_h4.mp4` | II | Descomposición del cambio del ratio de capital (H4) |
| `video_04_tasa_y_excedente_h2.mp4` | II | Respuesta del crédito a la tasa de referencia (H2) |
| `video_05_apalancamiento_articulo1.mp4` | I | Apalancamiento del sistema y rango entre bancos |
| `video_06_beta_movil_articulo1.mp4` | I | Pendiente β en ventanas móviles de 36 meses |

### Ubicación de las carpetas

Los scripts leen las carpetas de los artículos **solo en modo lectura**; deben estar junto a esta, dentro de Documentos:

```
Documentos/
├── COLONIO_YARINGANO_LUCIA_PAMELA_UNIDAD-II/      Artículo I
├── COLONIO_YARINGANO_LUCIA_PAMELA_ARTICULO-II/    Artículo II
└── COLONIO_YARINGANO_LUCIA_PAMELA_DASHBOARD/      este repositorio
```

Para generar un solo video: `python scripts/generar_videos.py capital` (también `bancos`, `h4`, `h2`, `apalancamiento` o `beta`).

Repositorios de datos y código de cada artículo:

- Artículo I: https://github.com/colonio111/apalancamiento-del-sistema-bancario-peruano-y-ciclo-del-cr-dito
- Artículo II: https://github.com/colonio111/excedente-capital-banca-peruana-basilea-iii
