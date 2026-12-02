// ==== Layout público ====
// Marco de las ventanas sin rol elegido (inicio, calculadora abierta y páginas
// provisionales): encabezado con logo y ayuda, contenido principal y pie.

import { icono } from '../ui/icons.js';
import { enlaceSaltar, regionAvisos, dialogoAyuda, montarComun } from './comun.js';

export function layoutPublico(contenido) {
  return `
    ${enlaceSaltar()}
    <div class="flex min-h-screen flex-col">
      ${encabezado()}
      <main id="contenido" tabindex="-1" class="flex-1 outline-none">${contenido}</main>
      ${pie()}
    </div>
    ${dialogoAyuda()}
    ${regionAvisos()}
  `;
}

export function montarLayoutPublico(raiz) {
  montarComun(raiz);
}

function encabezado() {
  return `
    <header class="border-b border-borde bg-superficie">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-6">
        <a href="#inicio" class="flex items-center gap-2.5" aria-label="ELPAUER Conecta, ir al inicio">
          <span class="flex size-9 items-center justify-center rounded-lg bg-marca text-white">${icono('conecta', 'size-5')}</span>
          <span class="text-[17px] font-bold tracking-tight">ELPAUER <span class="font-medium text-texto">Conecta</span></span>
        </a>
        <nav class="flex items-center gap-1 sm:gap-2" aria-label="Accesos generales">
          <button type="button" data-abrir-dialogo="dialogo-ayuda" aria-label="¿Cómo funciona?" class="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-sm text-texto hover:bg-fondo hover:text-tinta sm:px-3">
            ${icono('ayuda', 'size-5')}
            <span class="hidden sm:inline">¿Cómo funciona?</span>
          </button>
          <a href="#ingresar" class="flex min-h-11 items-center rounded-lg border border-borde px-4 text-sm font-semibold hover:border-tenue">
            <span class="hidden sm:inline">Ya tengo cuenta</span><span class="sm:hidden">Ingresar</span>
          </a>
        </nav>
      </div>
    </header>
  `;
}

function pie() {
  return `
    <footer class="border-t border-borde">
      <div class="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5 py-5 text-[13px] text-tenue sm:px-6">
        <span>ELPAUER Conecta · Comfama</span>
        <span>Prototipo con datos de ejemplo</span>
      </div>
    </footer>
  `;
}
// ==== Fin layout público ====
