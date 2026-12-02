// ==== Reglas de convocatorias del lado de la empresa ====
// Publicar, estado de cada convocatoria, postulados (de ejemplo + los del artista de la
// vitrina), marcar como vista, elegir con motivo para los demás y rango de referencia
// de precios. Lo que cambia aquí se ve en Oportunidades del artista (V3.2).

import { POSTULANTES_DEMO } from '../data/convocatorias-demo.js';
import { MOTIVOS_DESCARTE } from '../data/catalogos.js';
import { cargarConvocatorias, guardarConvocatorias, cargarPostulaciones, guardarPostulaciones, diasHasta } from './oportunidades.js';
import { cargarArtistas, precioDesde } from './catalogo.js';
import { hoyIso } from './formato.js';

export const ID_ARTISTA_VITRINA = 'alejo-restrepo';

export const convocatoriasDe = (empresa) => cargarConvocatorias().filter((c) => c.empresa === empresa);

export function estadoConvocatoria(c) {
  if (c.adjudicada) return 'adjudicada';
  return diasHasta(c.cierre) >= 0 ? 'abierta' : 'evaluacion';
}

export function publicarConvocatoria(datos) {
  const lista = cargarConvocatorias();
  const nueva = { id: `c${Date.now()}`, ...datos, publicada: hoyIso() };
  lista.unshift(nueva);
  guardarConvocatorias(lista);
  return nueva;
}

export function postulantesDe(c) {
  const artistas = cargarArtistas();
  const delArtista = cargarPostulaciones()
    .filter((p) => p.convocatoriaId === c.id)
    .map((p) => ({ artistaId: ID_ARTISTA_VITRINA, precio: p.precio, conPoliza: p.conPoliza, fechaEnvio: p.fechaEnvio, mensaje: p.mensaje ?? '', postulacionId: p.id }));
  return [...(POSTULANTES_DEMO[c.id] ?? []), ...delArtista]
    .map((p) => ({ ...p, artista: artistas.find((a) => a.id === p.artistaId) }))
    .filter((p) => p.artista);
}

// Al abrir una convocatoria, la postulación del artista de la vitrina pasa a "vista".
export function marcarVista(c) {
  const lista = cargarPostulaciones();
  let cambio = false;
  lista.forEach((p) => {
    if (p.convocatoriaId === c.id && p.estado === 'enviada') { p.estado = 'vista'; cambio = true; }
  });
  if (cambio) guardarPostulaciones(lista);
  return cambio;
}

export function adjudicar(c, postulante, motivoId) {
  const convocatorias = cargarConvocatorias();
  const guardada = convocatorias.find((x) => x.id === c.id);
  guardada.adjudicada = { artistaId: postulante.artistaId, nombre: postulante.artista.nombre, precio: postulante.precio, fecha: hoyIso() };
  guardarConvocatorias(convocatorias);

  const motivo = MOTIVOS_DESCARTE.find((m) => m.id === motivoId) ?? MOTIVOS_DESCARTE[0];
  const postulaciones = cargarPostulaciones();
  postulaciones.filter((p) => p.convocatoriaId === c.id).forEach((p) => {
    if (postulante.artistaId === ID_ARTISTA_VITRINA) {
      p.estado = 'elegido';
      p.pagos = { anticipo: { estado: 'pendiente' }, saldo: { estado: 'pendiente' } };
    } else {
      p.estado = 'no-seleccionado';
      p.motivo = motivo.motivo;
      p.mejora = motivo.mejora;
    }
  });
  guardarPostulaciones(postulaciones);
  return guardada;
}

export function rangoReferencia(disciplinaId) {
  const precios = cargarArtistas()
    .filter((a) => a.disciplina === disciplinaId)
    .map(precioDesde)
    .filter(Boolean)
    .sort((a, b) => a - b);
  return precios.length ? { minimo: precios[0], maximo: precios.at(-1) } : null;
}

// Oferta que se lleva a la cotización cuando la empresa elige a un postulado.
export function ofertaDesdeConvocatoria(c, postulante) {
  return { id: `conv-${c.id}`, tipo: c.modalidad ?? 'show', nombre: c.titulo, precio: postulante.precio };
}
// ==== Fin reglas de convocatorias de la empresa ====
