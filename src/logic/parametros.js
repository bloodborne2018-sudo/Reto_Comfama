// ==== Parámetros legales y de la demo ====
// Valores que usan la calculadora, la póliza por evento y la factura.
// Si cambia el salario mínimo o una tasa, se actualiza solo aquí.

export const SMMLV = 1_750_905; // Salario mínimo 2026
export const HORAS_MES = 180; // Jornada de 42 h semanales (Ley 2101)
export const VALOR_HORA_MINIMO = Math.round(SMMLV / HORAS_MES);

export const APORTES = {
  baseCotizacion: 0.4, // El independiente cotiza sobre el 40 % de lo que gana
  salud: 0.125,
  pension: 0.16,
};
export const PORCENTAJE_SEGURIDAD_SOCIAL = APORTES.baseCotizacion * (APORTES.salud + APORTES.pension);
export const APORTE_MINIMO_MENSUAL = Math.round(SMMLV * (APORTES.salud + APORTES.pension));

export const NIVELES_RIESGO = [
  { nivel: 1, nombre: 'I', etiqueta: 'Mínimo', tasa: 0.00522, ejemplo: 'Sin esfuerzo físico fuerte: tocar, cantar, exponer obra.' },
  { nivel: 2, nombre: 'II', etiqueta: 'Bajo', tasa: 0.01044, ejemplo: 'Desplazamientos y montaje liviano de equipos.' },
  { nivel: 3, nombre: 'III', etiqueta: 'Medio', tasa: 0.02436, ejemplo: 'Esfuerzo físico constante: danza, teatro físico.' },
  { nivel: 4, nombre: 'IV', etiqueta: 'Alto', tasa: 0.0435, ejemplo: 'Manejo de escenografía o equipos pesados.' },
  { nivel: 5, nombre: 'V', etiqueta: 'Máximo', tasa: 0.0696, ejemplo: 'Trabajo en alturas, acrobacia o pirotecnia.' },
];

export const ACTIVIDADES = [
  { id: 'musica', nombre: 'Música o canto', nivel: 1 },
  { id: 'plasticas', nombre: 'Pintura o exposición', nivel: 1 },
  { id: 'danza', nombre: 'Danza o teatro', nivel: 3 },
  { id: 'mural', nombre: 'Mural en altura', nivel: 5 },
];

// Póliza por evento simulada: tasa del nivel sobre el salario mínimo diario,
// con recargo por ser cobertura corta y un valor mínimo por persona y día.
export const POLIZA_DEMO = {
  recargoCoberturaCorta: 5,
  minimoPersonaDia: 5_000,
};

export function valorPolizaPersonaDia(nivel) {
  const { tasa } = NIVELES_RIESGO.find((n) => n.nivel === nivel) ?? NIVELES_RIESGO[0];
  const valor = tasa * (SMMLV / 30) * POLIZA_DEMO.recargoCoberturaCorta;
  return Math.max(Math.round(valor / 100) * 100, POLIZA_DEMO.minimoPersonaDia);
}
// Nivel de riesgo con que se cotiza la póliza de cada oferta en la factura.
export const NIVEL_POR_DISCIPLINA = { musica: 1, danza: 3, plasticas: 1 };
export const nivelDeOferta = (disciplina, tipoOferta) => (tipoOferta === 'mural' ? 5 : NIVEL_POR_DISCIPLINA[disciplina] ?? 1);

// Transporte y montaje que coordina Comfama en la factura única (valor de la demo).
export const LOGISTICA_DEMO = { evento: 0.08, obra: 0.05 };
// ==== Fin parámetros ====
