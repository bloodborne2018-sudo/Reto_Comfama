// ==== Avisos temporales ====
// Mensaje corto en la parte baja de la pantalla, con una acción opcional
// (por ejemplo "Deshacer"). Desaparece solo a los pocos segundos.

import { icono } from './icons.js';

export function mostrarAviso({ mensaje, tipo = 'exito', accion = null, duracion = 6000 }) {
  // Con un diálogo modal abierto el resto de la página no recibe clics: el aviso va dentro.
  const zona = document.querySelector('dialog[open] [data-avisos]') ?? document.getElementById('avisos');
  if (!zona) return;

  const aviso = document.createElement('div');
  aviso.className = 'pointer-events-auto flex max-w-md items-center gap-3 rounded-xl bg-tinta py-2 pl-4 pr-2 text-[15px] text-white shadow-lg';
  aviso.innerHTML = `
    ${icono(tipo === 'error' ? 'alerta' : 'check', `size-[18px] ${tipo === 'error' ? 'text-marca-claro' : 'text-white'}`)}
    <span class="py-1.5"></span>
    ${accion ? '<button type="button" class="min-h-10 rounded-lg px-3 font-semibold text-marca-claro hover:bg-white/10"></button>' : ''}`;
  aviso.querySelector('span').textContent = mensaje;

  const cerrar = () => aviso.remove();
  if (accion) {
    const boton = aviso.querySelector('button');
    boton.textContent = accion.texto;
    boton.addEventListener('click', () => {
      accion.alHacer();
      cerrar();
    });
  }
  zona.replaceChildren(aviso);
  setTimeout(cerrar, duracion);
}
// ==== Fin avisos temporales ====
