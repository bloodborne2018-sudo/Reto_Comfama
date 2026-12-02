// ==== Reglas de la póliza por evento ====
// Pólizas del artista (de ejemplo + solicitadas), estado según las fechas, valor,
// eventos donde lo eligieron, pólizas que ve la empresa (desde sus facturas y las que
// los artistas le cargan) y contenido del certificado en PDF. Valores simulados.

import { valorPolizaPersonaDia, NIVELES_RIESGO } from './parametros.js';
import { cargarPostulaciones, diasHasta } from './oportunidades.js';
import { cargarContrataciones } from './factura.js';
import { leer, guardar } from './almacen.js';
import { pesos, fecha, hoyIso } from './formato.js';
import { PAGADORES_POLIZA } from '../data/catalogos.js';

const enDias = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const POLIZAS_DEMO = [
  {
    id: 'pz1', numero: 'POL-2026-0001', codigo: 'K7QD-29XA', titular: 'Alejo Restrepo', postulacionId: 'p1',
    evento: { nombre: 'Mural institucional para sede administrativa', cliente: 'Constructora Altos', fecha: enDias(10), dias: 3, municipio: 'Medellín' },
    nivel: 5, actividad: 'Mural en altura', personas: [{ nombre: 'Alejo Restrepo', documento: '1037612345' }, { nombre: 'Juliana Mesa', documento: '1020458876' }],
    pagador: 'empresa', fechaSolicitud: enDias(-5),
  },
  {
    id: 'pz2', numero: 'POL-2026-0002', codigo: 'M3TR-8B1C', titular: 'Alejo Restrepo',
    evento: { nombre: 'Feria de arte de Envigado', cliente: '', fecha: enDias(-40), dias: 2, municipio: 'Envigado' },
    nivel: 1, actividad: 'Pintura o exposición', personas: [{ nombre: 'Alejo Restrepo', documento: '1037612345' }],
    pagador: 'artista', fechaSolicitud: enDias(-45),
  },
];

export const cargarPolizas = () => leer('polizas', null) ?? structuredClone(POLIZAS_DEMO);
export const guardarPolizas = (lista) => guardar('polizas', lista);

export const valorPoliza = (nivel, personas, dias) => valorPolizaPersonaDia(nivel) * personas * dias;
export const finDeCobertura = (evento) => {
  const [a, m, d] = evento.fecha.split('-').map(Number);
  const fin = new Date(a, m - 1, d + evento.dias - 1);
  return `${fin.getFullYear()}-${String(fin.getMonth() + 1).padStart(2, '0')}-${String(fin.getDate()).padStart(2, '0')}`;
};

export function estadoPoliza(p) {
  if (diasHasta(p.evento.fecha) > 0) return 'proxima';
  return diasHasta(finDeCobertura(p.evento)) >= 0 ? 'vigente' : 'vencida';
}

export const enmascarar = (documento) => `•••• ${String(documento).replace(/\D/g, '').slice(-4)}`;
const codigoAleatorio = () => Array.from({ length: 8 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('').replace(/^(.{4})/, '$1-');

export function eventosElegidos() {
  return cargarPostulaciones()
    .filter((p) => p.estado === 'elegido' && diasHasta(p.fechaEvento) >= 0)
    .map((p) => ({ id: p.id, nombre: p.titulo, cliente: p.empresa, fecha: p.fechaEvento }));
}

export function crearPoliza(datos) {
  const lista = cargarPolizas();
  const poliza = {
    id: `pz${Date.now()}`,
    numero: `POL-${new Date().getFullYear()}-${String(lista.length + 1).padStart(4, '0')}`,
    codigo: codigoAleatorio(),
    fechaSolicitud: hoyIso(),
    ...datos,
  };
  lista.unshift(poliza);
  guardarPolizas(lista);
  return poliza;
}

// La empresa ve las pólizas incluidas en sus facturas y las que los artistas le asignan.
export function polizasDeEmpresa(empresa) {
  const desdeFacturas = cargarContrataciones()
    .filter((c) => c.empresa === empresa)
    .flatMap((c) => c.items.filter((i) => i.valores.poliza > 0).map((i, n) => ({
      id: `${c.id}-${n}`,
      numero: `${c.numero}-P${n + 1}`,
      codigo: `${c.numero.slice(-4)}-${String(n + 1).padStart(4, '0')}`,
      titular: i.artista.nombre,
      evento: { nombre: c.evento.nombre, cliente: empresa, fecha: c.evento.fecha, dias: i.dias, municipio: '' },
      nivel: NIVELES_RIESGO.findIndex((x) => x.nombre === i.valores.nivel) + 1,
      actividad: i.oferta.nombre,
      personas: Array.from({ length: i.personas }, (_, k) => ({ nombre: k === 0 ? i.artista.nombre : `Integrante ${k + 1}`, documento: '' })),
      pagador: 'empresa',
      fechaSolicitud: c.fechaEmision,
      factura: c.numero,
    })));
  const delArtista = cargarPolizas().filter((p) => p.evento.cliente === empresa);
  return [...delArtista, ...desdeFacturas];
}

export function bloquesPdfCertificado(p) {
  const nivel = NIVELES_RIESGO[p.nivel - 1];
  const pagador = PAGADORES_POLIZA.find((x) => x.id === p.pagador)?.nombre ?? '';
  return [
    { texto: 'ELPAUER Conecta · Comfama', tamano: 10, color: 'marca', negrita: true },
    { texto: 'Certificado de póliza por evento', tamano: 20, negrita: true, espacio: 4 },
    { texto: `${p.numero} · Código de verificación ${p.codigo}`, color: 'tenue' },
    { linea: true },
    { texto: 'Evento', negrita: true },
    { texto: `${p.evento.nombre}${p.evento.cliente ? ` · ${p.evento.cliente}` : ''}` },
    { texto: `Cobertura del ${fecha(p.evento.fecha)} al ${fecha(finDeCobertura(p.evento))}${p.evento.municipio ? ` · ${p.evento.municipio}` : ''}` },
    { texto: 'Riesgo', negrita: true, espacio: 6 },
    { texto: `${p.actividad} · Nivel ${nivel.nombre} (${nivel.etiqueta.toLowerCase()})` },
    { texto: 'Personas cubiertas', negrita: true, espacio: 6 },
    ...p.personas.map((x) => ({ texto: `${x.nombre}${x.documento ? ` · C.C. ${enmascarar(x.documento)}` : ''}` })),
    { linea: true },
    { texto: 'Valor de la póliza', derecha: pesos(valorPoliza(p.nivel, p.personas.length, p.evento.dias)) },
    { texto: `Quién la paga: ${pagador}` },
    { linea: true },
    { texto: 'Documento de prototipo con valores simulados. En la versión real la póliza la emite la aseguradora aliada y este código permite verificarla en línea.', tamano: 9, color: 'tenue' },
  ];
}
// ==== Fin reglas de la póliza por evento ====
