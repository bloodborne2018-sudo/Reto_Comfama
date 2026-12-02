// ==== Router por hash ====
// Cada ventana es una "vista": { titulo, render() -> html, montar(raiz) -> eventos,
// desmontar() opcional para limpiar lo que deje activo al salir }.
// La ruta vive en el hash (#inicio, #artista-vitrina...). Las rutas que aún no
// existen muestran la vista provisional en lugar de una página en blanco.

import { vistaProximamente } from './views/proximamente.js';

const rutas = new Map();
const RUTA_INICIAL = 'inicio';
let vistaActual = null;

export function registrar(nombre, vista) {
  rutas.set(nombre, vista);
}

export function iniciarRouter(contenedor) {
  window.addEventListener('hashchange', () => pintar(contenedor));
  pintar(contenedor);
}

function pintar(contenedor) {
  const nombre = location.hash.slice(1) || RUTA_INICIAL;
  const vista = rutas.get(nombre) ?? vistaProximamente(nombre);

  vistaActual?.desmontar?.();
  vistaActual = vista;
  contenedor.innerHTML = vista.render();
  vista.montar?.(contenedor);

  document.title = `${vista.titulo} · ELPAUER Conecta`;
  window.scrollTo(0, 0);

  const titulo = contenedor.querySelector('h1');
  if (titulo && location.hash) {
    titulo.setAttribute('tabindex', '-1');
    titulo.classList.add('outline-none');
    titulo.focus({ preventScroll: true });
  }
}
// ==== Fin router ====
