// ==== Subnavegación de Herramientas ====
// Dos pestañas-enlace dentro de "Herramientas" del artista: Calculadora y Propuesta con IA.
// Cada una tiene su ruta, así se puede compartir el enlace directo.

import { icono } from './icons.js';

const SECCIONES = [
  { ruta: 'artista-herramientas', etiqueta: 'Calculadora', icono: 'calculadora' },
  { ruta: 'artista-propuesta', etiqueta: 'Propuesta con IA', icono: 'chispas' },
];

export function subnavHerramientas(actual) {
  return `
    <nav aria-label="Herramientas" class="-mx-1 flex gap-1 overflow-x-auto border-b border-borde px-1">
      ${SECCIONES.map((s) => {
        const activa = s.ruta === actual;
        return `<a href="#${s.ruta}" ${activa ? 'aria-current="page"' : ''}
          class="-mb-px flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-[15px] ${activa ? 'border-marca font-semibold text-marca' : 'border-transparent text-texto hover:text-tinta'}">
          ${icono(s.icono, 'size-[18px]')} ${s.etiqueta}</a>`;
      }).join('')}
    </nav>`;
}
// ==== Fin subnavegación de Herramientas ====
