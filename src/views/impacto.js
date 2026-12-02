// ==== V1.1: Resumen de impacto (HU-01, curador) ====
// Cuatro indicadores con su variación frente al periodo anterior (artistas activos,
// contratos cerrados, % con póliza y retorno estimado), una sola gráfica de contratos por
// mes y filtros de periodo, cohorte y disciplina. Cada indicador lleva al seguimiento.

import { layoutApp, montarLayoutApp } from '../layout/app-layout.js';
import { icono } from '../ui/icons.js';
import { botonAyuda, notaAyuda, montarAyudas } from '../ui/ayuda.js';
import { DISCIPLINAS } from '../data/catalogos.js';
import { cargarEgresados, calcularIndicadores, variacion, PERIODOS, COHORTES, FILTROS_IMPACTO, filtrosActivos } from '../logic/impacto.js';
import { leer, guardar } from '../logic/almacen.js';
import { pesos, miles } from '../logic/formato.js';

const NOMBRE_MES = new Intl.DateTimeFormat('es-CO', { month: 'short' });
const COMPACTO = new Intl.NumberFormat('es-CO', { notation: 'compact', maximumFractionDigits: 1 });

const INDICADORES = [
  { id: 'activos', titulo: 'Artistas activos', ayuda: 'Egresados con al menos un contrato cerrado en el periodo.', destino: 'activo' },
  { id: 'contratos', titulo: 'Contratos cerrados', ayuda: 'Contratos confirmados en la plataforma: facturas de empresas y convocatorias adjudicadas.', destino: 'contratos' },
  { id: 'pctPoliza', titulo: 'Contratos con póliza', ayuda: 'Porcentaje de contratos en los que el equipo trabajó con póliza por evento. Mide la formalización.', destino: 'poliza' },
  { id: 'retorno', titulo: 'Retorno estimado', ayuda: 'Suma de lo que recibieron los artistas por esos contratos. Es el dinero que la formación ayudó a generar.', destino: 'ingresos' },
];

export const vistaImpacto = {
  titulo: 'Resumen de impacto',
  render: () => layoutApp('curador', 'curador-impacto', contenido({ ...FILTROS_IMPACTO, ...leer('impacto.filtros', {}) })),
  montar: (raiz) => {
    montarLayoutApp(raiz);
    montarImpacto(raiz);
  },
};

// ---- Estructura de la ventana ----
function selectFiltro(id, etiqueta, opciones, valor) {
  return `
    <div class="flex min-w-0 flex-col gap-1.5">
      <label for="${id}" class="text-[13px] font-medium text-texto">${etiqueta}</label>
      <select id="${id}" class="h-11 w-full min-w-0 rounded-lg border border-borde bg-superficie px-3 text-[15px] outline-none focus:border-marca">
        ${opciones.map(([v, t]) => `<option value="${v}" ${String(v) === String(valor) ? 'selected' : ''}>${t}</option>`).join('')}
      </select>
    </div>`;
}

function contenido(f) {
  const hora = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' }).format(new Date());
  return `
    <div class="mx-auto flex max-w-6xl flex-col gap-6 px-5 pt-6 sm:px-8 lg:pt-8">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div class="flex flex-col gap-2">
          <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Resumen de impacto</h1>
          <p class="text-texto">Cómo les va a los egresados de los programas de Comfama después de la formación.</p>
        </div>
        <p class="flex items-center gap-1.5 text-[13px] text-tenue">${icono('reiniciar', 'size-4')} Actualizado hoy a las ${hora}</p>
      </header>

      <button type="button" id="imp-mostrar-filtros" aria-expanded="false" aria-controls="imp-filtros"
        class="flex min-h-11 items-center gap-2 self-start rounded-lg border border-borde bg-superficie px-4 text-sm font-semibold sm:hidden">
        ${icono('lista', 'size-[18px]')} Filtros <span data-conteo-filtros class="rounded-full bg-marca px-2 text-[12px] text-white" hidden></span>
      </button>
      <section id="imp-filtros" aria-label="Filtros" class="hidden gap-3 data-abierto:grid sm:grid sm:grid-cols-[repeat(3,minmax(0,1fr))_auto] sm:items-end">
        ${selectFiltro('imp-meses', 'Periodo', PERIODOS.map((m) => [m, `Últimos ${m} meses`]), f.meses)}
        ${selectFiltro('imp-cohorte', 'Cohorte', [['', 'Todas las cohortes'], ...COHORTES.map((c) => [c, `ELPAUER ${c}`])], f.cohorte)}
        ${selectFiltro('imp-disciplina', 'Disciplina', [['', 'Todas las disciplinas'], ...DISCIPLINAS.map((d) => [d.id, d.nombre])], f.disciplina)}
        <button type="button" id="imp-limpiar" class="min-h-11 rounded-lg px-3 text-sm font-semibold text-marca hover:bg-marca-suave">Limpiar</button>
      </section>

      <section aria-label="Indicadores" class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" data-indicadores></section>

      <section aria-labelledby="titulo-grafica" class="flex flex-col gap-4 rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="titulo-grafica" class="text-lg font-semibold">Contratos cerrados por mes</h2>
          <span class="text-[13px] text-tenue" data-resumen-grafica></span>
        </div>
        <div data-grafica></div>
      </section>

      <p class="text-[13px] text-tenue">Datos de ejemplo del prototipo, más lo que se haga en esta demo (facturas confirmadas y convocatorias adjudicadas).</p>
    </div>`;
}

// ---- Indicador ----
function htmlIndicador(ind, total, actual, anterior, meses) {
  const enPuntos = ind.id === 'pctPoliza';
  const cambio = variacion(actual[ind.id], anterior[ind.id], enPuntos);
  const valor = ind.id === 'retorno' ? `$ ${COMPACTO.format(actual.retorno)}` : ind.id === 'pctPoliza' ? `${actual.pctPoliza} %` : miles(actual[ind.id]);
  const detalle = {
    activos: `de ${total} egresados`,
    contratos: `${miles(actual.activos ? actual.contratos / actual.activos : 0)} por artista activo`,
    pctPoliza: `${actual.contratos} contratos en total`,
    retorno: pesos(actual.retorno),
  }[ind.id];
  const sube = cambio > 0;
  const igual = cambio === 0;
  const unidad = enPuntos ? ' pts' : ' %';
  return `
    <article class="flex flex-col gap-3 rounded-2xl border border-borde bg-superficie p-5">
      <div class="flex items-center gap-1">
        <h2 class="text-[15px] font-medium text-texto">${ind.titulo}</h2>
        ${botonAyuda(`imp-ayuda-${ind.id}`, ind.titulo)}
      </div>
      ${notaAyuda(`imp-ayuda-${ind.id}`, ind.ayuda)}
      <p class="text-4xl font-bold tracking-tight tabular-nums" data-valor="${ind.id}">${valor}</p>
      <p class="text-[13px] text-tenue">${detalle}</p>
      <p class="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px]" data-cambio="${ind.id}">
        <span class="flex items-center gap-1 whitespace-nowrap font-semibold ${igual ? 'text-tenue' : sube ? 'text-exito' : 'text-error'}">
          ${igual ? '' : icono(sube ? 'subiendo' : 'bajando', 'size-4')}
          ${igual ? 'Sin cambio' : `${sube ? '+' : ''}${cambio}${unidad}`}
        </span>
        <span class="text-tenue">frente a los ${meses} meses anteriores</span>
      </p>
      <button type="button" data-ir-seguimiento="${ind.destino}" class="mt-auto flex min-h-11 items-center gap-1.5 self-start rounded-lg px-2 text-sm font-semibold text-marca hover:bg-marca-suave">
        Ver detalle ${icono('flechaDerecha', 'size-4')}
      </button>
    </article>`;
}

// ---- Gráfica de barras (HTML, sin librerías) ----
function htmlGrafica(porMes) {
  const maximo = Math.max(1, ...porMes.map((m) => m.contratos));
  const actual = porMes.at(-1).mes;
  const etiqueta = (mes) => {
    const [a, m] = mes.split('-').map(Number);
    return NOMBRE_MES.format(new Date(a, m - 1, 1)).replace('.', '');
  };
  return `
    <div class="flex h-56 items-end gap-2 border-b border-borde pb-px sm:gap-3" role="img" aria-label="Contratos por mes: ${porMes.map((m) => `${etiqueta(m.mes)} ${m.contratos}`).join(', ')}">
      ${porMes.map((m) => `
        <div class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" aria-hidden="true">
          <span class="text-[13px] font-semibold tabular-nums ${m.mes === actual ? 'text-marca' : 'text-texto'}">${m.contratos}</span>
          <span class="w-full max-w-14 rounded-t-md ${m.mes === actual ? 'bg-marca' : 'bg-marca-claro'}" style="height: ${(m.contratos / maximo) * 100}%; min-height: ${m.contratos ? 4 : 0}px"></span>
        </div>`).join('')}
    </div>
    <div class="flex gap-2 sm:gap-3" aria-hidden="true">
      ${porMes.map((m) => `<span class="min-w-0 flex-1 truncate text-center text-[12px] capitalize text-tenue">${etiqueta(m.mes)}</span>`).join('')}
    </div>
    <p class="flex items-center gap-2 text-[13px] text-tenue"><span class="size-2.5 rounded-sm bg-marca" aria-hidden="true"></span> Mes en curso (aún sin cerrar)</p>`;
}

// ---- Comportamiento ----
function montarImpacto(raiz) {
  const $ = (selector) => raiz.querySelector(selector);
  const egresados = cargarEgresados();
  const filtros = { ...FILTROS_IMPACTO, ...leer('impacto.filtros', {}) };

  const pintar = () => {
    guardar('impacto.filtros', filtros);
    const activos = filtrosActivos(filtros);
    $('[data-conteo-filtros]').textContent = activos;
    $('[data-conteo-filtros]').hidden = !activos;
    const { total, actual, anterior, porMes } = calcularIndicadores(egresados, filtros);
    $('[data-indicadores]').innerHTML = INDICADORES.map((ind) => htmlIndicador(ind, total, actual, anterior, filtros.meses)).join('');
    montarAyudas($('[data-indicadores]'));
    $('[data-grafica]').innerHTML = htmlGrafica(porMes);
    $('[data-resumen-grafica]').textContent = `${porMes.reduce((s, m) => s + m.contratos, 0)} contratos en ${filtros.meses} meses`;
  };

  const botonFiltros = $('#imp-mostrar-filtros');
  botonFiltros.addEventListener('click', () => {
    const abrir = botonFiltros.getAttribute('aria-expanded') !== 'true';
    botonFiltros.setAttribute('aria-expanded', String(abrir));
    $('#imp-filtros').toggleAttribute('data-abierto', abrir);
  });
  $('#imp-meses').addEventListener('change', (ev) => { filtros.meses = Number(ev.target.value); pintar(); });
  $('#imp-cohorte').addEventListener('change', (ev) => { filtros.cohorte = ev.target.value; pintar(); });
  $('#imp-disciplina').addEventListener('change', (ev) => { filtros.disciplina = ev.target.value; pintar(); });
  $('#imp-limpiar').addEventListener('click', () => {
    Object.assign(filtros, FILTROS_IMPACTO);
    $('#imp-meses').value = String(FILTROS_IMPACTO.meses);
    $('#imp-cohorte').value = '';
    $('#imp-disciplina').value = '';
    pintar();
  });

  // Cada indicador abre el seguimiento con los mismos filtros y el enfoque del indicador.
  $('[data-indicadores]').addEventListener('click', (ev) => {
    const boton = ev.target.closest('[data-ir-seguimiento]');
    if (!boton) return;
    guardar('seguimiento.desde', { enfoque: boton.dataset.irSeguimiento, ...filtros });
    location.hash = 'curador-seguimiento';
  });

  pintar();
}
// ==== Fin V1.1 ====
