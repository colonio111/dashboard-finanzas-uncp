// ==========================================================================
// graficos.ts — Gráficos SVG interactivos del dashboard (sin librerías externas)
// Autora: Lucia Pamela Colonio Yaringaño · Finanzas I (055D) · UNCP · 2026-II
// ==========================================================================

export const COLOR = {
  tinta: '#262522', suave: '#6e6861', tenue: '#8d867e', linea: '#e3ded7', crema: '#f7f5f1', superficie: '#fffdfa',
  bronce: '#a4774c', bronceOscuro: '#775533', azul: '#183d54', azulSuave: '#c9d6de', azulMedio: '#6f8fa3',
  rojo: '#a4493d', gris: '#a8a29a', verde: '#4f7a5a',
};

const NS = 'http://www.w3.org/2000/svg';
const MESES = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'set.', 'oct.', 'nov.', 'dic.'];

export type Valor = number | null;

/** Número con coma decimal, espacio de miles y signo menos tipográfico (como en los artículos). */
export function num(v: Valor | undefined, d = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  const [ent, dec] = Math.abs(v).toFixed(d).split('.');
  const miles = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (v < 0 ? '−' : '') + miles + (dec ? ',' + dec : '');
}

export function mes(fecha: string): string {
  const [a, m] = fecha.split('-');
  return `${MESES[Number(m) - 1]} ${a}`;
}

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, padre?: Element): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (padre) padre.appendChild(e);
  return e;
}

/** Marcas "bonitas" para un eje. */
function marcas(min: number, max: number, n = 5): number[] {
  const rango = max - min || 1;
  const paso0 = rango / n;
  const mag = 10 ** Math.floor(Math.log10(paso0));
  const paso = [1, 2, 2.5, 5, 10].map(f => f * mag).find(p => p >= paso0) ?? mag * 10;
  const ini = Math.ceil(min / paso) * paso;
  const salida: number[] = [];
  for (let v = ini; v <= max + 1e-9; v += paso) salida.push(Number(v.toFixed(10)));
  return salida;
}

function decimalesDe(paso: number): number {
  return paso >= 1 ? 0 : paso >= 0.1 ? 1 : 2;
}

export interface Serie {
  nombre: string;
  valores: Valor[];
  color: string;
  ancho?: number;
  guiones?: string;
  escalon?: boolean;
  banda?: { inf: Valor[]; sup: Valor[]; opacidad?: number }[];
  area?: Valor[];          // relleno entre esta serie y `area`
}

export interface OpcionesLinea {
  x: (string | number)[];
  series: Serie[];
  unidad: string;
  decimales: number;
  alto?: number;
  etiquetaX?: (v: string | number) => string;
  marcasX?: (string | number)[];
  cero?: boolean;
  tituloX?: string;
}

/** Gráfico de líneas con cursor, tooltip y bandas. Devuelve el SVG creado. */
export function lineas(contenedor: HTMLElement, o: OpcionesLinea): SVGSVGElement {
  contenedor.innerHTML = '';
  const W = 640, H = o.alto ?? 260, m = { t: 12, r: 14, b: o.tituloX ? 42 : 26, l: 46 };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' });
  svg.dataset.nombres = o.series.map(x => x.nombre).join('|');
  contenedor.appendChild(svg);
  const todos = o.series.flatMap(s => [...s.valores, ...(s.banda ?? []).flatMap(b => [...b.inf, ...b.sup])])
    .filter((v): v is number => v !== null && Number.isFinite(v));
  let ymin = Math.min(...todos), ymax = Math.max(...todos);
  if (o.cero) { ymin = Math.min(ymin, 0); ymax = Math.max(ymax, 0); }
  const pad = (ymax - ymin) * 0.08 || 1;
  ymin -= pad; ymax += pad;
  const ys = marcas(ymin, ymax, 5);
  ymin = Math.min(ymin, ys[0]); ymax = Math.max(ymax, ys[ys.length - 1]);
  const n = o.x.length;
  const X = (i: number) => m.l + (i / Math.max(1, n - 1)) * (W - m.l - m.r);
  const Y = (v: number) => m.t + (1 - (v - ymin) / (ymax - ymin)) * (H - m.t - m.b);
  const dy = decimalesDe(ys.length > 1 ? ys[1] - ys[0] : 1);

  for (const v of ys) {
    el('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), stroke: COLOR.linea, 'stroke-width': 1 }, svg);
    const t = el('text', { x: m.l - 8, y: Y(v) + 3.5, 'text-anchor': 'end', class: 'tick' }, svg);
    t.textContent = num(v, dy);
  }
  if (o.cero && ymin < 0 && ymax > 0) el('line', { x1: m.l, x2: W - m.r, y1: Y(0), y2: Y(0), stroke: COLOR.suave, 'stroke-width': 1 }, svg);
  const etq = o.etiquetaX ?? (v => String(v));
  const mx = o.marcasX ?? o.x.filter((_, i) => i % Math.ceil(n / 6) === 0);
  for (const v of mx) {
    const i = o.x.indexOf(v);
    if (i < 0) continue;
    const t = el('text', { x: X(i), y: H - m.b + 17, 'text-anchor': 'middle', class: 'tick' }, svg);
    t.textContent = etq(v);
  }
  if (o.tituloX) {
    const t = el('text', { x: (m.l + W - m.r) / 2, y: H - 6, 'text-anchor': 'middle', class: 'tick' }, svg);
    t.textContent = o.tituloX;
  }

  const camino = (vals: Valor[], escalon = false) => {
    let d = '', abierto = false;
    vals.forEach((v, i) => {
      if (v === null || !Number.isFinite(v)) { abierto = false; return; }
      if (!abierto) { d += `M${X(i)},${Y(v)}`; abierto = true; }
      else if (escalon) d += `H${X(i)}V${Y(v)}`;
      else d += `L${X(i)},${Y(v)}`;
    });
    return d;
  };
  const area = (sup: Valor[], inf: Valor[]) => {
    const idx = sup.map((v, i) => i).filter(i => sup[i] !== null && inf[i] !== null);
    if (!idx.length) return '';
    return 'M' + idx.map(i => `${X(i)},${Y(sup[i] as number)}`).join('L') + 'L' +
      idx.slice().reverse().map(i => `${X(i)},${Y(inf[i] as number)}`).join('L') + 'Z';
  };
  for (const s of o.series) {
    for (const b of s.banda ?? []) el('path', { d: area(b.sup, b.inf), fill: s.color, opacity: b.opacidad ?? 0.16 }, svg);
    if (s.area) el('path', { d: area(s.valores, s.area), fill: COLOR.azulSuave, opacity: 0.55 }, svg);
  }
  for (const s of o.series) {
    el('path', {
      d: camino(s.valores, s.escalon), fill: 'none', stroke: s.color, 'stroke-width': s.ancho ?? 2,
      'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...(s.guiones ? { 'stroke-dasharray': s.guiones } : {}),
    }, svg);
  }

  // Cursor y tooltip
  const guia = el('line', { y1: m.t, y2: H - m.b, stroke: COLOR.tenue, 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0 }, svg);
  const puntos = o.series.map(s => el('circle', { r: 4, fill: s.color, stroke: '#fff', 'stroke-width': 2, opacity: 0 }, svg));
  const tip = document.createElement('div');
  tip.className = 'tip';
  contenedor.appendChild(tip);
  const zona = el('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, fill: 'transparent' }, svg);
  const mover = (ev: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    const px = ((ev.clientX - r.left) / r.width) * W;
    const i = Math.max(0, Math.min(n - 1, Math.round(((px - m.l) / (W - m.l - m.r)) * (n - 1))));
    guia.setAttribute('x1', String(X(i))); guia.setAttribute('x2', String(X(i))); guia.setAttribute('opacity', '1');
    let html = `<b>${etq(o.x[i])}</b>`;
    o.series.forEach((s, k) => {
      const v = s.valores[i];
      const p = puntos[k];
      if (v === null || !Number.isFinite(v)) { p.setAttribute('opacity', '0'); return; }
      p.setAttribute('cx', String(X(i))); p.setAttribute('cy', String(Y(v))); p.setAttribute('opacity', '1');
      html += `<div><i style="background:${s.color}"></i>${s.nombre}: <b style="display:inline">${num(v, o.decimales)}</b> ${o.unidad}</div>`;
    });
    tip.innerHTML = html;
    const izq = (X(i) / W) * r.width;
    tip.style.left = `${izq > r.width * 0.6 ? izq - tip.offsetWidth - 14 : izq + 14}px`;
    tip.style.top = '8px';
    tip.style.opacity = '1';
  };
  zona.addEventListener('pointermove', mover);
  zona.addEventListener('pointerleave', () => { tip.style.opacity = '0'; guia.setAttribute('opacity', '0'); puntos.forEach(p => p.setAttribute('opacity', '0')); });
  return svg;
}

export interface Barra { etiqueta: string; partes: { nombre: string; valor: number; color: string }[]; total?: number }

/** Barras apiladas con signo (aportes positivos hacia arriba, negativos hacia abajo) y rombo del total. */
export function barrasApiladas(contenedor: HTMLElement, barras: Barra[], unidad: string, decimales = 2): SVGSVGElement {
  contenedor.innerHTML = '';
  const W = 640, H = 290, m = { t: 14, r: 10, b: 46, l: 44 };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' });
  contenedor.appendChild(svg);
  let ymin = 0, ymax = 0;
  for (const b of barras) {
    ymax = Math.max(ymax, b.partes.filter(p => p.valor > 0).reduce((a, p) => a + p.valor, 0));
    ymin = Math.min(ymin, b.partes.filter(p => p.valor < 0).reduce((a, p) => a + p.valor, 0));
  }
  const ys = marcas(ymin * 1.08, ymax * 1.08, 5);
  ymin = Math.min(ymin, ys[0]); ymax = Math.max(ymax, ys[ys.length - 1]);
  const Y = (v: number) => m.t + (1 - (v - ymin) / (ymax - ymin)) * (H - m.t - m.b);
  for (const v of ys) {
    el('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), stroke: v === 0 ? COLOR.suave : COLOR.linea }, svg);
    const t = el('text', { x: m.l - 8, y: Y(v) + 3.5, 'text-anchor': 'end', class: 'tick' }, svg);
    t.textContent = num(v, 0);
  }
  const ancho = (W - m.l - m.r) / barras.length;
  const tip = document.createElement('div');
  tip.className = 'tip';
  contenedor.appendChild(tip);
  barras.forEach((b, i) => {
    const cx = m.l + ancho * (i + 0.5);
    let pos = 0, neg = 0;
    const g = el('g', {}, svg);
    for (const p of b.partes) {
      const base = p.valor >= 0 ? pos : neg;
      const tope = base + p.valor;
      el('rect', { x: cx - ancho * 0.28, width: ancho * 0.56, y: Y(Math.max(base, tope)), height: Math.abs(Y(base) - Y(tope)), fill: p.color }, g);
      if (p.valor >= 0) pos = tope; else neg = tope;
    }
    if (b.total !== undefined) {
      const y = Y(b.total);
      el('path', { d: `M${cx},${y - 7}L${cx + 7},${y}L${cx},${y + 7}L${cx - 7},${y}Z`, fill: '#fff', stroke: COLOR.tinta, 'stroke-width': 1.6 }, g);
    }
    b.etiqueta.split('\n').forEach((linea, k) => {
      const t = el('text', { x: cx, y: H - m.b + 17 + k * 13, 'text-anchor': 'middle', class: 'tick' }, svg);
      t.textContent = linea;
    });
    const zona = el('rect', { x: cx - ancho / 2, y: m.t, width: ancho, height: H - m.t - m.b, fill: 'transparent' }, svg);
    zona.addEventListener('pointerenter', () => {
      tip.innerHTML = `<b>${b.etiqueta.replace('\n', ' · ')}</b>` + b.partes.map(p =>
        `<div><i style="background:${p.color}"></i>${p.nombre}: <b style="display:inline">${num(p.valor, decimales)}</b></div>`).join('') +
        (b.total !== undefined ? `<div>Cambio total: <b style="display:inline">${num(b.total, decimales)}</b> ${unidad}</div>` : '');
      const r = svg.getBoundingClientRect();
      const izq = (cx / W) * r.width;
      tip.style.left = `${izq > r.width * 0.55 ? izq - tip.offsetWidth - 20 : izq + 20}px`;
      tip.style.top = '10px';
      tip.style.opacity = '1';
    });
    zona.addEventListener('pointerleave', () => { tip.style.opacity = '0'; });
  });
  return svg;
}

/** Intervalos de confianza horizontales (estimación ± IC 95 %). */
export function intervalos(contenedor: HTMLElement, filas: { etiqueta: string; valor: number; inf: number; sup: number; color?: string }[],
  referencia: number | null, decimales = 3): SVGSVGElement {
  contenedor.innerHTML = '';
  const W = 640, alto = 34, m = { t: 10, r: 20, b: 26, l: 230 };
  const H = m.t + m.b + filas.length * alto;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' });
  contenedor.appendChild(svg);
  const lo = Math.min(...filas.map(f => f.inf), referencia ?? Infinity), hi = Math.max(...filas.map(f => f.sup), referencia ?? -Infinity);
  const xs = marcas(lo - (hi - lo) * 0.05, hi + (hi - lo) * 0.05, 5);
  const xmin = Math.min(xs[0], lo), xmax = Math.max(xs[xs.length - 1], hi);
  const X = (v: number) => m.l + ((v - xmin) / (xmax - xmin)) * (W - m.l - m.r);
  for (const v of xs) {
    el('line', { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, stroke: COLOR.linea }, svg);
    const t = el('text', { x: X(v), y: H - 8, 'text-anchor': 'middle', class: 'tick' }, svg);
    t.textContent = num(v, decimalesDe(xs[1] - xs[0]));
  }
  if (referencia !== null) el('line', { x1: X(referencia), x2: X(referencia), y1: m.t, y2: H - m.b, stroke: COLOR.bronce, 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }, svg);
  filas.forEach((f, i) => {
    const y = m.t + alto * (i + 0.5);
    const c = f.color ?? COLOR.azul;
    el('line', { x1: X(f.inf), x2: X(f.sup), y1: y, y2: y, stroke: c, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, svg);
    el('circle', { cx: X(f.valor), cy: y, r: 5, fill: c, stroke: '#fff', 'stroke-width': 2 }, svg);
    const t = el('text', { x: m.l - 12, y: y + 4, 'text-anchor': 'end', class: 'tick' }, svg);
    t.textContent = f.etiqueta;
    t.setAttribute('style', 'font-size:12px;fill:#262522');
    const v = el('text', { x: X(f.sup) + 8, y: y + 4, class: 'tick' }, svg);
    v.textContent = num(f.valor, decimales);
  });
  return svg;
}

// ---------------------------------------------------------------- Descargas

function descargar(nombre: string, blob: Blob): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
}

/** Exporta un SVG del dashboard como PNG (2×, fondo blanco y fuentes del sitio). */
export function descargarPNG(svg: SVGSVGElement, nombre: string, titulo: string): void {
  const copia = svg.cloneNode(true) as SVGSVGElement;
  const [, , w, h] = (svg.getAttribute('viewBox') ?? '0 0 640 260').split(' ').map(Number);
  const estilo = document.createElementNS(NS, 'style');
  estilo.textContent = `.tick{font:500 10.5px 'DM Sans',Arial,sans-serif;fill:#8d867e}`;
  copia.insertBefore(estilo, copia.firstChild);
  copia.querySelectorAll('rect[fill="transparent"]').forEach(r => r.remove());
  copia.setAttribute('width', String(w)); copia.setAttribute('height', String(h));
  const datos = new XMLSerializer().serializeToString(copia);
  const img = new Image();
  img.onload = () => {
    const k = 2, sup = 44;
    const lienzo = document.createElement('canvas');
    lienzo.width = (w + 40) * k; lienzo.height = (h + sup + 30) * k;
    const c = lienzo.getContext('2d')!;
    c.scale(k, k);
    c.fillStyle = '#fffdfa'; c.fillRect(0, 0, w + 40, h + sup + 30);
    c.fillStyle = '#262522'; c.font = "400 16px 'Libre Baskerville', Georgia, serif";
    c.fillText(titulo, 20, 30);
    c.drawImage(img, 20, sup, w, h);
    c.fillStyle = '#8d867e'; c.font = "500 10px 'DM Sans', Arial, sans-serif";
    c.fillText('Lucia Pamela Colonio Yaringaño · Finanzas I · UNCP · Datos: SBS y BCRP', 20, h + sup + 20);
    lienzo.toBlob(b => b && descargar(nombre + '.png', b), 'image/png');
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(datos);
}

/** Exporta columnas como CSV (separador punto y coma y coma decimal, para Excel en español). */
export function descargarCSV(nombre: string, columnas: Record<string, (string | number | null)[]>): void {
  const claves = Object.keys(columnas);
  const n = Math.max(...claves.map(k => columnas[k].length));
  const filas = [claves.join(';')];
  for (let i = 0; i < n; i++) {
    filas.push(claves.map(k => {
      const v = columnas[k][i];
      return v === null || v === undefined ? '' : typeof v === 'number' ? String(v).replace('.', ',') : `"${String(v).replace(/"/g, '""')}"`;
    }).join(';'));
  }
  descargar(nombre + '.csv', new Blob(['﻿' + filas.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
}
