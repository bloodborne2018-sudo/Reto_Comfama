// ==== Cálculo de tarifa justa ====
// Recibe las respuestas de la calculadora y devuelve el desglose completo.
// No toca la interfaz, así que la reutilizan la vitrina, la propuesta y la póliza.

import { PORCENTAJE_SEGURIDAD_SOCIAL, valorPolizaPersonaDia } from './parametros.js';

export const ENTRADAS_EJEMPLO = {
  horasEnsayo: 6,
  horasPresentacion: 2,
  valorHora: 35_000,
  materiales: 0,
  transporte: 60_000,
  equipo: 0,
  personas: 1,
  dias: 1,
  actividad: 'musica',
  nivelRiesgo: 1,
  incluirPoliza: true,
  margen: 10,
};

export function calcularTarifa(e) {
  const trabajo = (e.horasEnsayo + e.horasPresentacion) * e.valorHora * e.personas;
  const costos = e.materiales + e.transporte + e.equipo;
  const seguridadSocial = trabajo * PORCENTAJE_SEGURIDAD_SOCIAL;
  const poliza = e.incluirPoliza ? valorPolizaPersonaDia(e.nivelRiesgo) * e.personas * e.dias : 0;
  const subtotal = trabajo + costos + seguridadSocial + poliza;
  const margen = subtotal * (e.margen / 100);
  const total = Math.ceil((subtotal + margen) / 1000) * 1000;

  return {
    trabajo,
    costos,
    seguridadSocial,
    poliza,
    margen,
    total,
    pagoPorPersona: e.personas > 0 ? trabajo / e.personas : 0,
  };
}
// ==== Fin cálculo de tarifa ====
