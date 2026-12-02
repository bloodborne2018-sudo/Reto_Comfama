// ==== Campos de formulario ====
// Campos numéricos (con botones − y +), de pesos (con separador de miles), de texto
// (con contador), de enlace, de fecha y de documento, con su validación. Los límites viven en data-min / data-max.

import { icono } from './icons.js';
import { botonAyuda, notaAyuda } from './ayuda.js';
import { miles, leerNumero, hoyIso } from '../logic/formato.js';

const TEXTUALES = ['texto', 'url', 'fecha', 'documento'];

function encabezadoCampo(id, etiqueta, ayuda) {
  return `
    <div class="flex items-center gap-1">
      <label for="${id}" class="text-[15px] font-medium">${etiqueta}</label>
      ${ayuda ? botonAyuda(`${id}-ayuda`, etiqueta) : ''}
    </div>
    ${ayuda ? notaAyuda(`${id}-ayuda`, ayuda) : ''}`;
}

function mensajes(id, descripcion) {
  return `
    ${descripcion ? `<p id="${id}-desc" class="text-[13px] text-tenue">${descripcion}</p>` : ''}
    <p id="${id}-error" class="hidden items-center gap-1.5 text-[13px] font-medium text-error" role="alert"></p>`;
}

export function campoNumero({ id, etiqueta, valor, min, max, unidad, ayuda, descripcion }) {
  const boton = 'flex size-11 shrink-0 items-center justify-center text-texto hover:bg-fondo hover:text-tinta disabled:opacity-40';
  return `
    <div class="flex flex-col gap-2" data-campo>
      ${encabezadoCampo(id, etiqueta, ayuda)}
      <div class="flex items-center gap-3">
        <div class="flex items-center overflow-hidden rounded-lg border border-borde bg-superficie focus-within:border-marca">
          <button type="button" class="${boton}" data-restar="${id}" aria-label="Restar uno a ${etiqueta}">${icono('menos', 'size-5')}</button>
          <input id="${id}" name="${id}" type="text" inputmode="numeric" value="${valor}" data-tipo="numero" data-min="${min}" data-max="${max}"
            aria-describedby="${descripcion ? `${id}-desc ` : ''}${id}-error"
            class="h-11 w-16 border-x border-borde text-center text-base font-semibold outline-none" />
          <button type="button" class="${boton}" data-sumar="${id}" aria-label="Sumar uno a ${etiqueta}">${icono('mas', 'size-5')}</button>
        </div>
        ${unidad ? `<span class="text-[15px] text-texto">${unidad}</span>` : ''}
      </div>
      ${mensajes(id, descripcion)}
    </div>`;
}

export function campoPesos({ id, etiqueta, valor, min = 0, max = 100_000_000, ayuda, descripcion, sugerencias = [] }) {
  return `
    <div class="flex flex-col gap-2" data-campo>
      ${encabezadoCampo(id, etiqueta, ayuda)}
      <div class="flex h-11 max-w-xs items-center rounded-lg border border-borde bg-superficie focus-within:border-marca">
        <span class="pl-3 text-texto" aria-hidden="true">$</span>
        <input id="${id}" name="${id}" type="text" inputmode="numeric" value="${valor === '' ? '' : miles(valor)}" data-tipo="pesos" data-min="${min}" data-max="${max}"
          aria-describedby="${descripcion ? `${id}-desc ` : ''}${id}-error"
          class="h-full w-full rounded-lg bg-transparent px-2 text-base font-semibold outline-none" />
      </div>
      ${sugerencias.length ? `
        <div class="flex flex-wrap gap-2" role="group" aria-label="Valores sugeridos">
          ${sugerencias.map((s) => `<button type="button" data-sugerencia="${id}" data-valor="${s}" class="min-h-9 rounded-full border border-borde bg-superficie px-3 text-[13px] text-texto hover:border-marca hover:text-marca">$ ${miles(s)}</button>`).join('')}
        </div>` : ''}
      ${mensajes(id, descripcion)}
    </div>`;
}

export function campoTexto({ id, etiqueta, valor = '', min = 0, max = 200, multilinea = false, tipo = 'texto', placeholder = '', ayuda, descripcion, validarAlSalir = true }) {
  const comunes = `id="${id}" name="${id}" data-tipo="${tipo}" ${validarAlSalir ? '' : 'data-sin-salida'} data-min="${min}" data-max="${max}" maxlength="${max}" placeholder="${placeholder}"
    aria-describedby="${descripcion ? `${id}-desc ` : ''}${id}-error"`;
  const control = multilinea
    ? `<textarea ${comunes} rows="4" class="w-full resize-y rounded-lg bg-transparent px-3 py-2.5 text-base outline-none">${escapar(valor)}</textarea>`
    : `<input ${comunes} type="${{ url: 'url', fecha: 'date' }[tipo] ?? 'text'}" ${tipo === 'fecha' ? `min="${hoyIso()}"` : ''} ${tipo === 'documento' ? 'inputmode="numeric" autocomplete="off"' : ''} value="${escapar(valor)}" class="h-11 w-full rounded-lg bg-transparent px-3 text-base outline-none" />`;
  return `
    <div class="flex flex-col gap-2" data-campo>
      ${encabezadoCampo(id, etiqueta, ayuda)}
      <div class="rounded-lg border border-borde bg-superficie focus-within:border-marca">${control}</div>
      ${multilinea ? `<p class="-mt-1 self-end text-[13px] tabular-nums text-tenue" data-contador="${id}">${valor.length}/${max}</p>` : ''}
      ${mensajes(id, descripcion)}
    </div>`;
}

export function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function enlaceValido(texto) {
  try {
    const url = new URL(texto.trim());
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.');
  } catch {
    return false;
  }
}

export function valorCampo(input) {
  const tipo = input.dataset.tipo;
  return TEXTUALES.includes(tipo) ? input.value.trim() : leerNumero(input.value);
}

function mensajeError(input) {
  const { tipo, min, max } = input.dataset;
  const texto = input.value.trim();
  if (tipo === 'url') return enlaceValido(texto) ? '' : 'Pega un enlace completo, por ejemplo https://instagram.com/tu_usuario';
  if (tipo === 'documento') return /^\d{6,10}$/.test(texto) ? '' : 'Escribe el número de documento: solo números, entre 6 y 10 dígitos.';
  if (tipo === 'fecha') {
    if (!texto) return 'Elige una fecha.';
    return texto < hoyIso() ? 'La fecha debe ser hoy o después.' : '';
  }
  if (tipo === 'texto') {
    if (texto.length < Number(min)) return Number(min) === 1 ? 'Este campo es obligatorio.' : `Escribe al menos ${min} caracteres.`;
    return '';
  }
  const valor = valorCampo(input);
  if (texto !== '' && valor >= Number(min) && valor <= Number(max)) return '';
  const limite = tipo === 'pesos' ? `$ ${miles(Number(max))}` : max;
  return `Escribe un número entre ${min} y ${limite}.`;
}

export const campoValido = (input) => mensajeError(input) === '';

export function limpiarError(input) {
  input.removeAttribute('aria-invalid');
  input.parentElement.classList.remove('border-error');
  input.parentElement.classList.add('border-borde', 'focus-within:border-marca');
  const error = document.getElementById(`${input.id}-error`);
  error.classList.add('hidden');
  error.classList.remove('flex');
}

export function mostrarErrorCampo(input, mensaje) {
  const valido = !mensaje;
  const error = document.getElementById(`${input.id}-error`);
  input.setAttribute('aria-invalid', String(!valido));
  input.parentElement.classList.toggle('border-error', !valido);
  input.parentElement.classList.toggle('border-borde', valido);
  input.parentElement.classList.toggle('focus-within:border-marca', valido);
  error.classList.toggle('hidden', valido);
  error.classList.toggle('flex', !valido);
  if (!valido) error.innerHTML = `${icono('alerta', 'size-4')} ${mensaje}`;
  return valido;
}

export function validarCampo(input) {
  return mostrarErrorCampo(input, mensajeError(input));
}

export function validarCampos(contenedor) {
  const invalidos = [...contenedor.querySelectorAll('[data-tipo]')].filter((input) => !validarCampo(input));
  invalidos[0]?.focus();
  return invalidos.length === 0;
}

export function montarCampos(raiz, alCambiar) {
  // Números y pesos se validan al escribir; los textos, al salir del campo.
  const avisar = (input) => {
    const textual = TEXTUALES.includes(input.dataset.tipo);
    let valido;
    if (textual) {
      valido = campoValido(input);
      if (valido) limpiarError(input);
    } else {
      valido = validarCampo(input);
    }
    alCambiar(input.id, valorCampo(input), valido);
  };

  raiz.querySelectorAll('[data-tipo]').forEach((input) => {
    input.addEventListener('input', () => {
      if (input.dataset.tipo === 'numero' || input.dataset.tipo === 'documento') input.value = input.value.replace(/\D/g, '');
      if (input.dataset.tipo === 'pesos') input.value = input.value.replace(/[^\d.]/g, '');
      const contador = raiz.querySelector(`[data-contador="${input.id}"]`);
      if (contador) contador.textContent = `${input.value.length}/${input.dataset.max}`;
      avisar(input);
    });
    if (input.dataset.tipo === 'pesos') {
      input.addEventListener('blur', () => {
        if (input.value.trim() !== '') input.value = miles(valorCampo(input));
      });
    }
    if (TEXTUALES.includes(input.dataset.tipo) && !('sinSalida' in input.dataset)) {
      input.addEventListener('blur', () => validarCampo(input));
    }
  });

  const pasoBoton = (selector, delta) =>
    raiz.querySelectorAll(selector).forEach((boton) => {
      const input = raiz.querySelector(`#${boton.dataset.sumar ?? boton.dataset.restar}`);
      boton.addEventListener('click', () => {
        const siguiente = Math.min(Number(input.dataset.max), Math.max(Number(input.dataset.min), valorCampo(input) + delta));
        input.value = siguiente;
        avisar(input);
      });
    });
  pasoBoton('[data-sumar]', 1);
  pasoBoton('[data-restar]', -1);

  raiz.querySelectorAll('[data-sugerencia]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const input = raiz.querySelector(`#${boton.dataset.sugerencia}`);
      input.value = miles(Number(boton.dataset.valor));
      avisar(input);
    });
  });
}
// ==== Fin campos de formulario ====
