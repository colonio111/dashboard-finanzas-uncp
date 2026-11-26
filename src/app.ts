// ==========================================================================
// app.ts — Dashboard de los artículos de Finanzas I (Unidad II)
// Rutas: #/ · #/articulo/1 · #/articulo/2 · #/articulo/N/estudio[/capítulo] · #/videos[/1|2]
// Autora: Lucia Pamela Colonio Yaringaño · Código 2024200495A · UNCP · 2026-II
// ==========================================================================

import { ARTICULOS, CAPITULOS, VIDEOS, type Articulo, type Capitulo, type IdArticulo, type IdCapitulo, type Variable } from './contenido.js';
import { COLOR, barrasApiladas, descargarCSV, descargarPNG, intervalos, lineas, mes, num, type Serie, type Valor } from './graficos.js';

interface Datos {
  hash: string;
  fechas: string[];
  sistema: Record<string, Valor[]>;
  bancos: Record<string, Record<string, Valor[]>>;
  beta_movil?: Record<string, (number | string)[]>;
  brechas?: Record<string, (number | string)[]>;
  h2?: Record<string, number[]>;
  h4?: Record<string, number | string>[];
}

const datos: Partial<Record<IdArticulo, Datos>> = {};
const estado: Record<IdArticulo, { banco: string; variable: string; mapa: string }> = {
  articulo1: { banco: '', variable: 'apalancamiento', mapa: 'apalancamiento' },
  articulo2: { banco: '', variable: 'excedente_capital', mapa: 'excedente_capital' },
};
const app = document.getElementById('app') as HTMLElement;

// ------------------------------------------------------------------ Íconos
const ICONO = {
  flecha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  atras: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>',
  izq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>',
  der: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>',
  reiniciar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  descarga: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  externo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
};
const ICONO_CAPITULO: Record<IdCapitulo, string> = {
  introduccion: '<svg viewBox="0 0 40 40"><path d="M6 9c5-1 9 0 13 3v20c-4-3-8-4-13-3z" fill="#183d54"/><path d="M34 9c-5-1-9 0-13 3v20c4-3 8-4 13-3z" fill="#fffdfa" stroke="#183d54" stroke-width="1.6"/><path d="M24 16h7M24 20h7M24 24h5" stroke="#a4774c" stroke-width="1.4"/></svg>',
  antecedentes: '<svg viewBox="0 0 40 40"><rect x="9" y="6" width="20" height="26" rx="1.5" fill="#fffdfa" stroke="#183d54" stroke-width="1.6"/><rect x="12" y="9" width="20" height="26" rx="1.5" fill="#fffdfa" stroke="#183d54" stroke-width="1.6"/><path d="M16 16h12M16 20h12M16 24h8" stroke="#183d54" stroke-width="1.4"/><circle cx="28" cy="29" r="3" fill="#a4774c"/></svg>',
  metodos: '<svg viewBox="0 0 40 40"><path d="M15 6h8M17 6v10l-8 14a2 2 0 0 0 2 3h16a2 2 0 0 0 2-3l-8-14V6" fill="#fffdfa" stroke="#183d54" stroke-width="1.6"/><path d="M12 26h16l2 4H10z" fill="#9fb6c4"/><circle cx="29" cy="11" r="5" fill="none" stroke="#a4774c" stroke-width="1.6"/><path d="m32.5 14.5 3 3" stroke="#a4774c" stroke-width="1.8"/></svg>',
  resultados: '<svg viewBox="0 0 40 40"><path d="M6 33h28" stroke="#183d54" stroke-width="1.6"/><rect x="9" y="22" width="4" height="10" fill="#183d54"/><rect x="16" y="17" width="4" height="15" fill="#183d54"/><rect x="23" y="20" width="4" height="12" fill="#183d54"/><rect x="30" y="11" width="4" height="21" fill="#183d54"/><path d="m9 15 7-5 7 4 9-8" fill="none" stroke="#a4774c" stroke-width="1.6"/></svg>',
  discusion: '<svg viewBox="0 0 40 40"><path d="M20 7v26M10 33h20M8 13h24" stroke="#183d54" stroke-width="1.6"/><path d="m8 13-4 9h8zM32 13l-4 9h8z" fill="#fffdfa" stroke="#183d54" stroke-width="1.4"/><path d="M4 22a4 2 0 0 0 8 0M28 22a4 2 0 0 0 8 0" fill="#9fb6c4"/><circle cx="20" cy="7" r="2" fill="#a4774c"/></svg>',
  conclusiones: '<svg viewBox="0 0 40 40"><path d="M10 5h14l6 6v20H10z" fill="#fffdfa" stroke="#183d54" stroke-width="1.6"/><path d="M14 15h11M14 19h11M14 23h7" stroke="#183d54" stroke-width="1.4"/><circle cx="28" cy="29" r="6" fill="#183d54"/><path d="m25 29 2 2 4-4" fill="none" stroke="#fff" stroke-width="1.8"/></svg>',
};
const ICONO_CENTRO = '<svg viewBox="0 0 48 48"><path d="m10 34 9-9 7 5 12-14" fill="none" stroke="#262522" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="34" r="2.6" fill="#262522"/><circle cx="19" cy="25" r="2.6" fill="#262522"/><circle cx="26" cy="30" r="2.6" fill="#262522"/><circle cx="38" cy="16" r="3" fill="#a4774c"/></svg>';

// ------------------------------------------------------------------ Utilidades
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const $ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => raiz.querySelector(sel) as T;

async function cargar(id: IdArticulo): Promise<Datos> {
  if (!datos[id]) {
    const r = await fetch(`data/${id}.json`);
    if (!r.ok) throw new Error(`No se pudo leer data/${id}.json`);
    datos[id] = await r.json() as Datos;
    const bancos = Object.keys(datos[id]!.bancos);
    if (!estado[id].banco) estado[id].banco = bancos[0];
  }
  return datos[id]!;
}

function grupoTamano(d: Datos, banco: string): { texto: string; color: string } {
  const i = Object.keys(d.bancos).indexOf(banco);  // bancos ordenados por activo promedio
  if (i < 4) return { texto: 'BANCA MÚLTIPLE · GRANDE', color: COLOR.azul };
  if (i < 9) return { texto: 'BANCA MÚLTIPLE · MEDIANO', color: COLOR.bronce };
  return { texto: 'BANCA MÚLTIPLE · PEQUEÑO', color: '#8a8378' };
}

function iniciales(banco: string): string {
  const limpio = banco.replace(/^Banco\s+/i, '').replace(/\s+Perú$/i, '');
  const partes = limpio.split(/\s+/);
  return (partes.length > 1 ? partes[0][0] + partes[1][0] : limpio.slice(0, 3)).toUpperCase();
}

const corto = (b: string) => b.replace(/\s+Perú$/, '');

function ultimo(valores: Valor[], fechas: string[]): [Valor, string] {
  for (let i = valores.length - 1; i >= 0; i--) if (valores[i] !== null) return [valores[i], fechas[i]];
  return [null, '—'];
}

function anual(valores: Valor[], fechas: string[]): Map<string, number> {
  const suma = new Map<string, [number, number]>();
  valores.forEach((v, i) => {
    if (v === null || !Number.isFinite(v)) return;
    const a = fechas[i].slice(0, 4);
    const [s, n] = suma.get(a) ?? [0, 0];
    suma.set(a, [s + v, n + 1]);
  });
  return new Map([...suma].map(([a, [s, n]]) => [a, s / n]));
}

function percentil(v: number[], p: number): number {
  const o = [...v].sort((a, b) => a - b);
  return o[Math.min(o.length - 1, Math.max(0, Math.round((p / 100) * (o.length - 1))))];
}

function mezclar(a: string, b: string, t: number): string {
  const h = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Rampa crema → azul claro → azul profundo (y crema → rojo para valores bajo el centro). */
function rampa(t: number): string {
  t = Math.max(0, Math.min(1, t));
  return t < 0.5 ? mezclar('#f3eee6', '#9fb6c4', t / 0.5) : mezclar('#9fb6c4', COLOR.azul, (t - 0.5) / 0.5);
}

function colorEscala(v: number, vari: Variable, lo: number, hi: number): string {
  if (vari.escala === 'divergente') {
    const c = vari.centro ?? 0;
    if (v >= c) return rampa((v - c) / Math.max(hi - c, 1e-9));
    return mezclar('#f3eee6', COLOR.rojo, Math.min(1, (c - v) / Math.max(c - lo, 1e-9)));
  }
  return rampa((v - lo) / Math.max(hi - lo, 1e-9));
}

const legible = (fondo: string) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(fondo.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? COLOR.tinta : '#ffffff';
};

// ------------------------------------------------------------------ Estructura común
function cabecera(ruta: string): string {
  const en = (r: string) => (ruta === r || ruta.startsWith(r + '/')) ? 'on' : '';
  return `<header class="top"><div class="wrap">
    <a class="firma" href="#/" aria-label="Inicio">Lucia Colonio</a>
    <a class="top-titulo ${ruta === '' ? '' : 'on'}" href="#/">Investigación en Finanzas</a>
    <nav class="nav" aria-label="Secciones">
      <a href="#/" class="${ruta === '' ? 'on' : ''}">Inicio</a>
      <a href="#/articulo/1" class="${en('articulo/1')}">Artículo I</a>
      <a href="#/articulo/2" class="${en('articulo/2')}">Artículo II</a>
      <a href="#/videos" class="${en('videos')}">Videos</a>
    </nav></div></header>`;
}

function pie(): string {
  return `<footer class="pie-sitio"><div class="wrap">
    <span>Lucia Pamela Colonio Yaringaño · Código 2024200495A · Finanzas I (055D) · Facultad de Economía · UNCP · 2026-II</span>
    <span>Datos: BCRP (API) y SBS · Docente: Dr. Ciro Iván Machacuay Meza</span></div></footer>`;
}

// ------------------------------------------------------------------ Inicio
function vistaInicio(): string {
  const tarjeta = (href: string, img: string, etq: string, titulo: string) => `
    <a class="card" href="${href}">
      <div class="portada"><img src="${img}" alt="" loading="lazy"></div>
      <div class="pie"><div><div class="etq">${etq}</div><h2>${titulo}</h2></div><span class="flecha">${ICONO.flecha}</span></div>
    </a>`;
  return `<section class="wrap vista">
    <div class="hero"><h1>Investigación en Finanzas</h1>
      <p>Dos artículos sobre el capital y el crédito de la banca múltiple peruana entre 2016 y 2025, construidos con datos extraídos de la API del BCRP y de los reportes de la SBS.</p></div>
    <div class="cards">
      ${tarjeta('#/articulo/1', ARTICULOS.articulo1.portada, 'Artículo I', 'Prociclicidad del apalancamiento de la banca múltiple peruana, 2016–2025')}
      ${tarjeta('#/articulo/2', ARTICULOS.articulo2.portada, 'Artículo II', 'Excedente de capital regulatorio y oferta de crédito en la transición a Basilea III')}
      ${tarjeta('#/videos', 'assets/portadas/videos.png', 'Galería', 'Figuras animadas de los dos artículos')}
    </div></section>`;
}

// ------------------------------------------------------------------ Página del artículo
function vistaArticulo(a: Articulo): string {
  const fichas = a.fichas.map(([k, v]) => `<span class="ficha">${k}: <b>${v}</b></span>`).join('');
  const docs = `docs/${a.id}`;
  return `<section class="wrap vista">
    <a class="migas" href="#/">${ICONO.atras} Investigación en Finanzas</a>
    <h1 class="titulo-art">${a.titulo}</h1>
    <div class="fichas">${fichas}<span class="ficha">SHA-256: <b id="hash">…</b></span></div>
    <div class="panel">
      <div class="explorador">
        <div class="segmentos" role="tablist">${a.mapa.map(k => {
          const v = a.variables.find(x => x.clave === k)!;
          return `<button data-mapa="${k}" class="${estado[a.id].mapa === k ? 'on' : ''}">${v.etiqueta.replace(' (desde 2023)', '')}</button>`;
        }).join('')}</div>
        <div id="mapa" class="mapa"></div>
        <div class="pista">Selecciona un banco</div>
        <div class="leyenda" id="leyenda"></div>
      </div>
      <aside class="detalle" id="detalle"></aside>
    </div>
    <div class="acciones">
      <a class="btn" href="#/articulo/${a.ruta}/estudio">Ver investigación ${ICONO.flecha}</a>
      <div class="enlaces">
        <a class="enlace" href="${docs}/articulo.pdf" target="_blank" rel="noopener">Artículo (PDF) ${ICONO.descarga}</a>
        <a class="enlace" href="${docs}/diapositivas.pdf" target="_blank" rel="noopener">Diapositivas ${ICONO.descarga}</a>
        <a class="enlace" href="${docs}/poster.pdf" target="_blank" rel="noopener">Póster ${ICONO.descarga}</a>
        <a class="enlace" href="#/videos/${a.ruta}">Videos ${ICONO.flecha}</a>
        <a class="enlace" href="${a.repo}" target="_blank" rel="noopener">Repositorio ${ICONO.externo}</a>
      </div>
    </div>
    <div class="seccion"><h2>Figuras del artículo</h2>
      <p>Las mismas figuras del manuscrito, generadas por el script de análisis del repositorio. Haz clic para ampliarlas.</p>
      <div class="figuras">${a.figuras.map(([f, t], i) => `
        <button class="figura" data-figura="figuras/${a.id}/${f}.svg" data-titulo="Figura ${i + 1}. ${esc(t)}">
          <div class="lienzo"><img src="figuras/${a.id}/${f}.svg" alt="${esc(t)}" loading="lazy"></div>
          <p>${t}</p><small>${f}.svg</small></button>`).join('')}</div>
    </div></section>`;
}

function dibujarMapa(a: Articulo, d: Datos): void {
  const vari = a.variables.find(v => v.clave === estado[a.id].mapa)!;
  const bancos = Object.keys(d.bancos);
  const anios = [...new Set(d.fechas.map(f => f.slice(0, 4)))];
  const tabla = bancos.map(b => anual(d.bancos[b][vari.clave], d.fechas));
  const todos = tabla.flatMap(m => [...m.values()]);
  // Escala recortada en los percentiles 5 y 88 para que un banco atípico no aplane los colores
  let lo = percentil(todos, 5), hi = percentil(todos, 88);
  if (vari.escala === 'divergente') { const c = vari.centro ?? 0; const r = Math.max(hi - c, c - lo); lo = c - r; hi = c + r; }
  const W = 780, izq = 150, alto = 40, cab = 26, ancho = (W - izq) / anios.length;
  const H = cab + bancos.length * alto;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa de calor de ${esc(vari.etiqueta)} por banco y año">`;
  anios.forEach((an, j) => { s += `<text class="eje" x="${izq + ancho * (j + 0.5)}" y="15" text-anchor="middle">${an}</text>`; });
  bancos.forEach((b, i) => {
    const y = cab + i * alto;
    s += `<g class="fila ${b === estado[a.id].banco ? 'on' : ''}" data-banco="${esc(b)}"><rect class="fondo" x="0" y="${y}" width="${W}" height="${alto}" fill="transparent"/>`;
    s += `<text x="${izq - 12}" y="${y + alto / 2 + 4}" text-anchor="end">${esc(corto(b))}</text>`;
    anios.forEach((an, j) => {
      const v = tabla[i].get(an);
      const x = izq + j * ancho;
      if (v === undefined) { s += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${ancho - 3}" height="${alto - 3}" fill="#ece8e1" rx="2"/>`; return; }
      const c = colorEscala(v, vari, lo, hi);
      s += `<rect class="celda" x="${x + 1.5}" y="${y + 1.5}" width="${ancho - 3}" height="${alto - 3}" fill="${c}" rx="2"><title>${esc(corto(b))} · ${an}: ${num(v, vari.decimales)} ${vari.unidad}</title></rect>`;
      s += `<text x="${x + ancho / 2}" y="${y + alto / 2 + 4}" text-anchor="middle" style="font-size:10.5px;fill:${legible(c)};pointer-events:none">${num(v, vari.decimales > 1 ? 1 : vari.decimales)}</text>`;
    });
    s += '</g>';
  });
  s += '</svg>';
  const cont = $('#mapa');
  cont.innerHTML = s;
  cont.querySelectorAll<SVGGElement>('.fila').forEach(g => g.addEventListener('click', () => {
    estado[a.id].banco = g.dataset.banco as string;
    cont.querySelectorAll('.fila').forEach(x => x.classList.toggle('on', x === g));
    dibujarDetalle(a, d);
  }));
  const paradas = vari.escala === 'divergente' ? [COLOR.rojo, '#f3eee6', '#9fb6c4', COLOR.azul] : ['#f3eee6', '#9fb6c4', COLOR.azul];
  $('#leyenda').innerHTML = `<span>${num(lo, 1)}</span><span class="barra" style="background:linear-gradient(90deg,${paradas.join(',')})"></span><span>≥ ${num(hi, 1)} ${vari.unidad}</span>`;
}

function dibujarDetalle(a: Articulo, d: Datos): void {
  const st = estado[a.id];
  const vari = a.variables.find(v => v.clave === st.variable) ?? a.variables[0];
  const serie = d.bancos[st.banco][vari.clave];
  const [v, f] = ultimo(serie, d.fechas);
  const g = grupoTamano(d, st.banco);
  const validos = serie.filter((x): x is number => x !== null);
  const media = validos.reduce((s, x) => s + x, 0) / Math.max(1, validos.length);
  $('#detalle').innerHTML = `
    <div class="det-cab"><div class="miniatura" style="background:${g.color}">${iniciales(st.banco)}</div>
      <div><div class="grupo">${g.texto}</div><h3>${esc(st.banco)}</h3></div></div>
    <div class="kpis"><div class="kpi"><small>${vari.etiqueta} (${vari.unidad})</small><strong>${num(v, vari.decimales)}</strong></div>
      <div class="kpi"><small>Último registro disponible</small><strong>${f === '—' ? '—' : f}</strong></div></div>
    <div class="controles">
      <label>Banco<select id="sel-banco">${Object.keys(d.bancos).map(b => `<option ${b === st.banco ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>
      <label>Variable<select id="sel-var">${a.variables.map(x => `<option value="${x.clave}" ${x.clave === vari.clave ? 'selected' : ''}>${x.etiqueta}</option>`).join('')}</select></label>
    </div>
    <div class="grafico"><div class="graf-cab"><div><h4>${vari.etiqueta}</h4><small>${vari.unidad} · ${esc(corto(st.banco))} frente al sistema</small></div>
      <div class="descargas"><button class="btn-mini" id="png">${ICONO.descarga} PNG</button><button class="btn-mini" id="csv">${ICONO.descarga} Excel</button></div></div>
      <div class="graf-svg" id="graf-detalle"></div><div class="graf-leyenda" id="ley-detalle"></div></div>
    <div class="filas">
      <div>Promedio 2016–2025 · ${esc(corto(st.banco))}<b>${num(media, vari.decimales)} ${vari.unidad}</b></div>
      ${a.filas.map(([k, x]) => `<div>${k}<b>${x}</b></div>`).join('')}
    </div>`;
  const series: Serie[] = [{ nombre: corto(st.banco), valores: serie, color: COLOR.azul, ancho: 2.2 }];
  const sis = d.sistema[vari.clave];
  if (sis) series.push({ nombre: a.id === 'articulo1' && vari.clave === 'ratio_capital_global' ? 'Mediana de bancos' : 'Sistema', valores: sis, color: COLOR.bronce, ancho: 1.8, guiones: '5 4' });
  if (a.id === 'articulo2' && vari.clave === 'ratio_capital_global') series.push({ nombre: 'Límite global', valores: d.bancos[st.banco].limite_global, color: COLOR.rojo, ancho: 1.6, escalon: true });
  const anios = d.fechas.filter(x => x.endsWith('-01') && Number(x.slice(0, 4)) % 2 === 0);
  const svg = lineas($('#graf-detalle'), {
    x: d.fechas, series, unidad: vari.unidad, decimales: vari.decimales, alto: 230,
    etiquetaX: x => String(x).length === 7 && anios.includes(String(x)) ? String(x).slice(0, 4) : mes(String(x)),
    marcasX: anios, cero: vari.escala === 'divergente',
  });
  $('#ley-detalle').innerHTML = series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.nombre)}</span>`).join('');
  $('#sel-banco').addEventListener('change', e => {
    st.banco = (e.target as HTMLSelectElement).value;
    document.querySelectorAll<SVGGElement>('#mapa .fila').forEach(g => g.classList.toggle('on', g.dataset.banco === st.banco));
    dibujarDetalle(a, d);
  });
  $('#sel-var').addEventListener('change', e => { st.variable = (e.target as HTMLSelectElement).value; dibujarDetalle(a, d); });
  const nombre = `${a.id}_${iniciales(st.banco).toLowerCase()}_${vari.clave}`;
  $('#png').addEventListener('click', () => descargarPNG(svg, nombre, `${vari.etiqueta} (${vari.unidad}) · ${st.banco}`));
  $('#csv').addEventListener('click', () => descargarCSV(nombre, Object.fromEntries([['fecha', d.fechas], ...series.map(s => [s.nombre, s.valores])])));
}

// ------------------------------------------------------------------ Gráficos del estudio
type Resultado = { svg: SVGSVGElement; titulo: string; csv: Record<string, (string | number | null)[]>; leyenda?: [string, string][] };

function graficoEstudio(clave: string, d: Datos, cont: HTMLElement): Resultado | null {
  const anios = d.fechas.filter(x => x.endsWith('-01') && Number(x.slice(0, 4)) % 2 === 0);
  const etiqueta = (x: string | number) => anios.includes(String(x)) ? String(x).slice(0, 4) : mes(String(x));
  if (clave === 'a1-sistema') {
    const s = d.sistema.apalancamiento;
    return { titulo: 'Apalancamiento del sistema (veces)', csv: { fecha: d.fechas, apalancamiento: s },
      svg: lineas(cont, { x: d.fechas, series: [{ nombre: 'Sistema', valores: s, color: COLOR.azul, ancho: 2.4 }], unidad: 'veces', decimales: 2, marcasX: anios, etiquetaX: etiqueta }) };
  }
  if (clave === 'a1-brechas' && d.brechas) {
    const f = d.brechas.fecha as string[];
    const bc = d.brechas.brecha_credito as number[], bp = d.brechas.brecha_pbi as number[];
    const an = f.filter(x => x.endsWith('-01') && Number(x.slice(0, 4)) % 2 === 0);
    return { titulo: 'Brechas del crédito y del producto, filtro de Hamilton (%)', csv: { fecha: f, brecha_credito: bc, brecha_pbi: bp },
      svg: lineas(cont, { x: f, series: [{ nombre: 'Brecha del crédito', valores: bc, color: COLOR.azul, ancho: 2.2 }, { nombre: 'Brecha del PBI', valores: bp, color: COLOR.bronce, ancho: 2.2 }],
        unidad: '%', decimales: 2, cero: true, marcasX: an, etiquetaX: x => an.includes(String(x)) ? String(x).slice(0, 4) : mes(String(x)) }) };
  }
  if (clave === 'a1-beta' && d.beta_movil) {
    const f = d.beta_movil.fecha as string[];
    const b = d.beta_movil.beta as number[], inf = d.beta_movil.inferior as number[], sup = d.beta_movil.superior as number[];
    const an = f.filter(x => x.endsWith('-01'));
    return { titulo: 'Pendiente β en ventanas móviles de 36 meses', csv: { fecha: f, beta: b, inferior: inf, superior: sup },
      svg: lineas(cont, { x: f, series: [
        { nombre: 'β = 1', valores: f.map(() => 1), color: COLOR.bronce, ancho: 1.4, guiones: '5 4' },
        { nombre: 'β estimado', valores: b, color: COLOR.azul, ancho: 2.4, banda: [{ inf, sup, opacidad: 0.18 }] },
      ], unidad: '', decimales: 3, marcasX: an, etiquetaX: x => an.includes(String(x)) ? String(x).slice(0, 4) : mes(String(x)) }) };
  }
  if (clave === 'a1-heterogeneidad') {
    const filas = [
      { etiqueta: 'Prepandemia, 2016–feb. 2020', valor: 0.887, inf: 0.820, sup: 0.955 },
      { etiqueta: 'Pandemia, mar. 2020–2021', valor: 0.957, inf: 0.864, sup: 1.050 },
      { etiqueta: 'Pospandemia, 2022–2025', valor: 0.983, inf: 0.929, sup: 1.038 },
      { etiqueta: 'Colchón bajo (RCG < mediana)', valor: 0.996, inf: 0.935, sup: 1.057, color: COLOR.bronce },
      { etiqueta: 'Colchón alto (RCG > mediana)', valor: 0.911, inf: 0.852, sup: 0.970, color: COLOR.bronce },
    ];
    return { titulo: 'Elasticidad β por periodo y por colchón de capital (IC 95 %)', csv: { grupo: filas.map(x => x.etiqueta), beta: filas.map(x => x.valor), inferior: filas.map(x => x.inf), superior: filas.map(x => x.sup) },
      svg: intervalos(cont, filas, 1) };
  }
  if (clave === 'a2-sistema') {
    const r = d.sistema.ratio_capital_global, l = d.sistema.limite_global;
    return { titulo: 'Ratio de capital global del sistema y límite global (%)', csv: { fecha: d.fechas, ratio_capital_global: r, limite_global: l, excedente: d.sistema.excedente_capital },
      svg: lineas(cont, { x: d.fechas, series: [
        { nombre: 'Ratio de capital global', valores: r, color: COLOR.azul, ancho: 2.4, area: l },
        { nombre: 'Límite global', valores: l, color: COLOR.bronce, ancho: 2.2, escalon: true },
      ], unidad: '%', decimales: 2, marcasX: anios, etiquetaX: etiqueta }) };
  }
  if (clave === 'a2-h4' && d.h4) {
    const filas = d.h4;
    const barras = filas.map(f => ({
      etiqueta: `${f.Grupo}\n${String(f.Periodo).startsWith('Flex') ? 'Flexibilización' : 'Alza'}`,
      partes: [
        { nombre: 'Capital (Δln PE)', valor: Number(f['Aporte del capital (Δln PE)']), color: COLOR.azul },
        { nombre: 'Densidad (−Δln APR/A)', valor: Number(f['Aporte de la densidad (−Δln APR/A)']), color: COLOR.bronce },
        { nombre: 'Tamaño (−Δln A)', valor: Number(f['Aporte del tamaño (−Δln A)']), color: COLOR.gris },
      ],
      total: Number(f['Δln RCG']),
    }));
    return { titulo: 'Aportes al cambio del ratio de capital (log × 100)', csv: Object.fromEntries(Object.keys(filas[0]).map(k => [k, filas.map(f => f[k] as string | number)])),
      svg: barrasApiladas(cont, barras, 'log × 100'),
      leyenda: [['Capital (Δln PE)', COLOR.azul], ['Densidad de los APR', COLOR.bronce], ['Tamaño del balance', COLOR.gris], ['◆ Cambio total del ratio', COLOR.tinta]] };
  }
  if (clave === 'a2-h2' && d.h2) {
    const h = d.h2.h, p = d.h2.promedio, ep = d.h2.ee_promedio, df = d.h2.diferencial_por_1de, ed = d.h2.ee_diferencial_por_1de;
    const banda = (y: number[], e: number[], z: number) => ({ inf: y.map((v, i) => v - z * e[i]), sup: y.map((v, i) => v + z * e[i]) });
    return { titulo: 'Respuesta del crédito a un alza de 1 punto en la tasa de referencia', csv: { h, promedio: p, ee_promedio: ep, diferencia_1de: df, ee_diferencia: ed },
      svg: lineas(cont, { x: h, series: [
        { nombre: 'Respuesta promedio (%)', valores: p, color: COLOR.azul, ancho: 2.4, banda: [{ ...banda(p, ep, 1.645), opacidad: 0.15 }] },
        { nombre: 'Diferencia por +1 D. E. de excedente', valores: df, color: COLOR.bronce, ancho: 2.4, banda: [{ ...banda(df, ed, 1.645), opacidad: 0.15 }] },
      ], unidad: '', decimales: 2, cero: true, marcasX: [0, 6, 12, 18, 24], etiquetaX: x => `${x} m`, tituloX: 'Meses después del alza (bandas al 90 %)' }) };
  }
  return null;
}

// ------------------------------------------------------------------ Estudio por capítulos
function botonera(a: Articulo, actual: IdCapitulo | null): string {
  const ids = CAPITULOS.map(c => c[0]);
  const i = actual ? ids.indexOf(actual) : -1;
  const prev = ids[(i - 1 + ids.length) % ids.length], sig = ids[(i + 1) % ids.length];
  return `<div class="botonera">
    <a href="#/articulo/${a.ruta}/estudio/${prev}" aria-label="Capítulo anterior"><button tabindex="-1">${ICONO.izq}</button></a>
    <a href="#/articulo/${a.ruta}/estudio" aria-label="Ver la rueda"><button tabindex="-1">${ICONO.reiniciar}</button></a>
    <a href="#/articulo/${a.ruta}/estudio/${sig}" aria-label="Capítulo siguiente"><button tabindex="-1">${ICONO.der}</button></a></div>`;
}

function vistaRueda(a: Articulo): string {
  const radio = 245;
  const cartas = CAPITULOS.map(([id, t], k) => {
    const ang = (-90 + k * 60) * Math.PI / 180;
    const x = 300 + radio * Math.cos(ang), y = 300 + radio * Math.sin(ang);
    return `<a class="capitulo" style="left:${x}px;top:${y}px" href="#/articulo/${a.ruta}/estudio/${id}">${ICONO_CAPITULO[id]}<span>${t}</span></a>`;
  }).join('');
  return `<section class="wrap vista">
    <div class="est-barra"><a class="migas" href="#/articulo/${a.ruta}">${ICONO.atras} Regresar al panel</a>
      <a class="enlace" href="${a.repo}" target="_blank" rel="noopener">Repositorio ${ICONO.externo}</a></div>
    <div class="rueda-escena"><div class="rueda"><div class="anillo"></div><div class="anillo dentro"></div><div class="centro">${ICONO_CENTRO}</div>${cartas}</div>
      <div class="rueda-nav">${botonera(a, null)}<a class="btn-doc" href="docs/${a.id}/articulo.pdf" target="_blank" rel="noopener">${ICONO.descarga} Artículo</a></div></div>
  </section>`;
}

function vistaCapitulo(a: Articulo, c: Capitulo): string {
  const indice = CAPITULOS.map(([id, t]) => `<a class="capitulo ${id === c.id ? 'on' : ''}" href="#/articulo/${a.ruta}/estudio/${id}">${ICONO_CAPITULO[id]}<span>${t}</span></a>`).join('');
  const tiles = c.tiles.length ? `<div class="tiles">${c.tiles.map(([k, v]) => `<div class="tile"><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>` : '';
  const graf = (id: string) => `<div class="grafico" data-grafico="${id}"><div class="graf-cab"><div><h4 class="g-titulo"></h4><small>${a.etiqueta}</small></div>
      <div class="descargas"><button class="btn-mini g-png">${ICONO.descarga} PNG</button><button class="btn-mini g-csv">${ICONO.descarga} Excel</button></div></div><div class="graf-svg g-cuerpo"></div><div class="graf-leyenda g-ley"></div></div>`;
  const p = (xs?: string[]) => (xs ?? []).map(t => `<p>${esc(t)}</p>`).join('');
  const veredictos = c.veredictos ? `<table class="veredictos"><thead><tr><th>Hipótesis</th><th>Evidencia</th><th>Veredicto</th></tr></thead><tbody>${a.veredictos.map(v =>
    `<tr><td>${v.hipotesis}</td><td>${esc(v.evidencia)}</td><td><span class="sello" style="background:${v.color}">${v.veredicto}</span></td></tr>`).join('')}</tbody></table>` : '';
  const pasos = c.pasos ? `<div class="pasos">${c.pasos.map(([t, x]) => `<div class="paso"><b>${t}</b>${x}</div>`).join('')}</div>` : '';
  const papers = c.papers ? `<h3>Artículos revisados</h3><ul class="lista-papers">${c.papers.map(([au, ti, fu, url], i) =>
    `<li><span class="n">${String(i + 1).padStart(2, '0')}</span><span><b>${au}.</b> ${esc(ti)}. <small>${esc(fu)}</small></span><a class="enlace" href="${url}" target="_blank" rel="noopener" aria-label="Abrir">${ICONO.externo}</a></li>`).join('')}</ul>` : '';
  const figura = c.figura ? `<figure class="figura-art"><img src="figuras/${a.id}/${c.figura[0]}.svg" alt="${esc(c.figura[1])}"><figcaption>${esc(c.figura[1])}</figcaption></figure>` : '';
  return `<section class="wrap vista">
    <div class="est-barra"><a class="migas" href="#/articulo/${a.ruta}">${ICONO.atras} Regresar al panel</a>
      <a class="enlace" href="${a.repo}" target="_blank" rel="noopener">Repositorio ${ICONO.externo}</a></div>
    <div class="lectura">
      <nav class="indice" aria-label="Capítulos">${indice}${botonera(a, c.id)}<a class="btn-doc" href="docs/${a.id}/articulo.pdf" target="_blank" rel="noopener">${ICONO.descarga} Artículo</a></nav>
      <article class="hoja">
        <h2>${c.titulo}</h2>${tiles}${c.grafico ? graf(c.grafico) : ''}${figura}
        ${p(c.parrafos)}${pasos}${c.ecuacion ? `<div class="ecuacion">${esc(c.ecuacion)}</div>` : ''}${papers}${veredictos}${p(c.parrafosFinales)}${c.grafico2 ? graf(c.grafico2) : ''}
      </article></div></section>`;
}

function activarGraficos(d: Datos): void {
  document.querySelectorAll<HTMLElement>('[data-grafico]').forEach(caja => {
    const r = graficoEstudio(caja.dataset.grafico as string, d, $('.g-cuerpo', caja));
    if (!r) { caja.remove(); return; }
    $('.g-titulo', caja).textContent = r.titulo;
    const ley = r.leyenda ?? [...r.svg.querySelectorAll('path[fill="none"]')].map((p, i) =>
      [r.svg.dataset.nombres?.split('|')[i] ?? '', p.getAttribute('stroke') ?? ''] as [string, string]);
    $('.g-ley', caja).innerHTML = ley.filter(([n]) => n).map(([n, c]) => `<span><i style="background:${c}"></i>${esc(n)}</span>`).join('');
    $('.g-png', caja).addEventListener('click', () => descargarPNG(r.svg, caja.dataset.grafico as string, r.titulo));
    $('.g-csv', caja).addEventListener('click', () => descargarCSV(caja.dataset.grafico as string, r.csv));
  });
}

// ------------------------------------------------------------------ Videos
function vistaVideos(filtro: '' | '1' | '2'): string {
  const lista = VIDEOS.filter(v => !filtro || v.articulo === `articulo${filtro}`);
  const chip = (f: string, t: string) => `<a class="chip ${filtro === f ? 'on' : ''}" href="#/videos${f ? '/' + f : ''}">${t}</a>`;
  return `<section class="wrap vista">
    <a class="migas" href="#/">${ICONO.atras} Investigación en Finanzas</a>
    <h1 class="titulo-art">Galería de figuras animadas</h1>
    <div class="chips">${chip('', 'Todos')}${chip('1', 'Artículo I')}${chip('2', 'Artículo II')}</div>
    <div class="galeria">${lista.map((v, i) => `
      <article class="video" style="animation-delay:${i * 70}ms">
        <video controls preload="none" playsinline poster="videos/miniaturas/${v.archivo}.jpg"><source src="videos/${v.archivo}.mp4" type="video/mp4"></video>
        <div class="txt"><div class="etq">${ARTICULOS[v.articulo].etiqueta.split(' · ')[0]}</div><h3>${v.titulo}</h3><p>${v.descripcion}</p>
          <div class="meta"><span>${v.duracion}</span><span>1920 × 1080</span><a class="enlace" href="videos/${v.archivo}.mp4" download>Descargar MP4 ${ICONO.descarga}</a></div></div>
      </article>`).join('')}</div></section>`;
}

// ------------------------------------------------------------------ Visor de figuras
function visor(): void {
  const v = document.createElement('div');
  v.className = 'visor';
  v.innerHTML = '<button aria-label="Cerrar">×</button><figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(v);
  const cerrar = () => v.classList.remove('on');
  v.addEventListener('click', e => { if (e.target === v || (e.target as Element).tagName === 'BUTTON') cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  document.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLElement>('[data-figura]');
    if (!b) return;
    $('img', v).setAttribute('src', b.dataset.figura as string);
    $('figcaption', v).textContent = b.dataset.titulo as string;
    v.classList.add('on');
  });
}

// ------------------------------------------------------------------ Enrutador
async function render(): Promise<void> {
  const ruta = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  const partes = ruta.split('/').filter(Boolean);
  let html = '';
  let despues: (() => void) | null = null;
  try {
    if (partes[0] === 'articulo' && (partes[1] === '1' || partes[1] === '2')) {
      const a = ARTICULOS[`articulo${partes[1]}` as IdArticulo];
      const d = await cargar(a.id);
      if (partes[2] === 'estudio') {
        const c = a.capitulos.find(x => x.id === partes[3]);
        html = c ? vistaCapitulo(a, c) : vistaRueda(a);
        despues = () => activarGraficos(d);
      } else {
        html = vistaArticulo(a);
        despues = () => {
          $('#hash').textContent = d.hash.slice(0, 8) + '…' + d.hash.slice(-6);
          dibujarMapa(a, d);
          dibujarDetalle(a, d);
          document.querySelectorAll<HTMLButtonElement>('[data-mapa]').forEach(b => b.addEventListener('click', () => {
            estado[a.id].mapa = b.dataset.mapa as string;
            document.querySelectorAll('[data-mapa]').forEach(x => x.classList.toggle('on', x === b));
            dibujarMapa(a, d);
          }));
        };
      }
      document.title = `Artículo ${a.numero} · Investigación en Finanzas`;
    } else if (partes[0] === 'videos') {
      html = vistaVideos((partes[1] === '1' || partes[1] === '2') ? partes[1] : '');
      document.title = 'Videos · Investigación en Finanzas';
    } else {
      html = vistaInicio();
      document.title = 'Investigación en Finanzas · Lucia Colonio';
    }
  } catch (err) {
    html = `<div class="cargando">No se pudieron cargar los datos. ${esc(String(err))}</div>`;
  }
  app.innerHTML = cabecera(partes.slice(0, 2).join('/')) + `<main>${html}</main>` + pie();
  despues?.();
}

window.addEventListener('hashchange', () => { void render(); window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); });
visor();
void render();
