// ==== Egresados de ejemplo (curador) ====
// Egresados de las cohortes ELPAUER con su historial de contratos de los últimos 24
// meses, generado con una semilla fija para que la demo se vea igual siempre. Incluye a
// los artistas del catálogo y a otros que aún no venden por la plataforma.

const BASE = [
  ['teo-cardenas', 'Teo Cárdenas', 'musica', '2024', 0.8],
  ['trio-aguacero', 'Trío Aguacero', 'musica', '2025', 0.6],
  ['mariana-ochoa', 'Mariana Ochoa', 'musica', '2024', 0.5],
  ['valentina-arango', 'Valentina Arango', 'danza', '2025', 0.7],
  ['colectivo-raiz', 'Colectivo Raíz', 'danza', '2023', 0.55],
  ['kevin-mejia', 'Kevin "K-Flow" Mejía', 'danza', '2025', 0.45],
  ['sara-londono', 'Sara Londoño', 'plasticas', '2024', 0.6],
  ['andres-gil', 'Andrés Gil', 'plasticas', '2023', 0.3],
  ['alejo-restrepo', 'Alejo Restrepo', 'plasticas', '2025', 0.5],
  ['luisa-pineda', 'Luisa Pineda', 'musica', '2023', 0.25],
  ['camilo-rendon', 'Camilo Rendón', 'musica', '2025', 0.15],
  ['banda-la-esquina', 'Banda La Esquina', 'musica', '2024', 0.4],
  ['daniela-mora', 'Daniela Mora', 'danza', '2024', 0.2],
  ['santiago-vela', 'Santiago Vela', 'danza', '2023', 0.1],
  ['maria-paz-ortiz', 'María Paz Ortiz', 'plasticas', '2025', 0.35],
  ['julian-arbelaez', 'Julián Arbeláez', 'plasticas', '2024', 0.05],
  ['natalia-cano', 'Natalia Cano', 'plasticas', '2023', 0.2],
  ['grupo-tambora', 'Grupo Tambora', 'musica', '2023', 0.3],
  ['paula-zapata', 'Paula Zapata', 'danza', '2025', 0.3],
  ['esteban-rios', 'Esteban Ríos', 'plasticas', '2025', 0],
  ['ana-lucia-gomez', 'Ana Lucía Gómez', 'musica', '2024', 0],
  ['tomas-velez', 'Tomás Vélez', 'danza', '2024', 0.1],
];

const CATALOGO = new Set(['teo-cardenas', 'trio-aguacero', 'mariana-ochoa', 'valentina-arango', 'colectivo-raiz', 'kevin-mejia', 'sara-londono', 'andres-gil', 'alejo-restrepo']);
const POLIZA_VENCIDA = new Set(['andres-gil', 'paula-zapata']);
const PRECIO_BASE = { musica: 1_100_000, danza: 650_000, plasticas: 1_400_000 };

function semilla(n) {
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const isoHaceMeses = (meses, dia) => {
  const d = new Date();
  if (meses === 0) dia = Math.min(dia, d.getDate());
  d.setDate(1);
  d.setMonth(d.getMonth() - meses);
  d.setDate(Math.min(dia, 28));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function egresadosDemo() {
  return BASE.map(([id, nombre, disciplina, cohorte, actividad], i) => {
    const azar = semilla(i + 7);
    const contratos = [];
    for (let mes = 23; mes >= 0; mes--) {
      // La actividad crece con el tiempo: la plataforma ayuda a vender más.
      const probabilidad = actividad * (0.45 + 0.55 * (1 - mes / 23));
      if (azar() < probabilidad) {
        contratos.push({
          fecha: isoHaceMeses(mes, 1 + Math.floor(azar() * 27)),
          monto: Math.round((PRECIO_BASE[disciplina] * (0.6 + azar() * 0.9)) / 10_000) * 10_000,
          conPoliza: azar() < 0.35 + 0.5 * (1 - mes / 23),
        });
      }
    }
    // Algunos dejan de vender en los últimos meses (alerta para el seguimiento).
    if (['luisa-pineda', 'santiago-vela', 'natalia-cano'].includes(id)) {
      return { id, nombre, disciplina, cohorte, enCatalogo: CATALOGO.has(id), contratos: contratos.filter((c) => c.fecha < isoHaceMeses(4, 1)) };
    }
    return { id, nombre, disciplina, cohorte, enCatalogo: CATALOGO.has(id), contratos, polizaVencida: POLIZA_VENCIDA.has(id) };
  });
}
// ==== Fin egresados de ejemplo ====
