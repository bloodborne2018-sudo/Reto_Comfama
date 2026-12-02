// ==== Reglas del catálogo y la cotización ====
// Lista de artistas que ve la empresa (ejemplo + vitrina del artista), filtros, precio
// "desde" y la cotización que se arma en el catálogo y se liquida en la V2.3.

import { ARTISTAS_DEMO } from '../data/artistas-demo.js';
import { cargarPerfil } from './vitrina.js';
import { leer, guardar } from './almacen.js';

export const FILTROS_VACIOS = { texto: '', disciplina: 'todas', presupuesto: 0, tipo: '', evento: '' };

export const PRESUPUESTOS = [500_000, 1_000_000, 2_000_000, 5_000_000];

export function cargarArtistas() {
  const propio = { id: 'alejo-restrepo', conPoliza: true, eventos: [], ...cargarPerfil() };
  return [...ARTISTAS_DEMO.filter((a) => a.id !== propio.id), propio];
}

export const precioDesde = (artista) =>
  artista.ofertas.length ? Math.min(...artista.ofertas.map((o) => o.precio)) : null;

const normalizar = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function filtrarArtistas(lista, f) {
  const texto = normalizar(f.texto.trim());
  return lista.filter((a) => {
    if (f.disciplina !== 'todas' && a.disciplina !== f.disciplina) return false;
    if (f.presupuesto && !a.ofertas.some((o) => o.precio <= f.presupuesto)) return false;
    if (f.tipo && !a.ofertas.some((o) => o.tipo === f.tipo)) return false;
    if (f.evento && !(a.eventos ?? []).includes(f.evento)) return false;
    if (!texto) return true;
    const pajar = normalizar([a.nombre, a.ciudad, a.descripcion, ...a.ofertas.map((o) => o.nombre)].join(' '));
    return pajar.includes(texto);
  });
}

export const filtrosActivos = (f) => ['presupuesto', 'tipo', 'evento'].filter((k) => f[k]).length;

// ---- Cotización ----
// Cada ítem guarda una copia del artista y la oferta para no depender de búsquedas luego.
export const cargarCotizacion = () => leer('cotizacion', []);
export const guardarCotizacion = (items) => guardar('cotizacion', items);
export const claveItem = (artistaId, ofertaId) => `${artistaId}:${ofertaId}`;

export function alternarEnCotizacion(artista, oferta) {
  const items = cargarCotizacion();
  const clave = claveItem(artista.id, oferta.id);
  const posicion = items.findIndex((i) => i.clave === clave);
  if (posicion >= 0) items.splice(posicion, 1);
  else {
    items.push({
      clave,
      artista: { id: artista.id, nombre: artista.nombre, disciplina: artista.disciplina, conPoliza: artista.conPoliza },
      oferta: { id: oferta.id, tipo: oferta.tipo, nombre: oferta.nombre, precio: oferta.precio },
      personas: 1,
      dias: 1,
    });
  }
  guardarCotizacion(items);
  return { agregado: posicion < 0, total: items.length };
}
// ==== Fin reglas del catálogo y la cotización ====
