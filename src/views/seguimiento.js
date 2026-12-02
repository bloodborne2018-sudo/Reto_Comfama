// ==== V1.2: Seguimiento de egresados (HU-01, curador) ====
// Tabla de egresados con contratos, pólizas, ingresos, último contrato y estado (activo,
// sin contratos en 90 días o póliza vencida). Comparte filtros con el resumen (V1.1),
// tiene búsqueda, orden por columna y exportación a CSV. En celular se ve como tarjetas.
// Si se llega desde un indicador del resumen, se abre con ese enfoque.

import { layoutApp, montarLayoutApp } from '../layout/app-layout.js';
import { icono } from '../ui/icons.js';
import { escapar } from '../ui/campos.js';
import { mostrarAviso } from '../ui/aviso.js';
import { descargarArchivo } from '../ui/pdf.js';
import { DISCIPLINAS, ESTADOS_EGRESADO, disciplina } from '../data/catalogos.js';
import { cargarEgresados, filtrarEgresados, datosEgresado, csvSeguimiento, PERIODOS, COHORTES, FILTROS_IMPACTO, filtrosActivos } from '../logic/impacto.js';
import { leer, guardar, borrar } from '../logic/almacen.js';
import { pesos, fecha } from '../logic/formato.js';

const ENFOQUES = {
  activo: { texto: 'Viniste desde «Artistas activos»: se muestran quienes cerraron al menos un contrato en el periodo.', estado: '', soloConContratos: true, orden: ['contratos', 'desc'] },
  contratos: { texto: 'Viniste desde «Contratos cerrados»: ordenado por número de contratos.', estado: '', orden: ['contratos', 'desc'] },
  poliza: { texto: 'Viniste desde «Contratos con póliza»: primero quienes menos usan la póliza.', estado: '', orden: ['pctPoliza', 'asc'] },
  ingresos: { texto: 'Viniste desde «Retorno estimado»: ordenado por ingresos.', estado: '', orden: ['ingresos', 'desc'] },
};

const COLUMNAS = [
  { id: 'nombre', titulo: 'Artista' },
  { id: 'cohorte', titulo: 'Cohorte' },
  { id: 'contratos', titulo: 'Contratos', numero: true },
  { id: 'pctPoliza', titulo: 'Con póliza', numero: true },
  { id: 'ingresos', titulo: 'Ingresos', numero: true },
  { id: 'ultimo', titulo: 'Último contrato' },
  { id: 'estado', titulo: 'Estado' },
];

export const vistaSeguimiento = {
  titulo: 'Seguimiento',
  render: () => layoutApp('curador', 'curador-seguimiento', contenido()),
  montar: (raiz) => {
    montarLayoutApp(raiz);
    montarSeguimiento(raiz);
  },
};

// ---- Estructura de la ventana ----
function selectFiltro(id, etiqueta, opciones) {
  return `
    <div class="flex min-w-0 flex-col gap-1.5">
      <label for="${id}" class="text-[13px] font-medium text-texto">${etiqueta}</label>
      <select id="${id}" class="h-11 w-full min-w-0 rounded-lg border border-borde bg-superficie px-3 text-[15px] outline-none focus:border-marca">
        ${opciones.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}
      </select>
    </div>`;
}

function contenido() {
  return `
    <div class="mx-auto flex max-w-6xl flex-col gap-5 px-5 pt-6 sm:px-8 lg:pt-8">
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div class="flex flex-col gap-2">
          <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Seguimiento de egresados</h1>
          <p class="text-texto">Quién está vendiendo, quién necesita acompañamiento y quién trabaja sin póliza.</p>
        </div>
        <button type="button" id="seg-exportar" class="flex min-h-11 items-center gap-2 rounded-lg border border-borde bg-superficie px-4 text-sm font-semibold hover:border-marca hover:text-marca">
          ${icono('recibo', 'size-[18px]')} Exportar CSV
        </button>
      </header>

      <div data-enfoque></div>

      <section aria-label="Búsqueda y filtros" class="flex flex-col gap-4">
        <div class="relative">
          ${icono('buscar', 'size-5 absolute left-4 top-1/2 -translate-y-1/2 text-tenue')}
          <input type="search" id="seg-buscar" placeholder="Buscar por nombre" aria-label="Buscar egresados"
            class="h-12 w-full rounded-xl border border-borde bg-superficie pl-12 pr-4 text-base outline-none focus:border-marca" />
        </div>
        <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Estado">
          ${[['', 'Todos'], ...Object.entries(ESTADOS_EGRESADO).map(([id, e]) => [id, e.nombre])].map(([id, nombre]) => `
            <label class="cursor-pointer">
              <input type="radio" name="seg-estado" value="${id}" class="peer sr-only" ${id === '' ? 'checked' : ''} />
              <span class="flex min-h-11 items-center gap-2 rounded-full border border-borde bg-superficie px-4 text-sm text-texto peer-checked:border-marca peer-checked:bg-marca-suave peer-checked:font-semibold peer-checked:text-marca peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-marca">
                ${nombre} <span class="tabular-nums text-tenue" data-conteo-estado="${id}"></span>
              </span>
            </label>`).join('')}
        </div>
        <button type="button" id="seg-mostrar-filtros" aria-expanded="false" aria-controls="seg-filtros"
          class="flex min-h-11 items-center gap-2 self-start rounded-lg border border-borde bg-superficie px-4 text-sm font-semibold sm:hidden">
          ${icono('lista', 'size-[18px]')} Más filtros <span data-conteo-filtros class="rounded-full bg-marca px-2 text-[12px] text-white" hidden></span>
        </button>
        <div id="seg-filtros" class="hidden gap-3 data-abierto:grid sm:grid sm:grid-cols-3">
          ${selectFiltro('seg-meses', 'Periodo', PERIODOS.map((m) => [m, `Últimos ${m} meses`]))}
          ${selectFiltro('seg-cohorte', 'Cohorte', [['', 'Todas las cohortes'], ...COHORTES.map((c) => [c, `ELPAUER ${c}`])])}
          ${selectFiltro('seg-disciplina', 'Disciplina', [['', 'Todas las disciplinas'], ...DISCIPLINAS.map((d) => [d.id, d.nombre])])}
        </div>
      </section>

      <p class="text-[15px] text-texto" data-conteo aria-live="polite"></p>

      <div class="hidden overflow-x-auto rounded-2xl border border-borde bg-superficie sm:block">
        <table class="w-full min-w-[760px] text-left text-[15px]">
          <thead class="border-b border-borde text-[13px] text-texto">
            <tr>
              ${COLUMNAS.map((c) => `
                <th scope="col" class="px-4 py-3 font-medium ${c.numero ? 'text-right' : ''}" data-columna="${c.id}">
                  <button type="button" data-ordenar="${c.id}" class="inline-flex min-h-10 items-center gap-1 rounded-md px-1 hover:text-marca ${c.numero ? 'flex-row-reverse' : ''}">
                    ${c.titulo} <span data-flecha="${c.id}" aria-hidden="true"></span>
                  </button>
                </th>`).join('')}
            </tr>
          </thead>
          <tbody class="divide-y divide-borde" data-filas></tbody>
        </table>
      </div>
      <ul class="flex flex-col gap-3 sm:hidden" data-tarjetas></ul>
    </div>`;
}

// ---- Filas ----
const chipEstado = (estado) => {
  const e = ESTADOS_EGRESADO[estado];
  return `<span class="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-semibold ${e.clase}">${icono(e.icono, 'size-4')} ${e.nombre}</span>`;
};
const textoPoliza = (f) => (f.contratos ? `${f.conPoliza} de ${f.contratos}` : '—');

function htmlFila(f) {
  return `
    <tr>
      <td class="px-4 py-3">
        <span class="flex flex-col">
          <span class="font-medium">${escapar(f.nombre)}</span>
          <span class="flex items-center gap-1 text-[13px] text-tenue">${icono(disciplina(f.disciplina).icono, 'size-4')} ${disciplina(f.disciplina).nombre}${f.enCatalogo ? ' · En catálogo' : ' · Sin vitrina'}</span>
        </span>
      </td>
      <td class="px-4 py-3">${f.cohorte}</td>
      <td class="px-4 py-3 text-right tabular-nums">${f.contratos}</td>
      <td class="px-4 py-3 text-right tabular-nums ${f.contratos && f.pctPoliza < 50 ? 'font-semibold text-alerta' : ''}">${textoPoliza(f)}</td>
      <td class="whitespace-nowrap px-4 py-3 text-right tabular-nums">${pesos(f.ingresos)}</td>
      <td class="whitespace-nowrap px-4 py-3">${f.ultimo ? fecha(f.ultimo) : 'Nunca'}</td>
      <td class="px-4 py-3">${chipEstado(f.estado)}</td>
    </tr>`;
}

function htmlTarjeta(f) {
  const dato = (etiqueta, valor, clase = '') => `<div class="flex flex-col"><dt class="text-[13px] text-tenue">${etiqueta}</dt><dd class="text-[15px] tabular-nums ${clase}">${valor}</dd></div>`;
  return `
    <li class="flex flex-col gap-3 rounded-2xl border border-borde bg-superficie p-4">
      <div class="flex items-start justify-between gap-2">
        <span class="flex min-w-0 flex-col">
          <span class="font-semibold">${escapar(f.nombre)}</span>
          <span class="text-[13px] text-tenue">${disciplina(f.disciplina).nombre} · ELPAUER ${f.cohorte}</span>
        </span>
        ${chipEstado(f.estado)}
      </div>
      <dl class="grid grid-cols-2 gap-3">
        ${dato('Contratos', f.contratos)}
        ${dato('Con póliza', textoPoliza(f), f.contratos && f.pctPoliza < 50 ? 'font-semibold text-alerta' : '')}
        ${dato('Ingresos', pesos(f.ingresos))}
        ${dato('Último contrato', f.ultimo ? fecha(f.ultimo) : 'Nunca')}
      </dl>
    </li>`;
}

// ---- Comportamiento ----
function montarSeguimiento(raiz) {
  const $ = (selector) => raiz.querySelector(selector);
  const normalizar = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const egresados = cargarEgresados();
  const filtros = { ...FILTROS_IMPACTO, ...leer('impacto.filtros', {}) };
  let estado = '';
  let soloConContratos = false;
  let texto = '';
  let orden = ['contratos', 'desc'];

  // Llegada desde un indicador del resumen
  const desde = leer('seguimiento.desde', null);
  if (desde) {
    borrar('seguimiento.desde');
    Object.assign(filtros, { meses: desde.meses, cohorte: desde.cohorte, disciplina: desde.disciplina });
    const enfoque = ENFOQUES[desde.enfoque];
    if (enfoque) {
      estado = enfoque.estado;
      soloConContratos = Boolean(enfoque.soloConContratos);
      orden = enfoque.orden;
      $('[data-enfoque]').innerHTML = `
        <div class="flex flex-wrap items-center gap-3 rounded-2xl border border-marca/30 bg-marca-suave/50 p-4" role="status">
          ${icono('info', 'size-5 text-marca')}
          <p class="min-w-0 flex-1 text-[15px]">${enfoque.texto}</p>
          <a href="#curador-impacto" class="flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-marca hover:bg-superficie">${icono('flechaIzquierda', 'size-4')} Volver al resumen</a>
          <button type="button" data-ver-todos class="min-h-11 rounded-lg bg-superficie px-4 text-sm font-semibold hover:text-marca">Ver todos</button>
        </div>`;
    }
  }

  const filas = () => filtrarEgresados(egresados, filtros).map((e) => {
    const d = datosEgresado(e, filtros.meses);
    return { ...e, ...d, pctPoliza: d.contratos ? Math.round((d.conPoliza / d.contratos) * 100) : -1 };
  });

  const pintar = () => {
    guardar('impacto.filtros', filtros);
    const activos = filtrosActivos(filtros);
    $('[data-conteo-filtros]').textContent = activos;
    $('[data-conteo-filtros]').hidden = !activos;
    const todas = filas();
    const conteos = todas.reduce((c, f) => ({ ...c, [f.estado]: (c[f.estado] ?? 0) + 1 }), {});
    raiz.querySelectorAll('[data-conteo-estado]').forEach((el) => {
      const id = el.dataset.conteoEstado;
      el.textContent = id ? (conteos[id] ?? 0) : todas.length;
    });

    const [col, dir] = orden;
    const visibles = todas
      .filter((f) => (!estado || f.estado === estado) && (!soloConContratos || f.contratos > 0) && (!texto || normalizar(f.nombre).includes(texto)))
      .sort((a, b) => {
        if (col === 'pctPoliza' && (a.pctPoliza < 0 || b.pctPoliza < 0)) return (a.pctPoliza < 0) - (b.pctPoliza < 0);
        const va = a[col] ?? '';
        const vb = b[col] ?? '';
        const cmp = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb), 'es');
        return dir === 'asc' ? cmp : -cmp;
      });

    $('[data-filas]').innerHTML = visibles.length
      ? visibles.map(htmlFila).join('')
      : '<tr><td colspan="7" class="px-4 py-8 text-center text-texto">Ningún egresado coincide. Prueba con otro estado o búsqueda.</td></tr>';
    $('[data-tarjetas]').innerHTML = visibles.length
      ? visibles.map(htmlTarjeta).join('')
      : '<li class="rounded-2xl bg-superficie p-6 text-[15px] text-texto">Ningún egresado coincide. Prueba con otro estado o búsqueda.</li>';
    $('[data-conteo]').innerHTML = `<strong>${visibles.length}</strong> de ${todas.length} egresados`;

    COLUMNAS.forEach((c) => {
      const th = $(`[data-columna="${c.id}"]`);
      const activa = c.id === col;
      th.setAttribute('aria-sort', activa ? (dir === 'asc' ? 'ascending' : 'descending') : 'none');
      $(`[data-flecha="${c.id}"]`).innerHTML = activa ? icono(dir === 'asc' ? 'subiendo' : 'bajando', 'size-4 text-marca') : '';
    });
    return visibles;
  };

  $('#seg-meses').value = String(filtros.meses);
  $('#seg-cohorte').value = filtros.cohorte;
  $('#seg-disciplina').value = filtros.disciplina;
  if (estado) raiz.querySelector(`input[name="seg-estado"][value="${estado}"]`).checked = true;

  $('#seg-buscar').addEventListener('input', (ev) => { texto = normalizar(ev.target.value.trim()); pintar(); });
  raiz.querySelectorAll('input[name="seg-estado"]').forEach((r) => r.addEventListener('change', () => { estado = r.value; pintar(); }));
  $('#seg-meses').addEventListener('change', (ev) => { filtros.meses = Number(ev.target.value); pintar(); });
  $('#seg-cohorte').addEventListener('change', (ev) => { filtros.cohorte = ev.target.value; pintar(); });
  $('#seg-disciplina').addEventListener('change', (ev) => { filtros.disciplina = ev.target.value; pintar(); });
  raiz.querySelectorAll('[data-ordenar]').forEach((b) => b.addEventListener('click', () => {
    const col = b.dataset.ordenar;
    orden = [col, orden[0] === col && orden[1] === 'desc' ? 'asc' : 'desc'];
    pintar();
  }));
  $('[data-enfoque]').addEventListener('click', (ev) => {
    if (!ev.target.closest('[data-ver-todos]')) return;
    estado = '';
    soloConContratos = false;
    raiz.querySelector('input[name="seg-estado"][value=""]').checked = true;
    $('[data-enfoque]').innerHTML = '';
    pintar();
  });

  const botonFiltros = $('#seg-mostrar-filtros');
  botonFiltros.addEventListener('click', () => {
    const abrir = botonFiltros.getAttribute('aria-expanded') !== 'true';
    botonFiltros.setAttribute('aria-expanded', String(abrir));
    $('#seg-filtros').toggleAttribute('data-abierto', abrir);
  });

  $('#seg-exportar').addEventListener('click', () => {
    const visibles = pintar();
    const csv = csvSeguimiento(visibles.map((f) => ({ ...f, disciplina: disciplina(f.disciplina).nombre })), (id) => ESTADOS_EGRESADO[id].nombre);
    descargarArchivo(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `seguimiento-egresados-${filtros.meses}-meses.csv`);
    mostrarAviso({ mensaje: `Exportando ${visibles.length} egresados a CSV` });
  });

  pintar();
}
// ==== Fin V1.2 ====
