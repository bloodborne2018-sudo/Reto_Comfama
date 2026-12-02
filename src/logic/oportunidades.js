// ==== Reglas de convocatorias y postulaciones ====
// Carga de datos, qué convocatoria encaja con el artista, avisos antes de postularse
// y cálculo de pagos por partes (50 % anticipo, 50 % al terminar). Sin interfaz.

import { CONVOCATORIAS_DEMO, POSTULACIONES_DEMO } from '../data/convocatorias-demo.js';
import { leer, guardar } from './almacen.js';
import { pesos } from './formato.js';

export const PORCENTAJE_ANTICIPO = 0.5;

export { hoyIso } from './formato.js';

export const cargarConvocatorias = () => leer('convocatorias', null) ?? structuredClone(CONVOCATORIAS_DEMO);
export const guardarConvocatorias = (lista) => guardar('convocatorias', lista);
export const cargarPostulaciones = () => leer('postulaciones', null) ?? structuredClone(POSTULACIONES_DEMO);
export const guardarPostulaciones = (lista) => guardar('postulaciones', lista);

export function diasHasta(fechaIso, hoy = new Date()) {
  const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const [a, m, d] = fechaIso.split('-').map(Number);
  return Math.round((new Date(a, m - 1, d) - inicio) / 86_400_000);
}

export const encajaConPerfil = (convocatoria, perfil) => convocatoria.disciplina === perfil.disciplina;

export function abiertas(convocatorias) {
  return convocatorias
    .filter((c) => diasHasta(c.cierre) >= 0 && !c.adjudicada)
    .sort((a, b) => a.cierre.localeCompare(b.cierre));
}

export function avisosPostulacion({ precio, conPoliza, convocatoria, tarifa, progreso }) {
  const avisos = [];
  if (tarifa && precio > 0 && precio < tarifa.total) {
    avisos.push(`Propones menos que tu tarifa calculada (${pesos(tarifa.total)}). Revisa si estás regalando tu trabajo.`);
  }
  if (precio > convocatoria.presupuesto) {
    avisos.push(`Superas el presupuesto de la empresa (${pesos(convocatoria.presupuesto)}). Puedes postularte, pero bajan tus opciones.`);
  }
  if (!conPoliza) avisos.push('Sin póliza por evento, muchas empresas descartan la postulación.');
  if (progreso < 100) avisos.push(`Tu vitrina está al ${progreso} %. Complétala para que la empresa vea todo tu trabajo.`);
  return avisos;
}

export function pagosDe(postulacion) {
  const anticipo = Math.round(postulacion.precio * PORCENTAJE_ANTICIPO);
  return {
    anticipo: { monto: anticipo, ...postulacion.pagos.anticipo },
    saldo: { monto: postulacion.precio - anticipo, ...postulacion.pagos.saldo },
  };
}
// ==== Fin reglas de convocatorias y postulaciones ====
