// ==== Piezas comunes de los marcos ====
// Lo que comparten el marco público y el marco de la app: enlace para saltar al
// contenido, diálogo "¿Cómo funciona?", zona de avisos y apertura/cierre de diálogos.

import { icono } from '../ui/icons.js';

const PASOS_AYUDA = [
  {
    rol: 'Si eres artista',
    pasos: [
      'Crea tu vitrina con tus obras o servicios.',
      'Postúlate a convocatorias de empresas afiliadas.',
      'Cobra con póliza por evento y pago por partes.',
    ],
  },
  {
    rol: 'Si eres empresa',
    pasos: [
      'Busca talento verificado por disciplina y presupuesto.',
      'Arma tu cotización con uno o varios artistas.',
      'Recibe una sola factura con las pólizas incluidas.',
    ],
  },
];

export function enlaceSaltar() {
  return `<a href="#contenido" id="saltar-contenido" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-superficie focus:px-4 focus:py-2">Saltar al contenido</a>`;
}

export function regionAvisos() {
  return `<div id="avisos" aria-live="polite" class="pointer-events-none fixed inset-x-0 bottom-24 z-40 flex flex-col items-center gap-2 px-4 lg:bottom-6"></div>`;
}

export function dialogo({ id, titulo, contenido, ancho = 'w-[min(640px,calc(100%-2rem))]', pie = '' }) {
  return `
    <dialog id="${id}" aria-labelledby="${id}-titulo" class="m-auto ${ancho} max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-superficie p-0 text-tinta shadow-xl">
      <div class="flex flex-col gap-6 p-6 sm:p-8">
        <div class="flex items-start justify-between gap-4">
          <h2 id="${id}-titulo" class="text-xl font-bold">${titulo}</h2>
          <button type="button" data-cerrar-dialogo class="-m-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-tenue hover:bg-fondo hover:text-tinta" aria-label="Cerrar">${icono('cerrar', 'size-5')}</button>
        </div>
        ${contenido}
        ${pie}
      </div>
    </dialog>`;
}

export function dialogoAyuda() {
  const columnas = PASOS_AYUDA.map(({ rol, pasos }) => `
    <section class="flex flex-col gap-3">
      <h3 class="text-base font-semibold">${rol}</h3>
      <ol class="flex flex-col gap-3">
        ${pasos.map((paso, i) => `
          <li class="flex gap-3 text-[15px] leading-snug text-texto">
            <span class="flex size-7 shrink-0 items-center justify-center rounded-full bg-marca-suave text-sm font-semibold text-marca">${i + 1}</span>
            <span class="pt-0.5">${paso}</span>
          </li>`).join('')}
      </ol>
    </section>`).join('');

  return dialogo({
    id: 'dialogo-ayuda',
    titulo: '¿Cómo funciona ELPAUER Conecta?',
    contenido: `<div class="grid gap-6 sm:grid-cols-2">${columnas}</div>`,
    pie: '<button type="button" data-cerrar-dialogo class="min-h-11 self-end rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">Entendido</button>',
  });
}

export function montarComun(raiz) {
  // El salto al contenido no puede cambiar el hash: el router lo leería como una ruta.
  raiz.querySelector('#saltar-contenido').addEventListener('click', (evento) => {
    evento.preventDefault();
    raiz.querySelector('#contenido').focus();
  });

  raiz.querySelectorAll('[data-abrir-dialogo]').forEach((boton) =>
    boton.addEventListener('click', () => raiz.querySelector(`#${boton.dataset.abrirDialogo}`).showModal()),
  );
  raiz.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('click', (evento) => {
      if (evento.target === d || evento.target.closest('[data-cerrar-dialogo]')) d.close();
    });
  });
}
// ==== Fin piezas comunes ====
