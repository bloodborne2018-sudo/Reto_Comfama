// ==== Reglas de la factura única ====
// Desglose de cada ítem de la cotización (honorarios, póliza, transporte y montaje),
// totales con pago 50/50, contrataciones confirmadas y el contenido del PDF.
// La factura es una pre-factura de prototipo: Comfama factura una vez y paga a cada artista.

import { valorPolizaPersonaDia, nivelDeOferta, LOGISTICA_DEMO, NIVELES_RIESGO } from './parametros.js';
import { PORCENTAJE_ANTICIPO } from './oportunidades.js';
import { leer, guardar } from './almacen.js';
import { pesos, fecha, hoyIso } from './formato.js';
import { tipoOferta } from '../data/catalogos.js';

export const esEntregaDeObra = (oferta) => oferta.tipo === 'venta' || oferta.tipo === 'alquiler';

export function calcularItem(item) {
  const honorarios = item.oferta.precio;
  const nivel = nivelDeOferta(item.artista.disciplina, item.oferta.tipo);
  const poliza = esEntregaDeObra(item.oferta) ? 0 : valorPolizaPersonaDia(nivel) * item.personas * item.dias;
  const logistica = Math.round(honorarios * (esEntregaDeObra(item.oferta) ? LOGISTICA_DEMO.obra : LOGISTICA_DEMO.evento));
  return { honorarios, poliza, logistica, subtotal: honorarios + poliza + logistica, nivel: NIVELES_RIESGO[nivel - 1].nombre };
}

export function calcularTotales(items) {
  const t = items.map(calcularItem).reduce(
    (s, c) => ({ honorarios: s.honorarios + c.honorarios, poliza: s.poliza + c.poliza, logistica: s.logistica + c.logistica }),
    { honorarios: 0, poliza: 0, logistica: 0 },
  );
  const total = t.honorarios + t.poliza + t.logistica;
  const anticipo = Math.round(total * PORCENTAJE_ANTICIPO);
  return { ...t, total, anticipo, saldo: total - anticipo };
}

export const cargarContrataciones = () => leer('contrataciones', []);
export const guardarContrataciones = (lista) => guardar('contrataciones', lista);

export function crearContratacion({ items, evento, empresa, contacto }) {
  const lista = cargarContrataciones();
  const contratacion = {
    id: `f${Date.now()}`,
    numero: `ELP-${new Date().getFullYear()}-${String(lista.length + 1).padStart(4, '0')}`,
    fechaEmision: hoyIso(),
    empresa,
    contacto,
    evento,
    items: items.map((i) => ({ ...i, valores: calcularItem(i) })),
    totales: calcularTotales(items),
    pagos: { anticipo: { estado: 'pendiente' }, saldo: { estado: 'pendiente' } },
  };
  lista.unshift(contratacion);
  guardarContrataciones(lista);
  return contratacion;
}

export function estadoPago(c) {
  if (c.pagos.saldo.estado === 'pagado') return { nombre: 'Pagada', clase: 'bg-exito/10 text-exito', icono: 'circuloCheck' };
  if (c.pagos.anticipo.estado === 'pagado') return { nombre: 'Anticipo pagado', clase: 'bg-marca-suave text-marca', icono: 'billetera' };
  return { nombre: 'Anticipo pendiente', clase: 'bg-alerta/10 text-alerta', icono: 'reloj' };
}

export function bloquesPdfFactura(c) {
  const b = [
    { texto: 'ELPAUER Conecta · Comfama', tamano: 10, color: 'marca', negrita: true },
    { texto: 'Pre-factura consolidada', tamano: 20, negrita: true, espacio: 4 },
    { texto: `${c.numero} · Emitida el ${fecha(c.fechaEmision)}`, color: 'tenue' },
    { linea: true },
    { texto: 'Cliente', negrita: true },
    { texto: `${c.empresa} · Contacto: ${c.contacto}` },
    { texto: 'Evento', negrita: true, espacio: 6 },
    { texto: `${c.evento.nombre} · ${fecha(c.evento.fecha)}` },
    { linea: true },
    { texto: 'Servicios contratados', tamano: 13, negrita: true },
  ];
  for (const i of c.items) {
    const v = i.valores;
    b.push(
      { texto: `${i.artista.nombre} · ${tipoOferta(i.oferta.tipo).nombre}`, negrita: true, espacio: 8, derecha: pesos(v.subtotal) },
      { texto: i.oferta.nombre, color: 'tenue', tamano: 10 },
      { texto: 'Honorarios del artista', tamano: 10, derecha: pesos(v.honorarios) },
      { texto: v.poliza ? `Póliza por evento (nivel ${v.nivel}, ${i.personas} pers. × ${i.dias} día/s)` : 'Póliza por evento: no aplica (entrega de obra)', tamano: 10, derecha: pesos(v.poliza) },
      { texto: 'Transporte y montaje', tamano: 10, derecha: pesos(v.logistica) },
    );
  }
  const t = c.totales;
  b.push(
    { linea: true },
    { texto: 'Para los artistas', derecha: pesos(t.honorarios) },
    { texto: 'Pólizas por evento', derecha: pesos(t.poliza) },
    { texto: 'Transporte y montaje', derecha: pesos(t.logistica) },
    { texto: 'Total a pagar', tamano: 14, negrita: true, espacio: 6, derecha: pesos(t.total) },
    { linea: true },
    { texto: 'Forma de pago', negrita: true },
    { texto: 'Anticipo (50 %) al confirmar', derecha: pesos(t.anticipo) },
    { texto: 'Saldo (50 %) al terminar el evento', derecha: pesos(t.saldo) },
    { linea: true },
    { texto: 'Documento de prototipo sin validez fiscal. Valores sin impuestos. En la versión real Comfama emite una sola factura electrónica a la empresa y paga a cada artista su parte.', tamano: 9, color: 'tenue' },
  );
  return b;
}
// ==== Fin reglas de la factura única ====
