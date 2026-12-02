// ==== Pestañas ====
// Grupo de pestañas accesible (clic o flechas del teclado) con un contador por pestaña.
// La vista pone sus paneles con id "<grupo>-panel-<pestaña>"; aquí solo se alternan.

import { icono } from './icons.js';

export function pestanas(grupo, etiqueta, items, activa) {
  return `
    <div role="tablist" aria-label="${etiqueta}" class="relative -mx-1 flex gap-1 overflow-x-auto border-b border-borde px-1">
      ${items.map((item) => {
        const sel = item.id === activa;
        return `
          <button type="button" role="tab" id="${grupo}-tab-${item.id}" aria-controls="${grupo}-panel-${item.id}" aria-selected="${sel}" tabindex="${sel ? 0 : -1}"
            data-pestana="${item.id}"
            class="-mb-px flex min-h-12 shrink-0 items-center gap-1.5 border-b-2 px-2 text-[14px] sm:gap-2 sm:px-3 sm:text-[15px] aria-selected:border-marca aria-selected:font-semibold aria-selected:text-marca border-transparent text-texto hover:text-tinta">
            ${icono(item.icono, 'size-[18px]')} ${item.etiqueta}
            <span data-conteo-pestana="${item.id}" class="rounded-full empty:hidden bg-fondo px-2 py-0.5 text-[13px] font-semibold tabular-nums text-texto">${item.conteo ?? ''}</span>
          </button>`;
      }).join('')}
    </div>`;
}

export function montarPestanas(raiz, grupo, alCambiar) {
  const botones = [...raiz.querySelectorAll(`[id^="${grupo}-tab-"]`)];
  const lista = botones[0].parentElement;

  // En pantallas angostas las pestañas se desplazan: un desvanecido en el borde avisa que hay más.
  const marcarBordes = () => {
    const izq = lista.scrollLeft > 2;
    const der = lista.scrollLeft + lista.clientWidth < lista.scrollWidth - 2;
    lista.style.maskImage = izq || der
      ? `linear-gradient(to right, ${izq ? 'transparent, #000 40px' : '#000'}, ${der ? '#000 calc(100% - 40px), transparent' : '#000'})`
      : '';
  };
  const mostrar = (boton) => {
    if (boton.offsetLeft < lista.scrollLeft) lista.scrollLeft = boton.offsetLeft - 8;
    else if (boton.offsetLeft + boton.offsetWidth > lista.scrollLeft + lista.clientWidth) lista.scrollLeft = boton.offsetLeft + boton.offsetWidth - lista.clientWidth + 8;
  };
  lista.addEventListener('scroll', marcarBordes, { passive: true });
  new ResizeObserver(marcarBordes).observe(lista);
  mostrar(botones.find((b) => b.getAttribute('aria-selected') === 'true') ?? botones[0]);

  const activar = (boton, enfocar = false) => {
    botones.forEach((b) => {
      const sel = b === boton;
      b.setAttribute('aria-selected', String(sel));
      b.tabIndex = sel ? 0 : -1;
      raiz.querySelector(`#${b.getAttribute('aria-controls')}`).hidden = !sel;
    });
    if (enfocar) boton.focus();
    mostrar(boton);
    alCambiar?.(boton.dataset.pestana);
  };
  botones.forEach((boton, i) => {
    boton.addEventListener('click', () => activar(boton));
    boton.addEventListener('keydown', (ev) => {
      const salto = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!salto) return;
      ev.preventDefault();
      activar(botones[(i + salto + botones.length) % botones.length], true);
    });
  });
  return (id) => activar(raiz.querySelector(`#${grupo}-tab-${id}`));
}

export function actualizarConteo(raiz, id, valor) {
  const el = raiz.querySelector(`[data-conteo-pestana="${id}"]`);
  if (el) el.textContent = valor;
}
// ==== Fin pestañas ====
