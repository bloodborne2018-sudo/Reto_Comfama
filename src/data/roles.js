// ==== Roles y menús ====
// Cada rol con su usuario de ejemplo y las secciones de su menú. Lo usan la ventana
// inicial (tarjetas), el marco de la app (menú) y la vista provisional (nombres).
// Un ítem puede tener contador(): número que se muestra junto a su nombre en el menú.

import { cargarCotizacion } from '../logic/catalogo.js';

export const ROLES = {
  artista: {
    nombre: 'Artista',
    icono: 'paleta',
    usuario: { nombre: 'Alejo Restrepo', iniciales: 'AR' },
    menu: [
      { ruta: 'artista-vitrina', etiqueta: 'Mi vitrina', icono: 'tienda' },
      { ruta: 'artista-oportunidades', etiqueta: 'Oportunidades', icono: 'apreton' },
      { ruta: 'artista-herramientas', etiqueta: 'Herramientas', icono: 'calculadora' },
      { ruta: 'artista-polizas', etiqueta: 'Pólizas', icono: 'escudo' },
    ],
  },
  empresa: {
    nombre: 'Empresa',
    icono: 'edificio',
    usuario: { nombre: 'Claudia Gómez', iniciales: 'CG', empresa: 'Textiles La Montaña S.A.S.' },
    menu: [
      { ruta: 'empresa-catalogo', etiqueta: 'Catálogo', icono: 'buscar' },
      { ruta: 'empresa-convocatorias', etiqueta: 'Convocatorias', icono: 'megafono' },
      { ruta: 'empresa-cotizacion', etiqueta: 'Cotización', icono: 'recibo', contador: () => cargarCotizacion().length },
      { ruta: 'empresa-polizas', etiqueta: 'Pólizas', icono: 'escudo' },
    ],
  },
  curador: {
    nombre: 'Curador',
    icono: 'grafica',
    usuario: { nombre: 'Samuel Benítez', iniciales: 'SB' },
    menu: [
      { ruta: 'curador-impacto', etiqueta: 'Impacto', icono: 'grafica' },
      { ruta: 'curador-seguimiento', etiqueta: 'Seguimiento', icono: 'lista' },
    ],
  },
};

export function rolDeRuta(ruta) {
  const prefijo = ruta.split('-')[0];
  return ROLES[prefijo] ? prefijo : null;
}

export function seccionDeRuta(ruta) {
  const rol = rolDeRuta(ruta);
  return rol ? ROLES[rol].menu.find((item) => item.ruta === ruta) ?? null : null;
}
// ==== Fin roles y menús ====
