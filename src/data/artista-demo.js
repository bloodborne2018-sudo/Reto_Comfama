// ==== Artista de ejemplo ====
// Perfil con el que arranca la vitrina del prototipo (basado en el perfil 3 de la
// entrega: Alejo, pintor y muralista). Datos inventados para la demo.

export const ARTISTA_DEMO = {
  id: 'alejo-restrepo',
  nombre: 'Alejo Restrepo',
  disciplina: 'plasticas',
  ciudad: 'Envigado',
  descripcion: 'Pintor figurativo y muralista. Trabajo escenas de barrio con color intenso y hago murales para empresas que quieren contar su historia en sus paredes.',
  verificado: { programa: 'ELPAUER', cohorte: '2025' },
  conPoliza: true,
  eventos: ['sede', 'familia'],
  enlaces: [{ id: 'e1', url: 'https://www.instagram.com/ejemplo.alejo' }],
  fotos: [],
  ofertas: [
    { id: 'o1', tipo: 'venta', nombre: 'Serie "Barrio adentro", óleo 80 × 100 cm', precio: 2_400_000, descripcion: 'Tres obras disponibles. Se entregan con certificado de autenticidad.' },
    { id: 'o2', tipo: 'mural', nombre: 'Mural para sede o recepción', precio: 1_800_000, descripcion: 'Valor por cada 10 m². Incluye diseño previo y materiales.' },
  ],
};
// ==== Fin artista de ejemplo ====
