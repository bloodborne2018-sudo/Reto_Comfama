// ==== Propuesta comercial (HU-04) ====
// Arma el borrador de la propuesta con los datos del artista, la tarifa y el cliente.
// Con la IA conectada (VITE_PROPUESTA_IA=si y la función api/propuesta.js en Vercel)
// lo escribe un modelo de lenguaje; si no, se usa una plantilla con variantes por tono.

import { disciplina, tipoOferta, TIPOS_EVENTO } from '../data/catalogos.js';
import { pesos } from './formato.js';
import { leer, guardar } from './almacen.js';

export const TONOS = [
  { id: 'cercano', nombre: 'Cercano' },
  { id: 'formal', nombre: 'Formal' },
  { id: 'entusiasta', nombre: 'Entusiasta' },
];

export const iaConectada = () => import.meta.env?.VITE_PROPUESTA_IA === 'si';

const FRASES = {
  cercano: {
    saludo: ['Hola, equipo de {cliente}:', '¡Hola, equipo de {cliente}! Gracias por pensar en el arte para su evento.'],
    puente: ['Para su {evento} les propongo algo pensado para que la gente se conecte:', 'Me encantaría acompañarlos en su {evento} con esta propuesta:'],
    cierre: ['Quedo atento para ajustar lo que necesiten. ¡Hagamos de este un evento para recordar!', 'Si les suena, conversemos y la ajustamos a su medida.'],
  },
  formal: {
    saludo: ['Señores {cliente}:', 'Estimado equipo de {cliente}:'],
    puente: ['Con gusto presento la siguiente propuesta para su {evento}:', 'A continuación detallo la propuesta para su {evento}:'],
    cierre: ['Quedo a su disposición para resolver inquietudes o ajustar el alcance.', 'Agradezco su atención y quedo atento a sus comentarios.'],
  },
  entusiasta: {
    saludo: ['¡Hola, equipo de {cliente}!', '¡Qué alegría saludarlos, equipo de {cliente}!'],
    puente: ['¡Tengo la propuesta perfecta para su {evento}!', 'Imaginen su {evento} con esto:'],
    cierre: ['¡Estoy listo para llenar de arte su evento! Cuéntenme y lo hacemos realidad.', '¡Va a ser increíble! Quedo atento para arrancar.'],
  },
};

const rellenar = (frase, valores) => frase.replace(/\{(\w+)\}/g, (_, k) => valores[k] ?? '');

export function generarPorPlantilla({ perfil, cliente, tipoEvento, servicio, precio, tono, tarifa }, variante = 0) {
  const frases = FRASES[tono] ?? FRASES.cercano;
  const elegir = (lista) => lista[variante % lista.length];
  const evento = (TIPOS_EVENTO.find((t) => t.id === tipoEvento)?.nombre ?? 'evento').toLowerCase();
  const valores = { cliente, evento };
  const disc = disciplina(perfil.disciplina).nombre.toLowerCase();
  const verificado = perfil.verificado ? `, egresado del programa ${perfil.verificado.programa} de Comfama` : '';

  const incluye = tarifa && servicio.id === 'tarifa'
    ? [
        `Trabajo artístico: ${tarifa.entradas.horasEnsayo + tarifa.entradas.horasPresentacion} horas entre preparación y presentación${tarifa.entradas.personas > 1 ? ` para un equipo de ${tarifa.entradas.personas} personas` : ''}.`,
        'Seguridad social al día de todo el equipo.',
        tarifa.entradas.incluirPoliza ? 'Póliza por evento que cubre a cada persona durante la jornada.' : null,
        tarifa.desglose.costos ? 'Transporte, materiales y alquileres necesarios.' : null,
      ].filter(Boolean)
    : ['Preparación y presentación completas.', 'Seguridad social al día y póliza por evento.', 'Coordinación previa con su equipo.'];

  return [
    `Propuesta para ${cliente}`,
    rellenar(elegir(frases.saludo), valores),
    `Soy ${perfil.nombre}, artista de ${disc}${verificado}. ${perfil.descripcion}`.trim(),
    `${rellenar(elegir(frases.puente), valores)} ${servicio.nombre}.${servicio.descripcion ? ` ${servicio.descripcion}` : ''}`,
    `Qué incluye:\n${incluye.map((i) => `• ${i}`).join('\n')}`,
    `Inversión: ${servicio.desde ? 'desde ' : ''}${pesos(precio)}${servicio.unidad ? ` ${servicio.unidad}` : ''}.\nPago: 50 % al confirmar y 50 % al terminar el evento, en una sola factura a través de Comfama.`,
    elegir(frases.cierre),
    `${perfil.nombre}\n${disciplina(perfil.disciplina).nombre}${perfil.ciudad ? ` · ${perfil.ciudad}` : ''}${perfil.enlaces?.[0] ? `\n${perfil.enlaces[0].url}` : ''}`,
  ].join('\n\n');
}

export async function generarPropuesta(datos, variante) {
  if (!iaConectada()) {
    await new Promise((r) => setTimeout(r, 700));
    return { texto: generarPorPlantilla(datos, variante), origen: 'plantilla' };
  }
  const respuesta = await fetch('/api/propuesta', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      perfil: { nombre: datos.perfil.nombre, disciplina: datos.perfil.disciplina, descripcion: datos.perfil.descripcion, ciudad: datos.perfil.ciudad },
      cliente: datos.cliente, tipoEvento: datos.tipoEvento, tono: datos.tono,
      servicio: { nombre: datos.servicio.nombre, descripcion: datos.servicio.descripcion }, precio: pesos(datos.precio),
    }),
  });
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
  const { texto } = await respuesta.json();
  return { texto, origen: 'ia' };
}

export function serviciosDisponibles(perfil, tarifa) {
  const lista = perfil.ofertas.map((o) => {
    const { unidad } = tipoOferta(o.tipo);
    return { id: o.id, nombre: o.nombre, descripcion: o.descripcion, precio: o.precio, desde: unidad === 'desde', unidad: ['por evento', 'por sesión', 'al mes'].includes(unidad) ? unidad : '' };
  });
  if (tarifa) lista.unshift({ id: 'tarifa', nombre: 'Servicio con mi tarifa calculada', descripcion: '', precio: tarifa.total, unidad: '' });
  return lista;
}

export function bloquesPdfPropuesta(texto) {
  const [titulo, ...resto] = texto.split('\n\n');
  return [
    { texto: titulo, tamano: 18, negrita: true },
    { linea: true },
    ...resto.map((parrafo) => ({ texto: parrafo, espacio: 8 })),
  ];
}

export const cargarPropuesta = () => leer('propuesta', null);
export const guardarPropuesta = (estado) => guardar('propuesta', estado);
// ==== Fin propuesta comercial ====
