// ==== V2.3: Cotización y factura única (HU-02, empresa) ====
// Dos pestañas. "Cotización actual": los servicios agregados desde el catálogo, cada uno
// con su desglose, datos del evento, resumen con pago 50/50 y confirmación. "Facturas":
// las contrataciones confirmadas con su pre-factura (PDF) y la línea de tiempo del pago.

import { layoutApp, montarLayoutApp, actualizarContadorMenu } from '../layout/app-layout.js';
import { dialogo } from '../layout/comun.js';
import { icono } from '../ui/icons.js';
import { pestanas, montarPestanas, actualizarConteo } from '../ui/pestanas.js';
import { campoTexto, montarCampos, validarCampos, valorCampo, escapar } from '../ui/campos.js';
import { mostrarAviso } from '../ui/aviso.js';
import { crearPdf, descargarArchivo } from '../ui/pdf.js';
import { ROLES } from '../data/roles.js';
import { disciplina, tipoOferta } from '../data/catalogos.js';
import { cargarCotizacion, guardarCotizacion } from '../logic/catalogo.js';
import {
  calcularItem, calcularTotales, esEntregaDeObra, cargarContrataciones, guardarContrataciones,
  crearContratacion, estadoPago, bloquesPdfFactura,
} from '../logic/factura.js';
import { leer, guardar } from '../logic/almacen.js';
import { pesos, fecha, hoyIso } from '../logic/formato.js';

const PESTANAS = [
  { id: 'actual', etiqueta: 'Cotización actual', icono: 'recibo' },
  { id: 'facturas', etiqueta: 'Facturas', icono: 'lista' },
];

export const vistaCotizacion = {
  titulo: 'Cotización y factura',
  render: () => layoutApp('empresa', 'empresa-cotizacion', contenido(leer('cotizacion.pestana', 'actual'))),
  montar: (raiz) => {
    montarLayoutApp(raiz);
    montarCotizacion(raiz);
  },
};

// ---- Estructura de la ventana ----
function contenido(activa) {
  const evento = leer('cotizacion.evento', { nombre: '', fecha: '' });
  return `
    <div class="mx-auto flex max-w-6xl flex-col gap-6 px-5 pt-6 sm:px-8 lg:pt-8">
      <header class="flex flex-col gap-2">
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Cotización y factura</h1>
        <p class="text-texto">Pagas una sola factura y Comfama le paga a cada artista su parte.</p>
      </header>

      ${pestanas('cot', 'Cotización y facturas', PESTANAS, activa)}

      <section role="tabpanel" id="cot-panel-actual" aria-labelledby="cot-tab-actual" ${activa === 'actual' ? '' : 'hidden'}>
        <div data-vacia hidden class="flex flex-col items-start gap-4 rounded-2xl bg-superficie p-6 sm:p-8">
          <span class="flex size-12 items-center justify-center rounded-xl bg-marca-suave text-marca">${icono('recibo', 'size-6')}</span>
          <h2 class="text-xl font-semibold">Tu cotización está vacía</h2>
          <p class="text-texto">Busca artistas en el catálogo y agrega los servicios que necesitas.</p>
          <a href="#empresa-catalogo" class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">${icono('buscar', 'size-[18px]')} Ir al catálogo</a>
        </div>

        <div data-con-items class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <div class="flex flex-col gap-4">
            <form id="form-evento" novalidate class="grid gap-4 rounded-2xl border border-borde bg-superficie p-5 sm:grid-cols-2 sm:p-6">
              <h2 class="text-lg font-semibold sm:col-span-2">Datos del evento</h2>
              ${campoTexto({ id: 'ev-nombre', etiqueta: 'Nombre del evento', valor: evento.nombre, min: 1, max: 80, placeholder: 'Ej. Fiesta de fin de año' })}
              ${campoTexto({ id: 'ev-fecha', etiqueta: 'Fecha', valor: evento.fecha, tipo: 'fecha' })}
            </form>
            <ul class="flex flex-col gap-4" data-lista-items></ul>
            <a href="#empresa-catalogo" class="flex min-h-11 items-center gap-2 self-start rounded-lg px-3 text-sm font-semibold text-marca hover:bg-marca-suave">${icono('mas', 'size-[18px]')} Agregar más artistas</a>
          </div>
          <aside class="flex flex-col gap-5 rounded-2xl border border-borde bg-superficie p-5 sm:p-6 lg:sticky lg:top-6" aria-labelledby="titulo-resumen" data-resumen></aside>
        </div>
      </section>

      <section role="tabpanel" id="cot-panel-facturas" aria-labelledby="cot-tab-facturas" class="flex flex-col gap-4" ${activa === 'facturas' ? '' : 'hidden'}>
        <ul class="flex flex-col gap-4" data-lista-facturas></ul>
      </section>
    </div>

    ${dialogo({ id: 'dialogo-confirmar', titulo: '¿Confirmas la contratación?', contenido: '<div data-confirmar-contenido></div>' })}`;
}

// ---- Ítem de la cotización ----
function contador(clave, campo, valor, etiqueta, maximo) {
  const boton = 'flex size-10 items-center justify-center rounded-lg text-texto hover:bg-fondo disabled:opacity-40';
  return `
    <span class="flex items-center gap-2 text-[13px] text-texto">
      ${etiqueta}
      <span class="flex items-center rounded-lg border border-borde">
        <button type="button" class="${boton}" data-ajustar="${clave}" data-campo="${campo}" data-delta="-1" ${valor <= 1 ? 'disabled' : ''} aria-label="Menos ${etiqueta.toLowerCase()}">${icono('menos', 'size-4')}</button>
        <span class="w-7 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">${valor}</span>
        <button type="button" class="${boton}" data-ajustar="${clave}" data-campo="${campo}" data-delta="1" ${valor >= maximo ? 'disabled' : ''} aria-label="Más ${etiqueta.toLowerCase()}">${icono('mas', 'size-4')}</button>
      </span>
    </span>`;
}

function htmlItem(item) {
  const v = calcularItem(item);
  const disc = disciplina(item.artista.disciplina);
  const obra = esEntregaDeObra(item.oferta);
  const renglon = (nombre, detalle, valor) => `
    <li class="flex items-baseline justify-between gap-3 py-2 text-[15px]">
      <span class="flex flex-col"><span>${nombre}</span>${detalle ? `<span class="text-[13px] text-tenue">${detalle}</span>` : ''}</span>
      <span class="whitespace-nowrap tabular-nums">${valor}</span>
    </li>`;
  return `
    <li class="flex flex-col gap-3 rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
      <div class="flex items-start gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-marca-suave text-marca">${icono(disc.icono, 'size-5')}</span>
        <div class="flex min-w-0 flex-1 flex-col">
          <span class="text-[15px] font-semibold">${escapar(item.artista.nombre)}</span>
          <span class="text-[13px] text-texto">${tipoOferta(item.oferta.tipo).nombre} · ${escapar(item.oferta.nombre)}</span>
        </div>
        <button type="button" data-quitar="${escapar(item.clave)}" aria-label="Quitar ${escapar(item.oferta.nombre)}" class="flex size-10 shrink-0 items-center justify-center rounded-lg text-tenue hover:bg-fondo hover:text-error">${icono('papelera', 'size-[18px]')}</button>
      </div>
      ${obra ? '' : `<div class="flex flex-wrap gap-x-5 gap-y-2">${contador(item.clave, 'personas', item.personas, 'Personas', 50)}${contador(item.clave, 'dias', item.dias, 'Días', 30)}</div>`}
      <ul class="divide-y divide-borde border-t border-borde">
        ${renglon('Honorarios del artista', 'Lo que recibe el artista', pesos(v.honorarios))}
        ${renglon('Póliza por evento', obra ? 'No aplica: es entrega de obra' : `Nivel de riesgo ${v.nivel} · cubre a cada persona en el evento`, pesos(v.poliza))}
        ${renglon('Transporte y montaje', 'Lo coordina Comfama', pesos(v.logistica))}
        <li class="flex items-baseline justify-between gap-3 pt-3 text-[15px] font-semibold"><span>Subtotal</span><span class="tabular-nums">${pesos(v.subtotal)}</span></li>
      </ul>
    </li>`;
}

function htmlResumen(items) {
  const t = calcularTotales(items);
  const artistas = new Set(items.map((i) => i.artista.id)).size;
  return `
    <div class="flex flex-col gap-1">
      <h2 id="titulo-resumen" class="text-[15px] font-medium text-texto">Total a pagar</h2>
      <p class="text-4xl font-bold tracking-tight tabular-nums">${pesos(t.total)}</p>
      <p class="text-[13px] text-tenue">${items.length} ${items.length === 1 ? 'servicio' : 'servicios'} · ${artistas} ${artistas === 1 ? 'artista' : 'artistas'}</p>
    </div>
    <ul class="flex flex-col divide-y divide-borde text-[15px]">
      <li class="flex justify-between gap-3 py-2"><span>Para los artistas</span><span class="tabular-nums">${pesos(t.honorarios)}</span></li>
      <li class="flex justify-between gap-3 py-2"><span>Pólizas por evento</span><span class="tabular-nums">${pesos(t.poliza)}</span></li>
      <li class="flex justify-between gap-3 py-2"><span>Transporte y montaje</span><span class="tabular-nums">${pesos(t.logistica)}</span></li>
    </ul>
    <div class="flex flex-col gap-2 rounded-xl bg-fondo p-4">
      <span class="text-[13px] font-semibold text-texto">Forma de pago</span>
      <span class="flex justify-between gap-3 text-[15px]"><span>Anticipo 50 % al confirmar</span><strong class="tabular-nums">${pesos(t.anticipo)}</strong></span>
      <span class="flex justify-between gap-3 text-[15px]"><span>Saldo 50 % al terminar</span><span class="tabular-nums">${pesos(t.saldo)}</span></span>
    </div>
    <button type="button" id="confirmar" class="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">
      ${icono('recibo', 'size-[18px]')} Confirmar y generar factura
    </button>
    <p class="text-[13px] text-tenue">Una sola factura para todos los artistas. Prototipo: valores sin impuestos.</p>`;
}

// ---- Factura confirmada ----
function htmlFactura(c, abierta) {
  const estado = estadoPago(c);
  const t = c.totales;
  const pasos = [
    { nombre: 'Factura generada', detalle: fecha(c.fechaEmision), hecho: true },
    { nombre: `Anticipo 50 % · ${pesos(t.anticipo)}`, detalle: c.pagos.anticipo.estado === 'pagado' ? `Pagado el ${fecha(c.pagos.anticipo.fecha)}` : 'Pendiente', hecho: c.pagos.anticipo.estado === 'pagado' },
    { nombre: 'Evento', detalle: fecha(c.evento.fecha), hecho: c.pagos.saldo.estado === 'pagado' },
    { nombre: `Saldo 50 % · ${pesos(t.saldo)}`, detalle: c.pagos.saldo.estado === 'pagado' ? `Pagado el ${fecha(c.pagos.saldo.fecha)}` : 'Al terminar el evento', hecho: c.pagos.saldo.estado === 'pagado' },
  ];
  const siguiente = c.pagos.anticipo.estado !== 'pagado'
    ? `<button type="button" data-simular="${c.id}" data-parte="anticipo" class="min-h-11 rounded-lg border border-borde px-4 text-sm font-semibold hover:border-marca hover:text-marca">Simular pago del anticipo</button>`
    : c.pagos.saldo.estado !== 'pagado'
      ? `<button type="button" data-simular="${c.id}" data-parte="saldo" class="min-h-11 rounded-lg border border-borde px-4 text-sm font-semibold hover:border-marca hover:text-marca">Simular cierre del evento y pago del saldo</button>`
      : '';

  return `
    <li>
      <details class="group rounded-2xl border border-borde bg-superficie" ${abierta ? 'open' : ''}>
        <summary class="flex min-h-16 cursor-pointer list-none flex-wrap items-center gap-3 rounded-2xl px-5 py-3 sm:px-6 [&::-webkit-details-marker]:hidden">
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="text-[13px] text-tenue">${c.numero}</span>
            <span class="text-[15px] font-semibold">${escapar(c.evento.nombre)} · ${fecha(c.evento.fecha)}</span>
          </span>
          <span class="font-semibold tabular-nums">${pesos(t.total)}</span>
          <span class="flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold ${estado.clase}">${icono(estado.icono, 'size-4')} ${estado.nombre}</span>
          ${icono('abajo', 'size-5 text-tenue transition group-open:rotate-180')}
        </summary>
        <div class="flex flex-col gap-6 border-t border-borde px-5 py-6 sm:px-6">
          <ol class="flex flex-col gap-3 sm:flex-row sm:gap-2" aria-label="Línea de tiempo del pago">
            ${pasos.map((p) => `
              <li class="flex flex-1 items-start gap-2">
                <span class="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${p.hecho ? 'bg-exito text-white' : 'border border-borde bg-superficie text-tenue'}">${p.hecho ? icono('check', 'size-4') : ''}</span>
                <span class="flex flex-col"><span class="text-[13px] font-semibold">${p.nombre}</span><span class="text-[13px] text-tenue">${p.detalle}</span></span>
              </li>`).join('')}
          </ol>

          <article class="flex flex-col gap-4 rounded-xl border border-borde p-5" aria-label="Pre-factura ${c.numero}">
            <div class="flex flex-wrap justify-between gap-3">
              <div class="flex flex-col">
                <span class="text-[13px] font-semibold text-marca">Pre-factura consolidada</span>
                <span class="text-[13px] text-texto">${escapar(c.empresa)} · Contacto: ${escapar(c.contacto)}</span>
              </div>
              <span class="text-[13px] text-tenue">Emitida el ${fecha(c.fechaEmision)}</span>
            </div>
            <ul class="flex flex-col divide-y divide-borde text-[15px]">
              ${c.items.map((i) => `
                <li class="flex items-baseline justify-between gap-3 py-2">
                  <span class="flex flex-col"><span class="font-medium">${escapar(i.artista.nombre)}</span><span class="text-[13px] text-tenue">${escapar(i.oferta.nombre)} · recibe ${pesos(i.valores.honorarios)}</span></span>
                  <span class="whitespace-nowrap tabular-nums">${pesos(i.valores.subtotal)}</span>
                </li>`).join('')}
              <li class="flex justify-between gap-3 pt-3 font-semibold"><span>Total</span><span class="tabular-nums">${pesos(t.total)}</span></li>
            </ul>
            <p class="text-[13px] text-tenue">Documento de prototipo sin validez fiscal. En la versión real Comfama emite una sola factura electrónica y paga a cada artista su parte.</p>
          </article>

          <div class="flex flex-wrap gap-2">
            <button type="button" data-pdf="${c.id}" class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">${icono('recibo', 'size-[18px]')} Descargar PDF</button>
            ${siguiente}
          </div>
        </div>
      </details>
    </li>`;
}

// ---- Comportamiento ----
function montarCotizacion(raiz) {
  const $ = (selector) => raiz.querySelector(selector);
  const { usuario } = ROLES.empresa;
  let items = cargarCotizacion();
  let contrataciones = cargarContrataciones();
  let recienCreada = null;

  const irA = montarPestanas(raiz, 'cot', (id) => guardar('cotizacion.pestana', id));

  const pintarActual = () => {
    $('[data-vacia]').hidden = items.length > 0;
    $('[data-con-items]').hidden = items.length === 0;
    if (items.length) {
      $('[data-lista-items]').innerHTML = items.map(htmlItem).join('');
      $('[data-resumen]').innerHTML = htmlResumen(items);
    }
    actualizarConteo(raiz, 'actual', items.length);
    actualizarContadorMenu(raiz, 'empresa-cotizacion', items.length);
  };

  const pintarFacturas = () => {
    $('[data-lista-facturas]').innerHTML = contrataciones.length
      ? contrataciones.map((c, i) => htmlFactura(c, c.id === recienCreada || (i === 0 && !recienCreada))).join('')
      : '<li class="rounded-2xl bg-superficie p-6 text-[15px] text-texto">Aún no tienes facturas. Confirma una cotización para generar la primera.</li>';
    actualizarConteo(raiz, 'facturas', contrataciones.length);
  };

  const guardarItems = () => { guardarCotizacion(items); pintarActual(); };

  montarCampos($('#form-evento'), () => {
    guardar('cotizacion.evento', { nombre: valorCampo($('#ev-nombre')), fecha: valorCampo($('#ev-fecha')) });
  });

  $('[data-lista-items]').addEventListener('click', (ev) => {
    const ajustar = ev.target.closest('[data-ajustar]');
    if (ajustar) {
      const item = items.find((i) => i.clave === ajustar.dataset.ajustar);
      const maximo = ajustar.dataset.campo === 'personas' ? 50 : 30;
      item[ajustar.dataset.campo] = Math.min(maximo, Math.max(1, item[ajustar.dataset.campo] + Number(ajustar.dataset.delta)));
      guardarItems();
      $(`[data-ajustar="${CSS.escape(item.clave)}"][data-campo="${ajustar.dataset.campo}"][data-delta="${ajustar.dataset.delta}"]`)?.focus();
      return;
    }
    const quitar = ev.target.closest('[data-quitar]');
    if (!quitar) return;
    const posicion = items.findIndex((i) => i.clave === quitar.dataset.quitar);
    const [quitado] = items.splice(posicion, 1);
    guardarItems();
    mostrarAviso({ mensaje: `${quitado.oferta.nombre} quitado`, accion: { texto: 'Deshacer', alHacer: () => { items.splice(posicion, 0, quitado); guardarItems(); } } });
  });

  // Confirmar: primero los datos del evento, luego un resumen antes de generar la factura
  const dialogoConfirmar = $('#dialogo-confirmar');
  $('[data-resumen]').addEventListener('click', (ev) => {
    if (!ev.target.closest('#confirmar')) return;
    if (!validarCampos($('#form-evento'))) return;
    const t = calcularTotales(items);
    const artistas = new Set(items.map((i) => i.artista.id)).size;
    $('[data-confirmar-contenido]').innerHTML = `
      <div class="flex flex-col gap-5">
        <p class="text-[15px] text-texto">Vas a contratar a <strong>${artistas} ${artistas === 1 ? 'artista' : 'artistas'}</strong> para <strong>${escapar(valorCampo($('#ev-nombre')))}</strong> el <strong>${fecha(valorCampo($('#ev-fecha')))}</strong>.</p>
        <div class="flex flex-col gap-2 rounded-xl bg-fondo p-4 text-[15px]">
          <span class="flex justify-between gap-3"><span>Total</span><strong class="tabular-nums">${pesos(t.total)}</strong></span>
          <span class="flex justify-between gap-3"><span>Pagas hoy (anticipo 50 %)</span><strong class="tabular-nums text-marca">${pesos(t.anticipo)}</strong></span>
        </div>
        <p class="text-[13px] text-tenue">Después de confirmar ya no podrás quitar servicios de esta factura.</p>
        <div class="flex flex-wrap justify-end gap-2">
          <button type="button" data-cerrar-dialogo class="min-h-11 rounded-lg px-4 font-medium text-texto hover:bg-fondo">Volver</button>
          <button type="button" data-confirmar-final class="min-h-11 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">Sí, confirmar</button>
        </div>
      </div>`;
    dialogoConfirmar.showModal();
  });

  dialogoConfirmar.addEventListener('click', (ev) => {
    if (!ev.target.closest('[data-confirmar-final]')) return;
    const c = crearContratacion({
      items,
      evento: { nombre: valorCampo($('#ev-nombre')), fecha: valorCampo($('#ev-fecha')) },
      empresa: usuario.empresa,
      contacto: usuario.nombre,
    });
    dialogoConfirmar.close();
    items = [];
    guardarCotizacion(items);
    guardar('cotizacion.evento', { nombre: '', fecha: '' });
    $('#ev-nombre').value = '';
    $('#ev-fecha').value = '';
    contrataciones = cargarContrataciones();
    recienCreada = c.id;
    pintarActual();
    pintarFacturas();
    irA('facturas');
    mostrarAviso({ mensaje: `Factura ${c.numero} generada` });
  });

  $('[data-lista-facturas]').addEventListener('click', (ev) => {
    const pdf = ev.target.closest('[data-pdf]');
    if (pdf) {
      const c = contrataciones.find((x) => x.id === pdf.dataset.pdf);
      descargarArchivo(crearPdf(bloquesPdfFactura(c)), `${c.numero}.pdf`);
      return mostrarAviso({ mensaje: `Descargando ${c.numero}.pdf` });
    }
    const simular = ev.target.closest('[data-simular]');
    if (!simular) return;
    const c = contrataciones.find((x) => x.id === simular.dataset.simular);
    c.pagos[simular.dataset.parte] = { estado: 'pagado', fecha: hoyIso() };
    guardarContrataciones(contrataciones);
    recienCreada = c.id;
    pintarFacturas();
    mostrarAviso({ mensaje: simular.dataset.parte === 'anticipo' ? 'Anticipo registrado' : 'Factura pagada por completo' });
  });

  pintarActual();
  pintarFacturas();
}
// ==== Fin V2.3 ====
