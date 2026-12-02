// ==== Ayuda contextual (ⓘ) ====
// Botón de información junto a un término técnico. Al tocarlo despliega una nota corta
// debajo del campo, dentro del flujo de la página para que no se salga en celular.

import { icono } from './icons.js';

export function botonAyuda(id, etiqueta) {
  return `
    <button type="button" data-ayuda="${id}" aria-expanded="false" aria-controls="${id}" aria-label="Qué significa: ${etiqueta}"
      class="-my-2 flex size-9 items-center justify-center rounded-full text-tenue hover:bg-marca-suave hover:text-marca aria-expanded:text-marca">
      ${icono('info', 'size-[18px]')}
    </button>`;
}

export function notaAyuda(id, texto) {
  return `<p id="${id}" hidden class="rounded-lg bg-marca-suave px-3 py-2 text-[13px] leading-snug text-tinta">${texto}</p>`;
}

export function montarAyudas(raiz) {
  raiz.querySelectorAll('[data-ayuda]').forEach((boton) => {
    const nota = raiz.querySelector(`#${boton.dataset.ayuda}`);
    boton.addEventListener('click', () => {
      const abierta = boton.getAttribute('aria-expanded') === 'true';
      boton.setAttribute('aria-expanded', String(!abierta));
      nota.hidden = abierta;
    });
  });
}
// ==== Fin ayuda contextual ====
