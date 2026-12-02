// ==== Catálogos fijos ====
// Listas cerradas que se repiten en varias ventanas: disciplinas, tipos de oferta,
// tipos de evento, estados (postulación y convocatoria) y motivos de descarte.

export const DISCIPLINAS = [
  { id: 'musica', nombre: 'Música', icono: 'musica' },
  { id: 'danza', nombre: 'Danza', icono: 'danza' },
  { id: 'plasticas', nombre: 'Artes plásticas', icono: 'paleta' },
];

export const TIPOS_OFERTA = [
  { id: 'show', nombre: 'Show en vivo', unidad: 'por evento' },
  { id: 'clase', nombre: 'Clase o taller', unidad: 'por sesión' },
  { id: 'venta', nombre: 'Venta de obra', unidad: 'precio de venta' },
  { id: 'alquiler', nombre: 'Alquiler de obra', unidad: 'al mes' },
  { id: 'mural', nombre: 'Mural por encargo', unidad: 'desde' },
];

export const TIPOS_EVENTO = [
  { id: 'fin-de-ano', nombre: 'Fiesta de fin de año' },
  { id: 'pausa-activa', nombre: 'Pausa activa' },
  { id: 'familia', nombre: 'Día de la familia' },
  { id: 'sede', nombre: 'Ambientación de sede' },
  { id: 'formacion', nombre: 'Taller para colaboradores' },
];

export const ESTADOS_POSTULACION = {
  enviada: { nombre: 'Enviada', icono: 'enviar', clase: 'bg-fondo text-texto' },
  vista: { nombre: 'Vista por la empresa', icono: 'ojo', clase: 'bg-marca-suave text-marca' },
  elegido: { nombre: 'Te eligieron', icono: 'circuloCheck', clase: 'bg-exito/10 text-exito' },
  'no-seleccionado': { nombre: 'No seleccionada', icono: 'circuloX', clase: 'bg-error/10 text-error' },
};

export const ESTADOS_CONVOCATORIA = {
  abierta: { nombre: 'Abierta', icono: 'megafono', clase: 'bg-marca-suave text-marca' },
  evaluacion: { nombre: 'En evaluación', icono: 'ojo', clase: 'bg-alerta/10 text-alerta' },
  adjudicada: { nombre: 'Adjudicada', icono: 'circuloCheck', clase: 'bg-exito/10 text-exito' },
};

export const ESTADOS_POLIZA = {
  vigente: { nombre: 'Vigente', icono: 'circuloCheck', clase: 'bg-exito/10 text-exito' },
  proxima: { nombre: 'Próxima', icono: 'calendario', clase: 'bg-marca-suave text-marca' },
  vencida: { nombre: 'Vencida', icono: 'reloj', clase: 'bg-fondo text-tenue' },
};

export const ESTADOS_EGRESADO = {
  activo: { nombre: 'Vendiendo', icono: 'circuloCheck', clase: 'bg-exito/10 text-exito' },
  inactivo: { nombre: 'Sin contratos en 90 días', icono: 'reloj', clase: 'bg-alerta/10 text-alerta' },
  'poliza-vencida': { nombre: 'Póliza vencida', icono: 'alerta', clase: 'bg-error/10 text-error' },
};

export const PAGADORES_POLIZA = [
  { id: 'artista', nombre: 'La pago yo', detalle: 'Se cobra hoy y queda a tu nombre.' },
  { id: 'tarifa', nombre: 'Va incluida en mi tarifa', detalle: 'La pagas tú, pero ya la sumaste al precio que cobras.' },
  { id: 'empresa', nombre: 'La paga la empresa', detalle: 'Se agrega a la factura única de la empresa.' },
];

// Lo que reciben los postulados no elegidos: el motivo y qué mejorar (H9).
export const MOTIVOS_DESCARTE = [
  { id: 'perfil', motivo: 'La empresa buscaba un estilo o experiencia distinta para este evento.', mejora: 'Muestra en tu portafolio trabajos parecidos al que pide la convocatoria.' },
  { id: 'precio', motivo: 'Otra propuesta se ajustó mejor al presupuesto de la empresa.', mejora: 'Revisa tu tarifa en la calculadora y explica en el mensaje qué incluye tu precio.' },
  { id: 'poliza', motivo: 'La empresa priorizó propuestas con póliza por evento.', mejora: 'Incluye la póliza por evento en tus próximas postulaciones.' },
];

export const disciplina = (id) => DISCIPLINAS.find((d) => d.id === id) ?? DISCIPLINAS[0];
export const tipoOferta = (id) => TIPOS_OFERTA.find((t) => t.id === id) ?? TIPOS_OFERTA[0];
// ==== Fin catálogos ====
