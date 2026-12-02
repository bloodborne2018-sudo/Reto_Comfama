// ==== Indicador de pasos ====
// Barra "Paso X de N" para los flujos largos (calculadora, convocatorias, póliza).
// Los pasos son botones: se puede volver a cualquiera sin perder lo escrito.

import { icono } from './icons.js';

export function indicadorPasos(pasos) {
  return `
    <nav aria-label="Progreso" class="flex flex-col gap-3">
      <p class="text-[13px] font-medium text-tenue" data-paso-texto>Paso 1 de ${pasos.length}</p>
      <ol class="flex items-center gap-2">
        ${pasos.map((paso, i) => `
          ${i > 0 ? '<li aria-hidden="true" class="h-px flex-1 bg-borde" data-paso-linea></li>' : ''}
          <li>
            <button type="button" data-ir-paso="${i}" class="flex min-h-11 items-center gap-2 rounded-lg pr-1 text-sm font-medium">
              <span data-paso-circulo class="flex size-7 shrink-0 items-center justify-center rounded-full border text-[13px] font-semibold">${i + 1}</span>
              <span data-paso-nombre>${paso}</span>
            </button>
          </li>`).join('')}
      </ol>
    </nav>`;
}

export function actualizarIndicador(raiz, actual, completos) {
  const total = raiz.querySelectorAll('[data-ir-paso]').length;
  raiz.querySelector('[data-paso-texto]').textContent = `Paso ${actual + 1} de ${total}`;

  raiz.querySelectorAll('[data-ir-paso]').forEach((boton) => {
    const i = Number(boton.dataset.irPaso);
    const circulo = boton.querySelector('[data-paso-circulo]');
    const nombre = boton.querySelector('[data-paso-nombre]');
    const esActual = i === actual;
    const completo = completos.has(i) && !esActual;

    boton.toggleAttribute('aria-current', esActual);
    if (esActual) boton.setAttribute('aria-current', 'step');
    circulo.className = 'flex size-7 shrink-0 items-center justify-center rounded-full border text-[13px] font-semibold ' +
      (esActual ? 'border-marca bg-marca text-white' : completo ? 'border-marca-suave bg-marca-suave text-marca' : 'border-borde bg-superficie text-tenue');
    circulo.innerHTML = completo ? icono('check', 'size-4') : String(i + 1);
    nombre.className = (esActual ? 'text-tinta' : 'hidden text-tenue sm:inline');
  });

  raiz.querySelectorAll('[data-paso-linea]').forEach((linea, i) => {
    linea.className = 'h-px flex-1 ' + (completos.has(i) ? 'bg-marca/40' : 'bg-borde');
  });
}
// ==== Fin indicador de pasos ====
