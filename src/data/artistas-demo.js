// ==== Artistas del catálogo (ejemplo) ====
// Egresados verificados que ve la empresa en el catálogo, además del artista de la
// vitrina (Alejo), que se agrega desde logic/catalogo.js. Datos inventados para la demo.

const verificado = (cohorte) => ({ programa: 'ELPAUER', cohorte });

export const ARTISTAS_DEMO = [
  {
    id: 'teo-cardenas', nombre: 'Teo Cárdenas', disciplina: 'musica', ciudad: 'Medellín', verificado: verificado('2024'), conPoliza: true,
    eventos: ['fin-de-ano', 'familia'],
    descripcion: 'Cantautor de música colombiana contemporánea. Formatos acústicos íntimos o con banda para celebraciones empresariales.',
    enlaces: [], fotos: [],
    ofertas: [
      { id: 't1', tipo: 'show', nombre: 'Show acústico de 60 minutos', precio: 1_200_000, descripcion: 'Voz y guitarra, sonido incluido para hasta 120 personas.' },
      { id: 't2', tipo: 'clase', nombre: 'Taller de composición para equipos', precio: 350_000, descripcion: 'Dos horas, hasta 20 personas.' },
    ],
  },
  {
    id: 'trio-aguacero', nombre: 'Trío Aguacero', disciplina: 'musica', ciudad: 'Envigado', verificado: verificado('2025'), conPoliza: true,
    eventos: ['fin-de-ano', 'familia'],
    descripcion: 'Fusión de música andina con jazz. Tres músicos con repertorio para cócteles y cierres de año.',
    enlaces: [], fotos: [],
    ofertas: [{ id: 'ta1', tipo: 'show', nombre: 'Concierto de 90 minutos', precio: 2_400_000, descripcion: 'Tres músicos, dos sets.' }],
  },
  {
    id: 'mariana-ochoa', nombre: 'Mariana Ochoa', disciplina: 'musica', ciudad: 'Sabaneta', verificado: verificado('2024'), conPoliza: false,
    eventos: ['sede', 'formacion'],
    descripcion: 'Violinista. Música ambiente para recepciones y talleres de iniciación musical.',
    enlaces: [], fotos: [],
    ofertas: [
      { id: 'm1', tipo: 'show', nombre: 'Música ambiente para recepción', precio: 900_000, descripcion: 'Dos horas, repertorio clásico y popular.' },
      { id: 'm2', tipo: 'clase', nombre: 'Taller de iniciación al violín', precio: 150_000, descripcion: 'Por persona, instrumentos incluidos.' },
    ],
  },
  {
    id: 'valentina-arango', nombre: 'Valentina Arango', disciplina: 'danza', ciudad: 'Medellín', verificado: verificado('2025'), conPoliza: true,
    eventos: ['pausa-activa', 'formacion'],
    descripcion: 'Bailarina de danza contemporánea. Diseño pausas activas con movimiento consciente para equipos de oficina.',
    enlaces: [], fotos: [],
    ofertas: [
      { id: 'v1', tipo: 'clase', nombre: 'Pausa activa con danza (45 min)', precio: 450_000, descripcion: 'Hasta 40 personas, en sitio.' },
      { id: 'v2', tipo: 'show', nombre: 'Pieza de danza contemporánea', precio: 1_500_000, descripcion: 'Dúo, 20 minutos.' },
    ],
  },
  {
    id: 'colectivo-raiz', nombre: 'Colectivo Raíz', disciplina: 'danza', ciudad: 'Rionegro', verificado: verificado('2023'), conPoliza: true,
    eventos: ['fin-de-ano', 'familia'],
    descripcion: 'Grupo de danza folclórica de ocho bailarines. Muestras de cumbia, bambuco y joropo con vestuario tradicional.',
    enlaces: [], fotos: [],
    ofertas: [{ id: 'r1', tipo: 'show', nombre: 'Muestra folclórica de 30 minutos', precio: 2_800_000, descripcion: 'Ocho bailarines, vestuario incluido.' }],
  },
  {
    id: 'kevin-mejia', nombre: 'Kevin "K-Flow" Mejía', disciplina: 'danza', ciudad: 'Itagüí', verificado: verificado('2025'), conPoliza: false,
    eventos: ['pausa-activa', 'familia'],
    descripcion: 'Breaking y danza urbana. Talleres dinámicos para jóvenes y familias, y exhibiciones de alto impacto.',
    enlaces: [], fotos: [],
    ofertas: [
      { id: 'k1', tipo: 'clase', nombre: 'Taller de danza urbana', precio: 380_000, descripcion: 'Una hora, todas las edades.' },
      { id: 'k2', tipo: 'show', nombre: 'Exhibición de breaking', precio: 1_100_000, descripcion: 'Dos bailarines, 15 minutos.' },
    ],
  },
  {
    id: 'sara-londono', nombre: 'Sara Londoño', disciplina: 'plasticas', ciudad: 'Medellín', verificado: verificado('2024'), conPoliza: true,
    eventos: ['sede', 'formacion'],
    descripcion: 'Ilustradora y acuarelista. Obra original para oficinas y talleres de dibujo para equipos creativos.',
    enlaces: [], fotos: [],
    ofertas: [
      { id: 's1', tipo: 'venta', nombre: 'Acuarela original 50 × 70 cm', precio: 650_000, descripcion: 'Enmarcada, lista para colgar.' },
      { id: 's2', tipo: 'clase', nombre: 'Taller de ilustración', precio: 300_000, descripcion: 'Dos horas, materiales incluidos.' },
    ],
  },
  {
    id: 'andres-gil', nombre: 'Andrés Gil', disciplina: 'plasticas', ciudad: 'La Estrella', verificado: verificado('2023'), conPoliza: false,
    eventos: ['sede'],
    descripcion: 'Escultor en metal reciclado. Piezas de gran formato para lobbies y espacios exteriores.',
    enlaces: [], fotos: [],
    ofertas: [
      { id: 'a1', tipo: 'venta', nombre: 'Escultura mediana en metal', precio: 3_200_000, descripcion: '1,2 m de alto, con base.' },
      { id: 'a2', tipo: 'alquiler', nombre: 'Alquiler de escultura para lobby', precio: 280_000, descripcion: 'Mínimo tres meses, instalación incluida.' },
    ],
  },
];
// ==== Fin artistas del catálogo ====
