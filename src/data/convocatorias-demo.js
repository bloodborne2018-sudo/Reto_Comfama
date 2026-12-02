// ==== Convocatorias y postulaciones de ejemplo ====
// Lo que publican las empresas afiliadas (rueda de negocios) y lo que el artista de
// ejemplo ya envió. Datos inventados para la demo; la V2.2 (empresa) creará más.
// Las fechas se cuentan desde hoy para que la demo nunca muestre todo vencido.

const enDias = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const CONVOCATORIAS_DEMO = [
  {
    id: 'c1', modalidad: 'mural', tipoEvento: 'sede', empresa: 'Textiles La Montaña S.A.S.', titulo: 'Mural para la recepción de la planta',
    disciplina: 'plasticas', fechaEvento: enDias(51), municipio: 'Itagüí', presupuesto: 2_500_000, cierre: enDias(12),
    descripcion: 'Buscamos un mural de unos 12 m² que cuente la historia de la empresa y sus trabajadores.',
  },
  {
    id: 'c2', modalidad: 'alquiler', tipoEvento: 'sede', empresa: 'Clínica Santa Elena', titulo: 'Exposición rotativa en salas de espera',
    disciplina: 'plasticas', fechaEvento: enDias(63), municipio: 'Medellín', presupuesto: 1_200_000, cierre: enDias(4),
    descripcion: 'Alquiler mensual de 6 a 8 obras para humanizar las salas de espera durante el primer trimestre.',
  },
  {
    id: 'c3', modalidad: 'show', tipoEvento: 'fin-de-ano', empresa: 'Logística Andina', titulo: 'Show acústico para la fiesta de fin de año',
    disciplina: 'musica', fechaEvento: enDias(18), municipio: 'Envigado', presupuesto: 1_800_000, cierre: enDias(8),
    descripcion: 'Formato de 2 a 3 músicos, 90 minutos, repertorio para 150 personas.',
  },
  {
    id: 'c4', modalidad: 'clase', tipoEvento: 'pausa-activa', empresa: 'Cooperativa Avanzar', titulo: 'Pausa activa con danza para 40 colaboradores',
    disciplina: 'danza', fechaEvento: enDias(46), municipio: 'Bello', presupuesto: 600_000, cierre: enDias(15),
    descripcion: 'Sesión de 45 minutos, con calentamiento y una coreografía sencilla.',
  },
  {
    id: 'c5', modalidad: 'clase', tipoEvento: 'familia', empresa: 'Banco Regional', titulo: 'Taller de pintura para el día de la familia',
    disciplina: 'plasticas', fechaEvento: enDias(13), municipio: 'Medellín', presupuesto: 900_000, cierre: enDias(2),
    descripcion: 'Taller para 30 personas entre niños y adultos. La empresa pone el espacio; el artista, los materiales.',
  },
  {
    id: 'c6', modalidad: 'clase', tipoEvento: 'pausa-activa', empresa: 'Textiles La Montaña S.A.S.', titulo: 'Pausas activas con danza para el turno de la mañana',
    disciplina: 'danza', fechaEvento: enDias(20), municipio: 'Itagüí', presupuesto: 500_000, cierre: enDias(-3),
    descripcion: 'Cuatro sesiones de 30 minutos para 60 operarios de planta, una por semana.',
  },
];

// Postulados de otros artistas del catálogo a las convocatorias de la empresa de ejemplo.
export const POSTULANTES_DEMO = {
  c1: [
    { artistaId: 'sara-londono', precio: 2_300_000, conPoliza: true, fechaEnvio: enDias(-4), mensaje: 'Propongo un mural ilustrado con escenas de la planta y sus trabajadores.' },
    { artistaId: 'andres-gil', precio: 2_600_000, conPoliza: false, fechaEnvio: enDias(-2), mensaje: 'Puedo combinar mural y piezas en metal reciclado de la misma planta.' },
  ],
  c6: [
    { artistaId: 'valentina-arango', precio: 450_000, conPoliza: true, fechaEnvio: enDias(-6), mensaje: 'Diseño las cuatro sesiones con calentamiento y movimiento consciente.' },
    { artistaId: 'kevin-mejia', precio: 380_000, conPoliza: false, fechaEnvio: enDias(-5), mensaje: 'Sesiones dinámicas de danza urbana para activar al equipo.' },
    { artistaId: 'colectivo-raiz', precio: 900_000, conPoliza: true, fechaEnvio: enDias(-4), mensaje: 'Pausas con ritmos folclóricos y dos bailarines guía.' },
  ],
};

export const POSTULACIONES_DEMO = [
  {
    id: 'p1', convocatoriaId: 'x1', titulo: 'Mural institucional para sede administrativa', empresa: 'Constructora Altos',
    fechaEvento: enDias(10), fechaEnvio: enDias(-28), precio: 2_000_000, conPoliza: true, estado: 'elegido',
    pagos: { anticipo: { estado: 'recibido', fecha: enDias(-10) }, saldo: { estado: 'pendiente' } },
  },
  {
    id: 'p2', convocatoriaId: 'x2', titulo: 'Obras para la nueva sala de juntas', empresa: 'Agencia Puntual',
    fechaEvento: enDias(43), fechaEnvio: enDias(-12), precio: 1_500_000, conPoliza: false, estado: 'vista',
  },
  {
    id: 'p3', convocatoriaId: 'x3', titulo: 'Intervención artística en evento de lanzamiento', empresa: 'Café Origen',
    fechaEvento: enDias(-2), fechaEnvio: enDias(-25), precio: 1_100_000, conPoliza: true, estado: 'no-seleccionado',
    motivo: 'La empresa eligió una propuesta de pintura en vivo con más experiencia en eventos.',
    mejora: 'Sube fotos o videos de intervenciones en vivo a tu portafolio para mostrar esa experiencia.',
  },
];
// ==== Fin convocatorias y postulaciones de ejemplo ====
