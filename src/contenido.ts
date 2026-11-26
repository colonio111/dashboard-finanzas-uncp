// ==========================================================================
// contenido.ts — Textos, configuración de los artículos y lista de videos
// Autora: Lucia Pamela Colonio Yaringaño · Finanzas I (055D) · UNCP · 2026-II
// Todas las cifras provienen de las tablas y figuras de cada artículo.
// ==========================================================================

export type IdArticulo = 'articulo1' | 'articulo2';
export type IdCapitulo = 'introduccion' | 'antecedentes' | 'metodos' | 'resultados' | 'discusion' | 'conclusiones';

export interface Variable { clave: string; etiqueta: string; unidad: string; decimales: number; escala: 'secuencial' | 'divergente'; centro?: number; }

export interface Veredicto { hipotesis: string; evidencia: string; veredicto: string; color: string; }

export interface Capitulo {
  id: IdCapitulo;
  titulo: string;
  tiles: [string, string][];
  parrafos: string[];
  grafico?: string;            // clave de un gráfico definido en app.ts
  grafico2?: string;           // segundo gráfico, después de parrafosFinales
  figura?: [string, string];   // [archivo SVG, leyenda]
  ecuacion?: string;
  pasos?: [string, string][];
  papers?: [string, string, string, string][]; // [autores y año, título, fuente, enlace]
  veredictos?: boolean;
  parrafosFinales?: string[];
}

export interface Articulo {
  id: IdArticulo;
  ruta: '1' | '2';
  numero: string;
  etiqueta: string;
  titulo: string;
  tituloEn: string;
  portada: string;
  repo: string;
  fichas: [string, string][];
  variables: Variable[];
  mapa: string[];              // variables del mapa de calor
  filas: [string, string][];   // coeficientes clave del panel derecho
  veredictos: Veredicto[];
  figuras: [string, string][];
  capitulos: Capitulo[];
}

const VERDE = '#4f7a5a', NARANJA = '#b26a00', ROJO = '#a4493d', GRIS = '#5b6770';

export const CAPITULOS: [IdCapitulo, string][] = [
  ['introduccion', 'Introducción'],
  ['antecedentes', 'Antecedentes'],
  ['metodos', 'Materiales y métodos'],
  ['resultados', 'Resultados'],
  ['discusion', 'Discusión'],
  ['conclusiones', 'Conclusiones'],
];

export const ARTICULOS: Record<IdArticulo, Articulo> = {
  articulo1: {
    id: 'articulo1', ruta: '1', numero: 'I', etiqueta: 'Artículo I · Tema 85',
    titulo: 'Prociclicidad del apalancamiento de la banca múltiple peruana frente al ciclo del crédito y del producto, 2016–2025',
    tituloEn: 'Procyclicality of leverage in Peruvian commercial banks over the credit and output cycles, 2016–2025',
    portada: 'assets/portadas/articulo1.png',
    repo: 'https://github.com/colonio111/apalancamiento-del-sistema-bancario-peruano-y-ciclo-del-cr-dito',
    fichas: [['Periodo', '2016-01 a 2025-12'], ['Bancos', '15'], ['Observaciones', '1 800'], ['Fuentes', 'API del BCRP y SBS']],
    variables: [
      { clave: 'apalancamiento', etiqueta: 'Apalancamiento', unidad: 'veces', decimales: 2, escala: 'secuencial' },
      { clave: 'ratio_capital_global', etiqueta: 'Ratio de capital global', unidad: '%', decimales: 2, escala: 'secuencial' },
      { clave: 'morosidad', etiqueta: 'Morosidad', unidad: '%', decimales: 2, escala: 'secuencial' },
      { clave: 'crec_activo', etiqueta: 'Crecimiento anual del activo', unidad: '%', decimales: 1, escala: 'divergente', centro: 0 },
      { clave: 'activo_total', etiqueta: 'Activo total', unidad: 'mill. S/', decimales: 0, escala: 'secuencial' },
      { clave: 'patrimonio', etiqueta: 'Patrimonio', unidad: 'mill. S/', decimales: 0, escala: 'secuencial' },
    ],
    mapa: ['apalancamiento', 'ratio_capital_global', 'morosidad'],
    filas: [['Elasticidad β del sistema (H1)', '0,905***'], ['β pospandemia, 2022–2025', '0,983'], ['β con colchón alto / bajo', '0,911 / 0,996']],
    veredictos: [
      { hipotesis: 'H1 · Prociclicidad', evidencia: 'β = 0,905*** a un mes y 0,856*** a doce meses; entre 0,909 y 0,927 en todas las pruebas de robustez.', veredicto: 'Se confirma', color: VERDE },
      { hipotesis: 'H2 · Sincronía con el ciclo', evidencia: 'γ₂ = 0,278*** frente a la brecha del PBI con control de pandemia; −0,189 sin esos meses. Brecha del crédito no significativa.', veredicto: 'En parte', color: NARANJA },
      { hipotesis: 'H3 · Heterogeneidad', evidencia: 'Por periodo: 0,887 → 0,983 (p = 0,036). Por colchón: 0,911 frente a 0,996 (p = 0,059).', veredicto: 'Se confirma', color: VERDE },
    ],
    figuras: [
      ['fig_apalancamiento', 'Apalancamiento del sistema y dispersión entre bancos'],
      ['fig_mapa_calor', 'Apalancamiento por banco y año'],
      ['fig_morosidad_capital', 'Morosidad y ratio de capital global'],
      ['fig_ciclos', 'Brechas del crédito y del producto (filtro de Hamilton)'],
      ['fig_adrian_shin', 'Prueba de Adrian y Shin: apalancamiento frente al activo'],
      ['fig_beta_movil', 'Pendiente β en ventanas móviles de 36 meses'],
      ['fig_heterogeneidad', 'Heterogeneidad por periodo y por colchón de capital'],
      ['fig_respuesta_dinamica', 'Respuesta dinámica del apalancamiento'],
    ],
    capitulos: [
      {
        id: 'introduccion', titulo: 'Introducción', grafico: 'a1-sistema',
        tiles: [['Apalancamiento del sistema, ene. 2016', '10,3 veces'], ['Apalancamiento del sistema, dic. 2025', '7,2 veces'], ['Activo de los cuatro mayores bancos', '≈ 83 %']],
        parrafos: [
          'El apalancamiento contable —activo total entre patrimonio— mide cuánta deuda sostiene cada sol de capital. Cuando los bancos financian su expansión con deuda en lugar de capital, esa palanca amplifica el ciclo del crédito en ambas direcciones, un mecanismo documentado por Adrian y Shin (2010) en los intermediarios de Estados Unidos.',
          'En el Perú, entre 2016 y 2025 la banca múltiple atravesó el confinamiento de 2020, el programa Reactiva Perú, el alza de la tasa de referencia de 0,25 % a 7,75 % y la convergencia hacia Basilea III. En 2020 los balances crecieron justo mientras el producto se hundía.',
          'El objetivo del artículo es determinar en qué medida el apalancamiento operó como una palanca procíclica frente al ciclo del crédito y del producto, con datos mensuales y por banco.',
        ],
      },
      {
        id: 'antecedentes', titulo: 'Antecedentes',
        tiles: [['Artículos revisados', '20'], ['Ventana de la literatura', '2022–2026'], ['Ejes de discusión', '4']],
        parrafos: [
          'La literatura reciente se organiza en cuatro ejes. El primero estudia cómo los colchones de capital condicionan la respuesta de los bancos a los choques: en la pandemia, los bancos con poca holgura recortaron más el crédito a las pymes (Berrospide et al., 2024).',
          'El segundo eje discute la medición del ciclo crediticio. El filtro de Hodrick y Prescott genera dinámicas espurias en los extremos de la muestra, por lo que el artículo usa el filtro de Hamilton (2018).',
          'El tercero contrasta herramientas macroprudenciales y monetarias, y el cuarto reúne evidencia regional: en América Latina el apalancamiento no explica la morosidad en paneles anuales (Guillén et al., 2026).',
          'La brecha es clara: no existía una medición mensual y por banco de la prociclicidad del apalancamiento en el Perú.',
        ],
        pasos: [
          ['H1 · Prociclicidad', 'El apalancamiento crece con el activo: β > 0.'],
          ['H2 · Ciclo', 'Responde a las brechas del crédito y del producto.'],
          ['H3 · Heterogeneidad', 'Menor sensibilidad con más colchón; quiebre desde 2020.'],
          ['Datos', 'Panel mensual de 15 bancos, 2016–2025.'],
        ],
      },
      {
        id: 'metodos', titulo: 'Materiales y métodos', grafico: 'a1-brechas',
        tiles: [['Observaciones banco-mes', '1 800'], ['Reportes de la SBS', '360'], ['Errores estándar', 'Driscoll y Kraay']],
        parrafos: [
          'La base integra dos vías de extracción automatizada: la API del BCRP (crédito, PBI, tasa de referencia e IPC) y la descarga programática de los reportes mensuales de la SBS. Ambas se enlazan por la llave entidad y fecha, y cada fila se valida con la identidad activo = pasivo + patrimonio.',
          'Las brechas del crédito y del producto se obtienen con el filtro de Hamilton. La prueba de Adrian y Shin estima la elasticidad del apalancamiento frente al activo con efectos fijos por banco.',
        ],
        ecuacion: 'Δ ln Lᵢₜ = αᵢ + β · Δ ln Aᵢₜ + δ′ Xᵢ,ₜ₋₁ + εᵢₜ',
      },
      {
        id: 'resultados', titulo: 'Resultados', grafico: 'a1-beta',
        tiles: [['Elasticidad β (H1)', '0,905***'], ['Brecha del PBI, γ₂ (H2)', '0,278***'], ['β pospandemia (H3)', '0,983']],
        parrafos: [
          'Cada aumento de 1 % en el activo eleva el apalancamiento en alrededor de 0,91 %: el patrimonio absorbe solo una fracción de la expansión y la deuda financia el resto. La elasticidad se mantiene entre 0,909 y 0,927 en todas las pruebas de robustez.',
          'Frente al ciclo, la asociación con la brecha del producto (0,278) depende del episodio de 2020–2021 y pierde significancia al excluir esos meses. La brecha del crédito no resulta significativa.',
          'La β móvil muestra que la prociclicidad se intensificó con los años, hasta alcanzar la unidad en 2025.',
        ],
      },
      {
        id: 'discusion', titulo: 'Discusión', grafico: 'a1-heterogeneidad',
        tiles: [['β prepandemia → pospandemia', '0,887 → 0,983'], ['Diferencia entre periodos', 'p = 0,036'], ['Colchón alto frente a bajo', 'p = 0,059']],
        parrafos: [
          'Los resultados coinciden con Adrian y Shin (2010): en la banca peruana el apalancamiento se mueve casi uno a uno con el activo. A diferencia de la evidencia anual para economías emergentes, la frecuencia mensual permite ver que la sensibilidad aumentó después de la pandemia.',
          'Los bancos con más colchón de capital muestran una sensibilidad menor (0,911 frente a 0,996), en línea con Berrospide et al. (2024), aunque la diferencia es significativa solo al 10 %.',
        ],
      },
      {
        id: 'conclusiones', titulo: 'Conclusiones', veredictos: true,
        tiles: [],
        parrafos: [
          'El apalancamiento de la banca múltiple peruana opera como una palanca procíclica: amplifica casi uno a uno cada expansión del activo sobre una base patrimonial que crece poco.',
          'Estos resultados justifican el uso activo de los colchones prudenciales y una vigilancia mensual del apalancamiento por entidad. Quedan abiertas tres rutas: extender el análisis a las cajas municipales y financieras, usar valoraciones de mercado y estimar modelos de umbral.',
        ],
      },
    ],
  },

  articulo2: {
    id: 'articulo2', ruta: '2', numero: 'II', etiqueta: 'Artículo II · Complementario al Tema 85',
    titulo: 'Excedente de capital regulatorio y oferta de crédito de la banca múltiple peruana en la transición a Basilea III, 2016–2025',
    tituloEn: 'Regulatory capital surplus and credit supply of Peruvian commercial banks during the transition to Basel III, 2016–2025',
    portada: 'assets/portadas/articulo2.png',
    repo: 'https://github.com/colonio111/excedente-capital-banca-peruana-basilea-iii',
    fichas: [['Periodo', '2016-01 a 2025-12'], ['Bancos', '15'], ['Observaciones', '1 800'], ['Fuentes', 'API del BCRP y SBS']],
    variables: [
      { clave: 'excedente_capital', etiqueta: 'Excedente de capital', unidad: 'p. p.', decimales: 2, escala: 'divergente', centro: 0 },
      { clave: 'ratio_capital_global', etiqueta: 'Ratio de capital global', unidad: '%', decimales: 2, escala: 'secuencial' },
      { clave: 'crec_credito', etiqueta: 'Crecimiento real del crédito', unidad: '%', decimales: 1, escala: 'divergente', centro: 0 },
      { clave: 'densidad_apr', etiqueta: 'Densidad de los APR', unidad: '%', decimales: 1, escala: 'secuencial' },
      { clave: 'ratio_cet1', etiqueta: 'Ratio CET1 (desde 2023)', unidad: '%', decimales: 2, escala: 'secuencial' },
    ],
    mapa: ['excedente_capital', 'ratio_capital_global', 'crec_credito'],
    filas: [['Excedente y crédito, β (H1)', '0,605 (p = 0,11)'], ['Diferencia a 18 meses (H2)', '−7,79 (p = 0,051)'], ['Aporte del capital al ratio (H4)', '+23,18']],
    veredictos: [
      { hipotesis: 'H1 · Excedente y crédito', evidencia: 'β = 0,605 (p = 0,11); 0,184** en la versión mensual y 1,224*** sin Alfin Banco.', veredicto: 'En parte', color: NARANJA },
      { hipotesis: 'H2 · Canal del capital', evidencia: 'A 18 meses, −7,79 por una desviación estándar de excedente (p = 0,051): signo opuesto al esperado.', veredicto: 'No se confirma', color: ROJO },
      { hipotesis: 'H3 · Alza del límite', evidencia: '+6,6** tras abril de 2023, pero los grupos ya divergían antes y el placebo de 2018 da −12,4***.', veredicto: 'No identificada', color: GRIS },
      { hipotesis: 'H4 · Recomposición', evidencia: '14,25 = 23,18 (capital) − 0,81 (densidad) − 8,12 (tamaño), entre marzo de 2023 y diciembre de 2025.', veredicto: 'Se confirma', color: VERDE },
    ],
    figuras: [
      ['fig_marco_regulatorio', 'Capital regulatorio del sistema y tasas de interés'],
      ['fig_densidad_apr', 'Densidad de los activos ponderados por riesgo'],
      ['fig_excedente_bancos', 'Excedente de capital por banco y año'],
      ['fig_h1_dispersion', 'Excedente rezagado y crecimiento del crédito (H1)'],
      ['fig_h2_proyecciones', 'Respuesta del crédito a la tasa de referencia (H2)'],
      ['fig_h3_eventos', 'Estudio de eventos del alza del límite (H3)'],
      ['fig_h4_descomposicion', 'Descomposición del cambio del ratio de capital (H4)'],
      ['fig_capital_bancos', 'Ratio de capital y límite global por banco'],
      ['fig_robustez', 'Coeficientes de las pruebas de robustez'],
    ],
    capitulos: [
      {
        id: 'introduccion', titulo: 'Introducción', grafico: 'a2-sistema',
        tiles: [['Límite global en 2021–2022', '8 %'], ['Ratio de capital, dic. 2025', '17,95 %'], ['Excedente del sistema', '3,9 a 8,6 p. p.']],
        parrafos: [
          'En abril de 2021, frente a la pandemia, el límite global de capital bajó de 10 % a 8 % de los activos ponderados por riesgo. La adecuación a Basilea III fijó luego un regreso escalonado al 10 %, con nuevos ponderadores desde enero de 2023, pero el cronograma se postergó dos veces y el 10 % recién volvió en marzo de 2025.',
          'Lo que importa para prestar no es el nivel del ratio, sino la holgura sobre el mínimo: el excedente de capital. El artículo pregunta en qué medida ese excedente condicionó la oferta de crédito de cada banco, su respuesta a la política monetaria y su forma de ajuste durante la transición.',
        ],
      },
      {
        id: 'antecedentes', titulo: 'Antecedentes',
        tiles: [['Artículos revisados', '10'], ['Ventana de la literatura', '2022–2025'], ['Ejes de discusión', '4']],
        parrafos: [
          'Los bancos cerca de sus colchones recortaron el crédito en la pandemia, en Europa y en Estados Unidos; liberar capital sostuvo el crédito, y ante un requisito más alto los bancos usan primero su holgura. El costo de más capital depende del estado: es pequeño cuando hay utilidades y excedente.',
          'En el Perú, un requerimiento adicional por concentración contrajo el crédito más riesgoso, pero no existía una medición mensual del excedente de cada banco frente al mínimo que efectivamente rigió.',
        ],
        papers: [
          ['Dursun-de Neef et al. (2023)', 'Colchones de capital contracíclicos y oferta de crédito: evidencia de la crisis de la COVID-19', 'Journal of Banking & Finance', 'https://doi.org/10.1016/j.jbankfin.2023.106930'],
          ['Acosta et al. (2025)', 'Efectos de la regulación de capital en la banca sobre su oferta de crédito', 'Banco Central de Chile', 'https://www.bcentral.cl'],
          ['Cuba (2024)', 'Efectos del requerimiento de capital por concentración de mercado sobre la oferta de créditos', 'BCRP, DT 2024-004', 'https://www.bcrp.gob.pe/docs/Publicaciones/Documentos-de-Trabajo/2024/documento-de-trabajo-004-2024.pdf'],
          ['Couaillier et al. (2022)', '¡Precaución, no cruzar! Colchones de capital y crédito en tiempos de COVID-19', 'BCE, WP 2644', 'https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp2644~7d82c23abf.en.pdf'],
          ['Berrospide et al. (2024)', 'La usabilidad de los colchones de capital y los choques de crédito a las pymes', 'Int. Journal of Central Banking', 'https://www.ijcb.org/journal/v20n3/usability-bank-capital-buffers-and-credit-supply-shocks-smes-during-pandemic'],
          ['Abbondanza et al. (2025)', 'El impacto de los requisitos de capital sobre el capital bancario', 'BCE, WP 3128', 'https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp3128~e95071d333.en.pdf'],
          ['Lang y Menno (2023)', 'El impacto, dependiente del estado, de los cambios en los requisitos de capital', 'BCE, WP 2828', 'https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp2828~9c4e7428de.en.pdf'],
          ['Paz (2022)', 'Heterogeneidad de la capitalización bancaria y política monetaria', 'Banco de España, DT 2234', 'https://www.bde.es/f/webbde/SES/Secciones/Publicaciones/PublicacionesSeriadas/DocumentosTrabajo/22/Files/dt2234e.pdf'],
          ['Fernández Rojas (2024)', 'Política monetaria, heterogeneidad bancaria y propensión marginal a prestar', 'BCRP, DT 2024-018', 'https://investigacion.bcrp.gob.pe/en/research/working-papers/dt-2024/dt-2024-018-en'],
          ['Acurio et al. (2023)', 'El impacto de REACTIVA en la economía real y en la asunción de riesgos', 'BCRP, DT 2023-005', 'https://www.bcrp.gob.pe/docs/Publicaciones/Documentos-de-Trabajo/2023/documento-de-trabajo-005-2023.pdf'],
        ],
      },
      {
        id: 'metodos', titulo: 'Materiales y métodos',
        tiles: [['Series del BCRP (API)', '6'], ['Reportes de la SBS', '360'], ['Observaciones banco-mes', '1 800']],
        parrafos: [
          'El excedente de capital es el ratio de capital global de cada banco menos el límite global vigente ese mes, reconstruido desde las normas porque no existe como serie publicada. Cada fila se valida con la identidad ratio = patrimonio efectivo / APR, y la base final lleva una huella SHA-256.',
        ],
        pasos: [
          ['Vía 1 · API', 'Seis series mensuales del BCRP en JSON.'],
          ['Vía 2 · SBS', '360 reportes B-2201, B-2401 y B-2402.'],
          ['Integración', 'Llave entidad + fecha, límite global y tres identidades.'],
          ['Análisis', 'Efectos fijos, proyecciones locales, eventos y descomposición.'],
        ],
        ecuacion: 'Δ₁₂ ln Cᵢₜ = αᵢ + τₜ + β · Eᵢ,ₜ₋₁₂ + δ′ Xᵢ,ₜ₋₁₂ + εᵢₜ        Δ ln RCG = Δ ln PE − Δ ln (APR/A) − Δ ln A',
        parrafosFinales: [
          'H1 se estima con efectos fijos por banco y por mes y errores de Driscoll y Kraay; H2 con proyecciones locales de Jordà (2005); H3 con diferencias en diferencias y un estudio de eventos con placebo en 2018; H4 con la descomposición contable de Cohen y Scatigna (2016).',
        ],
      },
      {
        id: 'resultados', titulo: 'Resultados', grafico: 'a2-h4', grafico2: 'a2-h2',
        tiles: [['Excedente y crédito, β (H1)', '0,605'], ['Diferencia a 18 meses (H2)', '−7,79'], ['Aporte del capital (H4)', '+23,18']],
        parrafos: [
          'El excedente rezagado se asocia con más crecimiento del crédito, pero el vínculo es moderado: β = 0,605 (p = 0,11), y se vuelve significativo al excluir a Alfin Banco (1,224***).',
          'Entre marzo de 2023 y diciembre de 2025 el ratio de capital del sistema subió 14,25 puntos logarítmicos. Todo ese aumento vino del patrimonio efectivo (+23,18); la densidad de riesgo apenas restó (−0,81) y el tamaño del balance restó 8,12. El ajuste no se hizo recortando crédito.',
        ],
        parrafosFinales: [
          'Frente a las alzas de la tasa de referencia, los bancos con más excedente no amortiguaron mejor su crédito: a 18 meses la diferencia es de −7,79 (p = 0,051), con el signo opuesto al de H2.',
        ],
      },
      {
        id: 'discusion', titulo: 'Discusión', figura: ['fig_robustez', 'Coeficientes de robustez de H1 y H3 con intervalos al 95 %. En gris, los placebos de 2018.'],
        tiles: [['Placebo de 2018 (H3)', '−12,4***'], ['Menor excedente, dic. 2025', '4,0 p. p.'], ['Alfin Banco bajo el mínimo', '13 meses']],
        parrafos: [
          'La evidencia peruana confirma que la holgura importa, como en Couaillier et al. (2022) y Berrospide et al. (2024), pero con excedentes amplios el mínimo rara vez fue la restricción activa. La ausencia de un canal del capital frente a la tasa coincide con Paz (2022), que encuentra que los bancos más capitalizados pueden ser más sensibles a la política monetaria.',
          'El fracaso de H3 muestra los límites de los datos agregados por banco: los grupos de bajo y alto excedente ya divergían antes del alza, y el placebo de 2018 es igual de grande. Medir con rigor el efecto del requisito exige datos a nivel de deudor, como los que usó Cuba (2024).',
        ],
      },
      {
        id: 'conclusiones', titulo: 'Conclusiones', veredictos: true,
        tiles: [],
        parrafos: [
          'La transición a Basilea III en la banca múltiple peruana fue ordenada: el patrimonio efectivo explicó todo el aumento del ratio desde 2023, y el crédito no fue la variable de ajuste.',
          'Para la política prudencial se recomiendan colchones con reglas de activación y liberación anunciadas, un indicador por banco del excedente sobre el requerimiento total y el acceso anonimizado al registro de deudores para evaluar las próximas etapas de Basilea III.',
        ],
      },
    ],
  },
};

export interface Video { archivo: string; articulo: IdArticulo; titulo: string; descripcion: string; duracion: string; }

export const VIDEOS: Video[] = [
  { archivo: 'video_01_capital_y_limite', articulo: 'articulo2', titulo: 'El mínimo de capital se movió; la banca nunca se acercó a él', descripcion: 'El ratio de capital global del sistema avanza mes a mes frente al límite global, que baja a 8 % en 2021 y vuelve por escalones al 10 %.', duracion: '18 s' },
  { archivo: 'video_02_excedente_por_banco', articulo: 'articulo2', titulo: 'Cada banco con su propia holgura', descripcion: 'El excedente de capital de los 15 bancos, mes a mes. Alfin Banco es el único que cae por debajo del mínimo, en 2021–2022.', duracion: '19 s' },
  { archivo: 'video_03_descomposicion_h4', articulo: 'articulo2', titulo: 'El ratio de capital subió por más patrimonio', descripcion: 'La descomposición de H4 se arma pieza por pieza: capital, densidad de riesgo y tamaño del balance.', duracion: '14 s' },
  { archivo: 'video_04_tasa_y_excedente_h2', articulo: 'articulo2', titulo: 'Más capital no amortiguó las alzas de la tasa', descripcion: 'Las proyecciones locales de H2 se dibujan de 0 a 24 meses, con sus bandas de confianza al 90 % y 95 %.', duracion: '16 s' },
  { archivo: 'video_05_apalancamiento_articulo1', articulo: 'articulo1', titulo: 'Los bancos se desapalancaron, salvo en la pandemia', descripcion: 'El apalancamiento del sistema baja de 10,3 a 7,2 veces, con el repunte de 2020, cuando el activo creció 24,3 % y el patrimonio, 1,7 %.', duracion: '18 s' },
  { archivo: 'video_06_beta_movil_articulo1', articulo: 'articulo1', titulo: 'La prociclicidad subió con los años', descripcion: 'La pendiente β de Adrian y Shin en ventanas móviles de 36 meses pasa de 0,84 a 1,00.', duracion: '16 s' },
];
