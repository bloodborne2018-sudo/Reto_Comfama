// ==== V2.1: Catálogo de talento (HU-02, empresa) ====
// La empresa busca artistas verificados por nombre, disciplina, presupuesto, modalidad
// y tipo de evento. Cada tarjeta abre un panel lateral con el perfil completo (el mismo
// que ve el artista en "Ver como empresa") y un botón por oferta para armar la cotización.

import { layoutApp, montarLayoutApp, actualizarContadorMenu } from '../layout/app-layout.js';
import { icono } from '../ui/icons.js';
import { escapar } from '../ui/campos.js';
import { mostrarAviso } from '../ui/aviso.js';
import { detalleArtista } from '../ui/perfil-artista.js';
import { DISCIPLINAS, TIPOS_OFERTA, TIPOS_EVENTO, disciplina } from '../data/catalogos.js';
import {
  cargarArtistas, filtrarArtistas, filtrosActivos, precioDesde, FILTROS_VACIOS, PRESUPUESTOS,
  cargarCotizacion, alternarEnCotizacion, claveItem,
} from '../logic/catalogo.js';
import { leer, guardar } from '../logic/almacen.js';
import { pesos } from '../logic/formato.js';

export const vistaCatalogo = {
  titulo: 'Catálogo de talento',
  render: () => layoutApp('empresa', 'empresa-catalogo', contenido({ ...FILTROS_VACIOS, ...leer('catalogo.filtros', {}) })),
  montar: (raiz) => {
    montarLayoutApp(raiz);
    montarCatalogo(raiz);
  },
};

// ---- Estructura de la ventana ----
function selectFiltro(id, etiqueta, opciones, valor) {
  return `
    <div class="flex min-w-44 flex-1 flex-col gap-1.5">
      <label for="${id}" class="text-[13px] font-medium text-texto">${etiqueta}</label>
      <select id="${id}" class="h-11 rounded-lg border border-borde bg-superficie px-3 text-[15px] outline-none focus:border-marca">
        ${opciones.map(([v, t]) => `<option value="${v}" ${String(v) === String(valor) ? 'selected' : ''}>${t}</option>`).join('')}
      </select>
    </div>`;
}

function contenido(f) {
  const chips = [{ id: 'todas', nombre: 'Todas', icono: 'lista' }, ...DISCIPLINAS];
  return `
    <div class="mx-auto flex max-w-6xl flex-col gap-6 px-5 pt-6 sm:px-8 lg:pt-8">
      <header class="flex flex-col gap-2">
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Catálogo de talento</h1>
        <p class="text-texto">Artistas formados y verificados por Comfama, listos para los eventos de tu empresa.</p>
      </header>

      <section class="flex flex-col gap-4" aria-label="Búsqueda y filtros">
        <div class="relative">
          ${icono('buscar', 'size-5 absolute left-4 top-1/2 -translate-y-1/2 text-tenue')}
          <input type="search" id="cat-buscar" value="${escapar(f.texto)}" placeholder="Buscar por nombre, ciudad o servicio" aria-label="Buscar artistas"
            class="h-12 w-full rounded-xl border border-borde bg-superficie pl-12 pr-4 text-base outline-none focus:border-marca" />
        </div>

        <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Disciplina">
          ${chips.map((d) => `
            <label class="cursor-pointer">
              <input type="radio" name="cat-disciplina" value="${d.id}" class="peer sr-only" ${d.id === f.disciplina ? 'checked' : ''} />
              <span class="flex min-h-11 items-center gap-2 rounded-full border border-borde bg-superficie px-4 text-sm text-texto peer-checked:border-marca peer-checked:bg-marca-suave peer-checked:font-semibold peer-checked:text-marca peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-marca">${icono(d.icono, 'size-[18px]')} ${d.nombre}</span>
            </label>`).join('')}
        </div>

        <button type="button" id="cat-mostrar-filtros" aria-expanded="false" aria-controls="cat-filtros"
          class="flex min-h-11 items-center gap-2 self-start rounded-lg border border-borde bg-superficie px-4 text-sm font-semibold lg:hidden">
          ${icono('lista', 'size-[18px]')} Más filtros <span data-conteo-filtros class="rounded-full bg-marca px-2 text-[12px] text-white" hidden></span>
        </button>
        <div id="cat-filtros" class="hidden flex-wrap items-end gap-3 data-abierto:flex lg:flex">
          ${selectFiltro('cat-presupuesto', 'Presupuesto', [[0, 'Cualquier presupuesto'], ...PRESUPUESTOS.map((p) => [p, `Hasta ${pesos(p)}`])], f.presupuesto)}
          ${selectFiltro('cat-tipo', 'Modalidad', [['', 'Cualquier modalidad'], ...TIPOS_OFERTA.map((t) => [t.id, t.nombre])], f.tipo)}
          ${selectFiltro('cat-evento', 'Tipo de evento', [['', 'Cualquier evento'], ...TIPOS_EVENTO.map((t) => [t.id, t.nombre])], f.evento)}
          <button type="button" id="cat-limpiar" class="min-h-11 rounded-lg px-3 text-sm font-semibold text-marca hover:bg-marca-suave">Limpiar filtros</button>
        </div>
      </section>

      <p class="text-[15px] text-texto" data-conteo-resultados aria-live="polite"></p>
      <ul class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-lista-artistas></ul>
    </div>

    <dialog id="panel-artista" aria-labelledby="panel-artista-titulo"
      class="m-0 ml-auto h-dvh max-h-none w-[min(560px,100%)] max-w-none overflow-y-auto bg-superficie p-0 text-tinta shadow-xl">
      <div class="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-borde bg-superficie px-5 py-3">
        <h2 id="panel-artista-titulo" class="text-base font-semibold">Perfil del artista</h2>
        <button type="button" data-cerrar-dialogo aria-label="Cerrar" class="flex size-11 items-center justify-center rounded-lg text-tenue hover:bg-fondo hover:text-tinta">${icono('cerrar', 'size-5')}</button>
      </div>
      <div class="p-5 sm:p-7" data-panel-contenido></div>
      <div data-avisos aria-live="polite" class="pointer-events-none sticky bottom-4 z-20 flex justify-center px-4"></div>
    </dialog>`;
}

// ---- Tarjeta de artista ----
function htmlTarjeta(a) {
  const disc = disciplina(a.disciplina);
  const desde = precioDesde(a);
  const foto = a.fotos?.[0];
  return `
    <li>
      <button type="button" data-abrir-artista="${escapar(a.id)}" aria-haspopup="dialog"
        class="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-borde bg-superficie text-left transition hover:-translate-y-0.5 hover:border-marca/40 hover:shadow-lg">
        ${foto
          ? `<img src="${escapar(foto.src)}" alt="" class="h-36 w-full object-cover" />`
          : `<span class="flex h-24 w-full items-center justify-center bg-marca-suave text-marca sm:h-28" aria-hidden="true">${icono(disc.icono, 'size-10 opacity-70')}</span>`}
        <span class="flex flex-1 flex-col gap-2 p-4">
          <span class="text-lg font-semibold">${escapar(a.nombre)}</span>
          <span class="text-[13px] text-texto">${disc.nombre}${a.ciudad ? ` · ${escapar(a.ciudad)}` : ''}</span>
          ${a.verificado ? `<span class="flex items-center gap-1 text-[13px] font-semibold text-exito">${icono('verificado', 'size-4')} Verificado Comfama</span>` : ''}
          <span class="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
            <span class="font-semibold tabular-nums">${desde ? `Desde ${pesos(desde)}` : 'Sin precios aún'}</span>
            ${a.conPoliza ? `<span class="flex items-center gap-1 rounded-full bg-fondo px-2.5 py-1 text-[13px] text-texto">${icono('escudo', 'size-4 text-marca')} Con póliza</span>` : ''}
          </span>
        </span>
      </button>
    </li>`;
}

// ---- Comportamiento ----
function montarCatalogo(raiz) {
  const $ = (selector) => raiz.querySelector(selector);
  const artistas = cargarArtistas();
  const filtros = { ...FILTROS_VACIOS, ...leer('catalogo.filtros', {}) };
  const panel = $('#panel-artista');
  let abierto = null;

  const pintar = () => {
    guardar('catalogo.filtros', filtros);
    const visibles = filtrarArtistas(artistas, filtros);
    $('[data-lista-artistas]').innerHTML = visibles.length
      ? visibles.map(htmlTarjeta).join('')
      : `<li class="col-span-full flex flex-col items-start gap-3 rounded-2xl bg-superficie p-6 text-[15px] text-texto">
           Ningún artista coincide con tu búsqueda.
           <button type="button" data-limpiar-todo class="min-h-11 rounded-lg border border-borde px-4 text-sm font-semibold hover:border-marca hover:text-marca">Limpiar búsqueda y filtros</button>
         </li>`;
    $('[data-conteo-resultados]').innerHTML = `<strong>${visibles.length}</strong> ${visibles.length === 1 ? 'artista' : 'artistas'}`;
    const activos = filtrosActivos(filtros);
    const conteo = $('[data-conteo-filtros]');
    conteo.textContent = activos;
    conteo.hidden = !activos;
  };

  const pintarPanel = () => {
    const enCotizacion = new Set(cargarCotizacion().map((i) => i.clave));
    $('[data-panel-contenido]').innerHTML = detalleArtista(abierto, {
      accionOferta: (o) => enCotizacion.has(claveItem(abierto.id, o.id))
        ? `<button type="button" data-cotizar="${escapar(o.id)}" class="mt-2 flex min-h-11 items-center justify-center gap-2 self-start rounded-lg bg-exito/10 px-4 text-sm font-semibold text-exito hover:bg-error/10 hover:text-error">
             ${icono('check', 'size-[18px]')} En tu cotización <span class="font-normal">· Quitar</span>
           </button>`
        : `<button type="button" data-cotizar="${escapar(o.id)}" class="mt-2 flex min-h-11 items-center justify-center gap-2 self-start rounded-lg bg-marca px-4 text-sm font-semibold text-white hover:bg-marca-oscuro">
             ${icono('mas', 'size-[18px]')} Agregar a cotización
           </button>`,
      acciones: `
        <p class="flex items-start gap-2 rounded-xl bg-fondo p-4 text-[13px] text-texto">
          ${icono('escudo', 'size-[18px] shrink-0 text-marca')}
          ${abierto.conPoliza
            ? 'Trabaja con póliza por evento. La verás incluida en la cotización.'
            : 'Aún no tiene póliza por evento. Puedes incluirla en la cotización y Comfama la gestiona.'}
        </p>`,
    });
  };

  const limpiar = (todo) => {
    Object.assign(filtros, todo ? FILTROS_VACIOS : { presupuesto: 0, tipo: '', evento: '' });
    $('#cat-presupuesto').value = '0';
    $('#cat-tipo').value = '';
    $('#cat-evento').value = '';
    if (todo) {
      $('#cat-buscar').value = '';
      $('input[name="cat-disciplina"][value="todas"]').checked = true;
    }
    pintar();
  };

  $('#cat-buscar').addEventListener('input', (ev) => { filtros.texto = ev.target.value; pintar(); });
  raiz.querySelectorAll('input[name="cat-disciplina"]').forEach((radio) =>
    radio.addEventListener('change', () => { filtros.disciplina = radio.value; pintar(); }),
  );
  $('#cat-presupuesto').addEventListener('change', (ev) => { filtros.presupuesto = Number(ev.target.value); pintar(); });
  $('#cat-tipo').addEventListener('change', (ev) => { filtros.tipo = ev.target.value; pintar(); });
  $('#cat-evento').addEventListener('change', (ev) => { filtros.evento = ev.target.value; pintar(); });
  $('#cat-limpiar').addEventListener('click', () => limpiar(false));

  const botonFiltros = $('#cat-mostrar-filtros');
  botonFiltros.addEventListener('click', () => {
    const abrir = botonFiltros.getAttribute('aria-expanded') !== 'true';
    botonFiltros.setAttribute('aria-expanded', String(abrir));
    $('#cat-filtros').toggleAttribute('data-abierto', abrir);
  });

  $('[data-lista-artistas]').addEventListener('click', (ev) => {
    if (ev.target.closest('[data-limpiar-todo]')) return limpiar(true);
    const tarjeta = ev.target.closest('[data-abrir-artista]');
    if (!tarjeta) return;
    abierto = artistas.find((a) => a.id === tarjeta.dataset.abrirArtista);
    pintarPanel();
    panel.showModal();
  });

  const alternar = (oferta) => {
    const { agregado, total } = alternarEnCotizacion(abierto, oferta);
    actualizarContadorMenu(raiz, 'empresa-cotizacion', total);
    return agregado;
  };

  panel.addEventListener('click', (ev) => {
    const boton = ev.target.closest('[data-cotizar]');
    if (!boton) return;
    const artista = abierto;
    const oferta = artista.ofertas.find((o) => o.id === boton.dataset.cotizar);
    const agregado = alternar(oferta);
    pintarPanel();
    panel.querySelector(`[data-cotizar="${CSS.escape(oferta.id)}"]`)?.focus();
    mostrarAviso(agregado
      ? { mensaje: `${oferta.nombre} agregado a tu cotización`, accion: { texto: 'Ver cotización', alHacer: () => { panel.close(); location.hash = 'empresa-cotizacion'; } } }
      : { mensaje: 'Quitado de tu cotización', accion: { texto: 'Deshacer', alHacer: () => { abierto = artista; alternar(oferta); if (panel.open) pintarPanel(); } } });
  });

  pintar();
}
// ==== Fin V2.1 ====
