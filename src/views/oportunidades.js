// ==== V3.2: Oportunidades (HU-03) ====
// Tres pestañas para el artista: convocatorias abiertas de empresas afiliadas (con las
// que encajan con su perfil destacadas), sus postulaciones con su estado y el motivo
// si no lo eligieron, y sus pagos por partes. Postularse abre un diálogo con avisos.

import { layoutApp, montarLayoutApp } from '../layout/app-layout.js';
import { dialogo } from '../layout/comun.js';
import { icono } from '../ui/icons.js';
import { pestanas, montarPestanas, actualizarConteo } from '../ui/pestanas.js';
import { tarjetaConvocatoria } from '../ui/convocatoria.js';
import { campoPesos, campoTexto, montarCampos, validarCampos, valorCampo, validarCampo, escapar } from '../ui/campos.js';
import { mostrarAviso } from '../ui/aviso.js';
import { disciplina, ESTADOS_POSTULACION } from '../data/catalogos.js';
import { cargarPerfil, progresoVitrina, nuevoId } from '../logic/vitrina.js';
import {
  cargarConvocatorias, cargarPostulaciones, guardarPostulaciones, abiertas, encajaConPerfil,
  avisosPostulacion, pagosDe, hoyIso,
} from '../logic/oportunidades.js';
import { leer, guardar } from '../logic/almacen.js';
import { pesos, miles, fecha } from '../logic/formato.js';

const PESTANAS = [
  { id: 'convocatorias', etiqueta: 'Convocatorias', icono: 'megafono' },
  { id: 'postulaciones', etiqueta: 'Mis postulaciones', icono: 'enviar' },
  { id: 'pagos', etiqueta: 'Pagos', icono: 'billetera' },
];

export const vistaOportunidades = {
  titulo: 'Oportunidades',
  render: () => layoutApp('artista', 'artista-oportunidades', contenido(leer('oportunidades.pestana', 'convocatorias'))),
  montar: (raiz) => {
    montarLayoutApp(raiz);
    montarOportunidades(raiz);
  },
};

// ---- Estructura de la ventana ----
function contenido(activa) {
  const panel = (id, cuerpo) => `
    <section role="tabpanel" id="op-panel-${id}" aria-labelledby="op-tab-${id}" class="flex flex-col gap-4" ${id === activa ? '' : 'hidden'}>${cuerpo}</section>`;

  return `
    <div class="mx-auto flex max-w-4xl flex-col gap-6 px-5 pt-6 sm:px-8 lg:pt-8">
      <header class="flex flex-col gap-2">
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Oportunidades</h1>
        <p class="text-texto">Convocatorias de empresas afiliadas a Comfama y el estado de tus postulaciones.</p>
      </header>

      ${pestanas('op', 'Oportunidades', PESTANAS, activa)}

      ${panel('convocatorias', `
        <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Filtrar convocatorias">
          ${['para-mi', 'todas'].map((f) => `
            <label class="cursor-pointer">
              <input type="radio" name="op-filtro" value="${f}" class="peer sr-only" ${f === 'para-mi' ? 'checked' : ''} />
              <span class="flex min-h-11 items-center gap-2 rounded-full border border-borde px-4 text-sm text-texto peer-checked:border-marca peer-checked:bg-marca-suave peer-checked:font-semibold peer-checked:text-marca peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-marca" data-etiqueta-filtro="${f}"></span>
            </label>`).join('')}
        </div>
        <ul class="flex flex-col gap-4" data-lista-convocatorias></ul>`)}

      ${panel('postulaciones', '<ul class="flex flex-col gap-4" data-lista-postulaciones></ul>')}

      ${panel('pagos', `
        <div class="grid grid-cols-2 gap-3" data-resumen-pagos></div>
        <ul class="flex flex-col gap-4" data-lista-pagos></ul>
        <p class="text-[13px] text-tenue">Pagos simulados del prototipo. En la versión real los liquida la factura única de Comfama.</p>`)}
    </div>

    ${dialogo({ id: 'dialogo-postular', titulo: 'Postularme', contenido: '<div data-form-postular></div>' })}`;
}

// ---- Postulación ----
function htmlPostulacion(p) {
  const estado = ESTADOS_POSTULACION[p.estado];
  const nivel = p.estado === 'enviada' ? 0 : p.estado === 'vista' ? 1 : 2;
  const pasos = ['Enviada', 'Vista', 'Decisión'];
  return `
    <li class="flex flex-col gap-4 rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="flex min-w-0 flex-col gap-1">
          <span class="flex items-center gap-2 text-[13px] text-texto">${icono('edificio', 'size-4 text-tenue')} ${escapar(p.empresa)}</span>
          <h3 class="text-lg font-semibold">${escapar(p.titulo)}</h3>
        </div>
        <span class="flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold ${estado.clase}">${icono(estado.icono, 'size-4')} ${estado.nombre}</span>
      </div>
      <p class="text-[13px] text-texto">
        Enviada el ${fecha(p.fechaEnvio)} · Evento el ${fecha(p.fechaEvento)} · Propuesta de <strong class="tabular-nums">${pesos(p.precio)}</strong> · ${p.conPoliza ? 'Con póliza' : 'Sin póliza'}
      </p>
      <ol class="flex items-center gap-2" aria-label="Avance de la postulación">
        ${pasos.map((nombre, i) => `
          ${i > 0 ? `<li aria-hidden="true" class="h-px flex-1 ${i <= nivel ? 'bg-marca/50' : 'bg-borde'}"></li>` : ''}
          <li class="flex items-center gap-1.5 text-[13px] ${i <= nivel ? 'font-semibold text-tinta' : 'text-tenue'}">
            <span class="size-2.5 rounded-full ${i <= nivel ? 'bg-marca' : 'bg-borde'}" aria-hidden="true"></span>${nombre}${i <= nivel ? '<span class="sr-only"> (completado)</span>' : ''}
          </li>`).join('')}
      </ol>
      ${p.estado === 'no-seleccionado' ? `
        <div class="flex flex-col gap-2 rounded-xl bg-fondo p-4 text-[15px]">
          <p><span class="font-semibold">Por qué no te eligieron:</span> ${escapar(p.motivo)}</p>
          <p class="flex items-start gap-2 text-texto">${icono('bombillo', 'size-[18px] mt-0.5 text-marca')} <span><span class="font-semibold text-tinta">Para la próxima:</span> ${escapar(p.mejora)}</span></p>
        </div>` : ''}
      ${p.estado === 'elegido' ? `
        <div class="flex flex-wrap items-center gap-3 rounded-xl bg-exito/10 p-4">
          <p class="min-w-0 flex-1 text-[15px] text-tinta">La empresa aceptó tu propuesta. El anticipo ya está en tus pagos.</p>
          <button type="button" data-ir-pagos class="min-h-11 rounded-lg bg-superficie px-4 text-sm font-semibold hover:text-marca">Ver pagos</button>
          <button type="button" data-poliza-desde="${p.id}" class="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-marca hover:bg-superficie">${icono('escudo', 'size-4')} Póliza del evento</button>
        </div>` : ''}
      ${p.estado === 'enviada' ? `
        <button type="button" data-retirar="${p.id}" class="min-h-11 self-start rounded-lg px-3 text-sm font-medium text-error hover:bg-error/10">Retirar postulación</button>` : ''}
    </li>`;
}

// ---- Pagos ----
function htmlPago(p) {
  const { anticipo, saldo } = pagosDe(p);
  const renglon = (nombre, parte, detallePendiente) => `
    <li class="flex flex-wrap items-center justify-between gap-2 py-3">
      <span class="flex flex-col">
        <span class="text-[15px]">${nombre}</span>
        <span class="text-[13px] text-tenue">${parte.estado === 'recibido' ? `Recibido el ${fecha(parte.fecha)}` : detallePendiente}</span>
      </span>
      <span class="flex items-center gap-3">
        <span class="font-semibold tabular-nums">${pesos(parte.monto)}</span>
        ${parte.estado === 'recibido'
          ? `<span class="flex items-center gap-1 rounded-full bg-exito/10 px-2.5 py-1 text-[13px] font-semibold text-exito">${icono('check', 'size-4')} Recibido</span>`
          : `<span class="flex items-center gap-1 rounded-full bg-alerta/10 px-2.5 py-1 text-[13px] font-semibold text-alerta">${icono('reloj', 'size-4')} Pendiente</span>`}
      </span>
    </li>`;
  return `
    <li class="flex flex-col gap-2 rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <div class="flex flex-col gap-1">
          <span class="text-[13px] text-texto">${escapar(p.empresa)}</span>
          <h3 class="text-lg font-semibold">${escapar(p.titulo)}</h3>
        </div>
        <span class="text-[15px]">Total <strong class="tabular-nums">${pesos(p.precio)}</strong></span>
      </div>
      <ul class="divide-y divide-borde">
        ${renglon('Anticipo (50 %)', anticipo, 'Se paga al confirmar el evento')}
        ${renglon('Saldo (50 %)', saldo, `Se paga al terminar el evento (${fecha(p.fechaEvento)})`)}
      </ul>
    </li>`;
}

// ---- Diálogo para postularse ----
function htmlFormPostular(c, precioInicial, tarifa) {
  return `
    <form id="form-postular" novalidate class="flex flex-col gap-5">
      <div class="flex flex-col gap-1 rounded-xl bg-fondo p-4">
        <span class="text-[13px] text-texto">${escapar(c.empresa)}</span>
        <span class="font-semibold">${escapar(c.titulo)}</span>
        <span class="text-[13px] text-texto">Evento el ${fecha(c.fechaEvento)} · ${escapar(c.municipio)} · Presupuesto hasta <strong>${pesos(c.presupuesto)}</strong></span>
      </div>
      <div class="flex flex-col gap-2">
        ${campoPesos({ id: 'pp-precio', etiqueta: 'Tu precio para este evento', valor: precioInicial, min: 1, max: 500_000_000 })}
        ${tarifa ? `<button type="button" data-usar-tarifa class="min-h-10 self-start rounded-full border border-marca/40 px-3 text-[13px] font-semibold text-marca hover:bg-marca-suave">Usar mi tarifa calculada (${pesos(tarifa.total)})</button>` : ''}
      </div>
      <label class="flex cursor-pointer items-start gap-3 rounded-xl border border-borde p-4 has-checked:border-marca/50 has-checked:bg-marca-suave/40">
        <input type="checkbox" id="pp-poliza" checked class="mt-0.5 size-5 shrink-0 accent-marca" />
        <span class="flex flex-col gap-0.5">
          <span class="flex items-center gap-2 text-[15px] font-medium">${icono('escudo', 'size-[18px] text-marca')} Incluyo póliza por evento</span>
          <span class="text-[13px] text-tenue">La solicitas en Pólizas si te eligen.</span>
        </span>
      </label>
      ${campoTexto({ id: 'pp-mensaje', etiqueta: 'Mensaje para la empresa (opcional)', max: 300, multilinea: true, placeholder: 'Cuéntales por qué eres buena opción para este evento.' })}
      <ul class="flex flex-col gap-2" data-avisos-postular role="status"></ul>
      <div class="flex flex-wrap justify-end gap-2">
        <button type="button" data-cerrar-dialogo class="min-h-11 rounded-lg px-4 font-medium text-texto hover:bg-fondo">Cancelar</button>
        <button type="submit" class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">${icono('enviar', 'size-[18px]')} Enviar postulación</button>
      </div>
    </form>`;
}

// ---- Comportamiento ----
function montarOportunidades(raiz) {
  const $ = (selector) => raiz.querySelector(selector);
  const perfil = cargarPerfil();
  const progreso = progresoVitrina(perfil).porcentaje;
  const convocatorias = cargarConvocatorias();
  const postulaciones = cargarPostulaciones();
  const tarifa = leer('tarifa', null);
  let filtro = 'para-mi';

  $('[data-etiqueta-filtro="para-mi"]').innerHTML = `${icono(disciplina(perfil.disciplina).icono, 'size-[18px]')} Para ${disciplina(perfil.disciplina).nombre.toLowerCase()}`;
  $('[data-etiqueta-filtro="todas"]').textContent = 'Todas';

  const irA = montarPestanas(raiz, 'op', (id) => guardar('oportunidades.pestana', id));

  const pintar = () => {
    const lista = abiertas(convocatorias);
    const visibles = filtro === 'para-mi' ? lista.filter((c) => encajaConPerfil(c, perfil)) : lista;
    const postuladas = new Set(postulaciones.map((p) => p.convocatoriaId));
    $('[data-lista-convocatorias]').innerHTML = visibles.length
      ? visibles.map((c) => tarjetaConvocatoria(c, { perfil, postulado: postuladas.has(c.id) })).join('')
      : `<li class="flex flex-col items-start gap-3 rounded-2xl bg-superficie p-6 text-[15px] text-texto">
           No hay convocatorias abiertas para tu disciplina en este momento.
           <button type="button" data-ver-todas class="min-h-11 rounded-lg border border-borde px-4 text-sm font-semibold hover:border-marca hover:text-marca">Ver todas las convocatorias</button>
         </li>`;

    $('[data-lista-postulaciones]').innerHTML = postulaciones.length
      ? [...postulaciones].sort((a, b) => b.fechaEnvio.localeCompare(a.fechaEnvio)).map(htmlPostulacion).join('')
      : '<li class="rounded-2xl bg-superficie p-6 text-[15px] text-texto">Aún no te has postulado. Revisa las convocatorias abiertas.</li>';

    const elegidas = postulaciones.filter((p) => p.estado === 'elegido');
    const partes = elegidas.flatMap((p) => Object.values(pagosDe(p)));
    const suma = (estado) => partes.filter((x) => x.estado === estado).reduce((s, x) => s + x.monto, 0);
    $('[data-resumen-pagos]').innerHTML = [['Recibido', suma('recibido'), 'text-exito'], ['Por recibir', suma('pendiente'), 'text-alerta']]
      .map(([nombre, valor, color]) => `
        <div class="flex flex-col gap-1 rounded-2xl border border-borde bg-superficie p-4 sm:p-5">
          <span class="text-[13px] text-texto">${nombre}</span>
          <span class="text-2xl font-bold tabular-nums ${color}">${pesos(valor)}</span>
        </div>`).join('');
    $('[data-lista-pagos]').innerHTML = elegidas.length
      ? elegidas.map(htmlPago).join('')
      : '<li class="rounded-2xl bg-superficie p-6 text-[15px] text-texto">Cuando una empresa te elija, aquí verás tus pagos.</li>';

    actualizarConteo(raiz, 'convocatorias', lista.length);
    actualizarConteo(raiz, 'postulaciones', postulaciones.length);
    actualizarConteo(raiz, 'pagos', elegidas.length);
  };

  raiz.querySelectorAll('input[name="op-filtro"]').forEach((radio) =>
    radio.addEventListener('change', () => { filtro = radio.value; pintar(); }),
  );

  $('#op-panel-convocatorias').addEventListener('click', (ev) => {
    if (ev.target.closest('[data-ver-postulaciones]')) return irA('postulaciones');
    if (ev.target.closest('[data-ver-todas]')) {
      $('input[name="op-filtro"][value="todas"]').checked = true;
      filtro = 'todas';
      return pintar();
    }
    const boton = ev.target.closest('[data-postular]');
    if (boton) abrirPostulacion(convocatorias.find((c) => c.id === boton.dataset.postular));
  });

  $('#op-panel-postulaciones').addEventListener('click', (ev) => {
    if (ev.target.closest('[data-ir-pagos]')) return irA('pagos');
    const poliza = ev.target.closest('[data-poliza-desde]');
    if (poliza) {
      guardar('poliza.desde', poliza.dataset.polizaDesde);
      location.hash = 'artista-polizas';
      return;
    }
    const retirar = ev.target.closest('[data-retirar]');
    if (!retirar) return;
    const posicion = postulaciones.findIndex((p) => p.id === retirar.dataset.retirar);
    const [quitada] = postulaciones.splice(posicion, 1);
    guardarPostulaciones(postulaciones);
    pintar();
    mostrarAviso({
      mensaje: 'Postulación retirada',
      accion: { texto: 'Deshacer', alHacer: () => { postulaciones.splice(posicion, 0, quitada); guardarPostulaciones(postulaciones); pintar(); } },
    });
  });

  const dialogoPostular = $('#dialogo-postular');
  const abrirPostulacion = (c) => {
    const contenedor = $('[data-form-postular]');
    const precioInicial = tarifa ? tarifa.total : '';
    contenedor.innerHTML = htmlFormPostular(c, precioInicial, tarifa);
    const form = contenedor.querySelector('#form-postular');
    const inputPrecio = form.querySelector('#pp-precio');
    const casilla = form.querySelector('#pp-poliza');

    const pintarAvisos = () => {
      const avisos = avisosPostulacion({ precio: valorCampo(inputPrecio), conPoliza: casilla.checked, convocatoria: c, tarifa, progreso });
      form.querySelector('[data-avisos-postular]').innerHTML = avisos.map((a) => `
        <li class="flex items-start gap-2 rounded-xl bg-alerta/10 px-3 py-2 text-[13px] text-alerta">${icono('alerta', 'size-4 mt-px')} <span>${a}</span></li>`).join('');
    };

    montarCampos(form, pintarAvisos);
    casilla.addEventListener('change', pintarAvisos);
    form.querySelector('[data-usar-tarifa]')?.addEventListener('click', () => {
      inputPrecio.value = miles(tarifa.total);
      validarCampo(inputPrecio);
      pintarAvisos();
    });
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (!validarCampos(form)) return;
      postulaciones.push({
        id: nuevoId(), convocatoriaId: c.id, titulo: c.titulo, empresa: c.empresa, fechaEvento: c.fechaEvento,
        fechaEnvio: hoyIso(), precio: valorCampo(inputPrecio), conPoliza: casilla.checked,
        mensaje: valorCampo(form.querySelector('#pp-mensaje')), estado: 'enviada',
      });
      guardarPostulaciones(postulaciones);
      dialogoPostular.close();
      pintar();
      mostrarAviso({ mensaje: `Postulación enviada a ${c.empresa}`, accion: { texto: 'Ver', alHacer: () => irA('postulaciones') } });
    });

    pintarAvisos();
    dialogoPostular.showModal();
    inputPrecio.focus();
  };

  pintar();
}
// ==== Fin V3.2 ====
