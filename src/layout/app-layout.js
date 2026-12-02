// ==== Layout de la app (con rol) ====
// Marco de todas las ventanas de artista, empresa y curador. En escritorio el menú
// va a la izquierda; en celular, abajo como barra de pestañas. El rol activo se ve
// siempre en el encabezado, con un acceso para cambiarlo.

import { icono } from '../ui/icons.js';
import { ROLES } from '../data/roles.js';
import { enlaceSaltar, regionAvisos, dialogoAyuda, montarComun } from './comun.js';

export function layoutApp(rol, rutaActual, contenido) {
  const datos = ROLES[rol];
  return `
    ${enlaceSaltar()}
    <div class="flex min-h-screen flex-col">
      ${encabezado(datos)}
      <div class="mx-auto flex w-full max-w-7xl flex-1">
        ${menuLateral(datos, rutaActual)}
        <main id="contenido" tabindex="-1" class="min-w-0 flex-1 pb-24 outline-none lg:pb-10">${contenido}</main>
      </div>
    </div>
    ${menuInferior(datos, rutaActual)}
    ${dialogoAyuda()}
    ${regionAvisos()}
  `;
}

export function montarLayoutApp(raiz) {
  montarComun(raiz);
}

export function actualizarContadorMenu(raiz, ruta, valor) {
  raiz.querySelectorAll(`[data-contador-menu="${ruta}"]`).forEach((el) => {
    el.textContent = valor;
    el.hidden = !valor;
  });
}

function contador(item, clases) {
  if (!item.contador) return '';
  const valor = item.contador();
  return `<span data-contador-menu="${item.ruta}" class="${clases}" ${valor ? '' : 'hidden'}>${valor}</span>`;
}

function encabezado(datos) {
  return `
    <header class="border-b border-borde bg-superficie">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3 sm:px-6">
        <a href="#inicio" class="flex items-center gap-2.5" aria-label="ELPAUER Conecta, ir al inicio">
          <span class="flex size-9 items-center justify-center rounded-lg bg-marca text-white">${icono('conecta', 'size-5')}</span>
          <span class="hidden text-[17px] font-bold tracking-tight sm:inline">ELPAUER <span class="font-medium text-texto">Conecta</span></span>
        </a>
        <div class="flex items-center gap-1 sm:gap-2">
          <a href="#inicio" class="flex min-h-11 items-center gap-2 rounded-full bg-marca-suave pl-3 pr-4 text-sm font-semibold text-marca hover:bg-marca hover:text-white" title="Cambiar de rol">
            ${icono(datos.icono, 'size-[18px]')}
            <span>${datos.nombre}</span>
            <span class="sr-only">. Cambiar de rol</span>
            ${icono('cambiar', 'size-4 opacity-70')}
          </a>
          <button type="button" data-abrir-dialogo="dialogo-ayuda" aria-label="¿Cómo funciona?" class="flex size-11 items-center justify-center rounded-lg text-texto hover:bg-fondo hover:text-tinta">
            ${icono('ayuda', 'size-5')}
          </button>
          <span class="flex items-center gap-2 pl-1">
            <span class="flex size-9 items-center justify-center rounded-full bg-tinta text-[13px] font-semibold text-white" aria-hidden="true">${datos.usuario.iniciales}</span>
            <span class="hidden text-sm font-medium lg:inline">${datos.usuario.nombre}</span>
          </span>
        </div>
      </div>
    </header>`;
}

function menuLateral(datos, rutaActual) {
  return `
    <nav aria-label="Menú de ${datos.nombre.toLowerCase()}" class="hidden w-60 shrink-0 flex-col gap-1 border-r border-borde px-3 py-6 lg:flex">
      ${datos.menu.map((item) => {
        const activo = item.ruta === rutaActual;
        return `
          <a href="#${item.ruta}" ${activo ? 'aria-current="page"' : ''}
            class="flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] ${activo ? 'bg-marca-suave font-semibold text-marca' : 'text-texto hover:bg-superficie hover:text-tinta'}">
            ${icono(item.icono, 'size-5')} ${item.etiqueta}
            ${contador(item, 'ml-auto rounded-full bg-marca px-2 py-0.5 text-[12px] font-semibold tabular-nums text-white')}
          </a>`;
      }).join('')}
      <p class="mt-auto px-3 pt-6 text-[13px] text-tenue">Prototipo con datos de ejemplo</p>
    </nav>`;
}

function menuInferior(datos, rutaActual) {
  return `
    <nav aria-label="Menú de ${datos.nombre.toLowerCase()}" class="fixed inset-x-0 bottom-0 z-20 border-t border-borde bg-superficie lg:hidden">
      <ul class="mx-auto flex max-w-md">
        ${datos.menu.map((item) => {
          const activo = item.ruta === rutaActual;
          return `
            <li class="flex-1">
              <a href="#${item.ruta}" ${activo ? 'aria-current="page"' : ''}
                class="relative flex min-h-16 flex-col items-center justify-center gap-1 text-[12px] ${activo ? 'font-semibold text-marca' : 'text-tenue'}">
                ${icono(item.icono, 'size-[22px]')} ${item.etiqueta}
                ${contador(item, 'absolute left-1/2 top-1.5 ml-2 min-w-5 rounded-full bg-marca px-1.5 text-center text-[11px] font-semibold leading-5 text-white')}
              </a>
            </li>`;
        }).join('')}
      </ul>
    </nav>`;
}
// ==== Fin layout de la app ====
