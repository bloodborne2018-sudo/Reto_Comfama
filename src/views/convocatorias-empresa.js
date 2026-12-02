// ==== V2.2: Convocatorias de la empresa (HU-02, rueda de negocios) ====
// "Mis convocatorias": estado (abierta, en evaluación, adjudicada), postulados con su
// propuesta, ver perfil y elegir uno con un motivo para los demás; el elegido se lleva a
// la cotización. "Publicar nueva": 4 pasos con borrador automático, rango de referencia
// de precios y vista previa idéntica a la que verán los artistas en Oportunidades.

import { layoutApp, montarLayoutApp, actualizarContadorMenu } from '../layout/app-layout.js';
import { dialogo } from '../layout/comun.js';
import { icono } from '../ui/icons.js';
import { pestanas, montarPestanas, actualizarConteo } from '../ui/pestanas.js';
import { indicadorPasos, actualizarIndicador } from '../ui/pasos.js';
import { campoTexto, campoPesos, montarCampos, validarCampos, valorCampo, mostrarErrorCampo, escapar } from '../ui/campos.js';
import { mostrarAviso } from '../ui/aviso.js';
import { tarjetaConvocatoria } from '../ui/convocatoria.js';
import { detalleArtista, iniciales } from '../ui/perfil-artista.js';
import { ROLES } from '../data/roles.js';
import { DISCIPLINAS, TIPOS_OFERTA, TIPOS_EVENTO, ESTADOS_CONVOCATORIA, MOTIVOS_DESCARTE, disciplina } from '../data/catalogos.js';
import {
  convocatoriasDe, estadoConvocatoria, publicarConvocatoria, postulantesDe, marcarVista, adjudicar,
  rangoReferencia, ofertaDesdeConvocatoria,
} from '../logic/convocatorias.js';
import { cargarCotizacion, alternarEnCotizacion, claveItem } from '../logic/catalogo.js';
import { leer, guardar, borrar } from '../logic/almacen.js';
import { pesos, miles, fecha } from '../logic/formato.js';

const PESTANAS = [
  { id: 'mias', etiqueta: 'Mis convocatorias', icono: 'megafono' },
  { id: 'publicar', etiqueta: 'Publicar nueva', icono: 'mas' },
];
const PASOS = ['Qué necesitas', 'Cuándo y dónde', 'Presupuesto', 'Revisar'];
const BORRADOR_VACIO = { disciplina: '', modalidad: '', tipoEvento: '', titulo: '', fechaEvento: '', cierre: '', municipio: '', descripcion: '', presupuesto: '' };

export const vistaConvocatoriasEmpresa = {
  titulo: 'Convocatorias',
  render: () => layoutApp('empresa', 'empresa-convocatorias', contenido(leer('convocatorias.pestana', 'mias'), { ...BORRADOR_VACIO, ...leer('convocatoria.borrador', {}) })),
  montar: (raiz) => {
    montarLayoutApp(raiz);
    montarConvocatorias(raiz);
  },
};

// ---- Estructura de la ventana ----
function selectRequerido(id, etiqueta, opciones, valor) {
  return `
    <div class="flex flex-col gap-2">
      <label for="${id}" class="text-[15px] font-medium">${etiqueta}</label>
      <select id="${id}" aria-describedby="${id}-error" class="h-11 rounded-lg border border-borde bg-superficie px-3 text-base outline-none focus:border-marca">
        <option value="">Elige una opción</option>
        ${opciones.map((o) => `<option value="${o.id}" ${o.id === valor ? 'selected' : ''}>${o.nombre}</option>`).join('')}
      </select>
      <p id="${id}-error" class="hidden items-center gap-1.5 text-[13px] font-medium text-error" role="alert"></p>
    </div>`;
}

function contenido(activa, b) {
  const panel = (id, cuerpo, clases = 'flex flex-col gap-4') => `
    <section role="tabpanel" id="cv-panel-${id}" aria-labelledby="cv-tab-${id}" class="${clases}" ${id === activa ? '' : 'hidden'}>${cuerpo}</section>`;

  return `
    <div class="mx-auto flex max-w-4xl flex-col gap-6 px-5 pt-6 sm:px-8 lg:pt-8">
      <header class="flex flex-col gap-2">
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Convocatorias</h1>
        <p class="text-texto">Publica lo que necesitas y elige entre los artistas que se postulen.</p>
      </header>

      ${pestanas('cv', 'Convocatorias', PESTANAS, activa)}

      ${panel('mias', '<ul class="flex flex-col gap-4" data-lista-mias></ul>')}

      ${panel('publicar', `
        <div class="flex flex-col gap-6 rounded-2xl border border-borde bg-superficie p-5 sm:p-8">
          ${indicadorPasos(PASOS)}
          <form id="form-conv" novalidate class="flex flex-col gap-8">
            <section data-paso="0" aria-labelledby="cv-titulo-paso-0" class="flex flex-col gap-6">
              <h2 id="cv-titulo-paso-0" tabindex="-1" class="text-xl font-bold outline-none">¿Qué necesitas?</h2>
              <fieldset class="flex flex-col gap-3" aria-describedby="cv-disciplina-error">
                <legend class="mb-3 text-[15px] font-medium">Disciplina</legend>
                <div class="flex flex-wrap gap-2">
                  ${DISCIPLINAS.map((d) => `
                    <label class="cursor-pointer">
                      <input type="radio" name="cv-disciplina" value="${d.id}" class="peer sr-only" ${d.id === b.disciplina ? 'checked' : ''} />
                      <span class="flex min-h-11 items-center gap-2 rounded-full border border-borde px-4 text-sm text-texto peer-checked:border-marca peer-checked:bg-marca-suave peer-checked:font-semibold peer-checked:text-marca peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-marca">${icono(d.icono, 'size-[18px]')} ${d.nombre}</span>
                    </label>`).join('')}
                </div>
                <p id="cv-disciplina-error" class="hidden items-center gap-1.5 text-[13px] font-medium text-error" role="alert"></p>
              </fieldset>
              <div class="grid gap-6 sm:grid-cols-2">
                ${selectRequerido('cv-modalidad', 'Modalidad', TIPOS_OFERTA, b.modalidad)}
                ${selectRequerido('cv-evento', 'Tipo de evento', TIPOS_EVENTO, b.tipoEvento)}
              </div>
              ${campoTexto({ id: 'cv-titulo', etiqueta: 'Título de la convocatoria', valor: b.titulo, min: 1, max: 80, placeholder: 'Ej. Show acústico para la fiesta de fin de año' })}
            </section>

            <section data-paso="1" aria-labelledby="cv-titulo-paso-1" class="flex flex-col gap-6" hidden>
              <h2 id="cv-titulo-paso-1" tabindex="-1" class="text-xl font-bold outline-none">¿Cuándo y dónde?</h2>
              <div class="grid gap-6 sm:grid-cols-2">
                ${campoTexto({ id: 'cv-fecha', etiqueta: 'Fecha del evento', valor: b.fechaEvento, tipo: 'fecha' })}
                ${campoTexto({ id: 'cv-cierre', etiqueta: 'Cierre de postulaciones', valor: b.cierre, tipo: 'fecha', descripcion: 'Hasta cuándo pueden postularse los artistas.' })}
              </div>
              ${campoTexto({ id: 'cv-municipio', etiqueta: 'Municipio', valor: b.municipio, min: 1, max: 40, placeholder: 'Ej. Itagüí' })}
              ${campoTexto({ id: 'cv-descripcion', etiqueta: 'Describe lo que buscas', valor: b.descripcion, min: 20, max: 400, multilinea: true,
                descripcion: 'Duración, número de personas, espacio y lo que esperas del artista.' })}
            </section>

            <section data-paso="2" aria-labelledby="cv-titulo-paso-2" class="flex flex-col gap-6" hidden>
              <h2 id="cv-titulo-paso-2" tabindex="-1" class="text-xl font-bold outline-none">¿Cuál es tu presupuesto?</h2>
              ${campoPesos({ id: 'cv-presupuesto', etiqueta: 'Presupuesto máximo', valor: b.presupuesto, min: 100_000, max: 100_000_000 })}
              <div data-referencia></div>
              <ul class="flex flex-col gap-2" data-avisos-presupuesto role="status"></ul>
            </section>

            <section data-paso="3" aria-labelledby="cv-titulo-paso-3" class="flex flex-col gap-4" hidden>
              <h2 id="cv-titulo-paso-3" tabindex="-1" class="text-xl font-bold outline-none">Así la verán los artistas</h2>
              <ul data-vista-previa></ul>
              <p class="text-[13px] text-tenue" data-alcance></p>
            </section>

            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-borde pt-6">
              <button type="button" id="cv-atras" class="invisible flex min-h-11 items-center gap-2 rounded-lg px-4 font-medium text-texto hover:bg-fondo">
                ${icono('flechaIzquierda', 'size-[18px]')} Atrás
              </button>
              <button type="submit" class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">
                <span data-texto-siguiente>Siguiente</span> ${icono('flechaDerecha', 'size-[18px]')}
              </button>
            </div>
          </form>
          <div class="flex flex-wrap items-center justify-between gap-2 text-[13px] text-tenue">
            <span class="flex items-center gap-1.5" data-estado-borrador>${icono('check', 'size-4 text-exito')} El borrador se guarda solo</span>
            <button type="button" id="cv-descartar" class="min-h-10 rounded-lg px-3 font-semibold text-texto hover:bg-fondo">Descartar borrador</button>
          </div>
        </div>`)}
    </div>

    ${dialogo({ id: 'dialogo-perfil', titulo: 'Perfil del postulado', ancho: 'w-[min(760px,calc(100%-2rem))]', contenido: '<div data-perfil-contenido></div>' })}
    ${dialogo({ id: 'dialogo-elegir', titulo: 'Elegir artista', contenido: '<div data-elegir-contenido></div><div data-avisos aria-live="polite" class="pointer-events-none flex justify-center"></div>' })}`;
}

// ---- Convocatoria propia con sus postulados ----
function htmlPostulante(c, p, estado) {
  const disc = disciplina(p.artista.disciplina);
  const elegido = c.adjudicada?.artistaId === p.artistaId;
  return `
    <li class="flex flex-col gap-3 rounded-xl border ${elegido ? 'border-exito/40 bg-exito/5' : 'border-borde'} p-4">
      <div class="flex items-start gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-marca-suave text-sm font-bold text-marca" aria-hidden="true">${escapar(iniciales(p.artista.nombre))}</span>
        <div class="flex min-w-0 flex-1 flex-col">
          <span class="text-[15px] font-semibold">${escapar(p.artista.nombre)}</span>
          <span class="flex items-center gap-1.5 text-[13px] text-texto">${icono(disc.icono, 'size-4 text-tenue')} ${disc.nombre}${p.artista.ciudad ? ` · ${escapar(p.artista.ciudad)}` : ''}</span>
        </div>
        <span class="flex flex-col items-end">
          <span class="font-semibold tabular-nums">${pesos(p.precio)}</span>
          ${p.precio > c.presupuesto ? `<span class="text-[13px] font-semibold text-alerta">Supera tu presupuesto</span>` : ''}
        </span>
      </div>
      ${p.mensaje ? `<p class="rounded-lg bg-fondo px-3 py-2 text-[15px] text-texto">“${escapar(p.mensaje)}”</p>` : ''}
      <div class="flex flex-wrap items-center gap-2">
        ${p.conPoliza
          ? `<span class="flex items-center gap-1 rounded-full bg-fondo px-2.5 py-1 text-[13px] text-texto">${icono('escudo', 'size-4 text-marca')} Con póliza</span>`
          : `<span class="flex items-center gap-1 rounded-full bg-alerta/10 px-2.5 py-1 text-[13px] font-semibold text-alerta">${icono('alerta', 'size-4')} Sin póliza</span>`}
        <span class="text-[13px] text-tenue">Enviada el ${fecha(p.fechaEnvio)}</span>
        <span class="ml-auto flex flex-wrap gap-2">
          <button type="button" data-ver-perfil="${escapar(p.artistaId)}" class="min-h-11 rounded-lg border border-borde px-4 text-sm font-semibold hover:border-marca hover:text-marca">Ver perfil</button>
          ${estado === 'adjudicada'
            ? (elegido ? `<span class="flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-exito">${icono('circuloCheck', 'size-[18px]')} Elegido</span>` : '<span class="flex min-h-11 items-center px-2 text-sm text-tenue">No seleccionado</span>')
            : `<button type="button" data-elegir="${escapar(p.artistaId)}" data-conv="${c.id}" class="min-h-11 rounded-lg bg-marca px-4 text-sm font-semibold text-white hover:bg-marca-oscuro">Elegir</button>`}
        </span>
      </div>
    </li>`;
}

function htmlMia(c, abierta) {
  const estado = estadoConvocatoria(c);
  const info = ESTADOS_CONVOCATORIA[estado];
  const postulantes = postulantesDe(c);
  const enCotizacion = c.adjudicada && cargarCotizacion().some((i) => i.clave === claveItem(c.adjudicada.artistaId, `conv-${c.id}`));
  return `
    <li>
      <details data-conv-detalle="${c.id}" class="group rounded-2xl border border-borde bg-superficie" ${abierta ? 'open' : ''}>
        <summary class="flex min-h-16 cursor-pointer list-none flex-wrap items-center gap-3 rounded-2xl px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
          <span class="flex min-w-0 flex-1 flex-col gap-1">
            <span class="text-[15px] font-semibold">${escapar(c.titulo)}</span>
            <span class="text-[13px] text-texto">${postulantes.length} ${postulantes.length === 1 ? 'postulado' : 'postulados'} · ${estado === 'abierta' ? `Cierra el ${fecha(c.cierre)}` : `Evento el ${fecha(c.fechaEvento)}`}</span>
          </span>
          <span class="flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold ${info.clase}">${icono(info.icono, 'size-4')} ${info.nombre}</span>
          ${icono('abajo', 'size-5 text-tenue transition group-open:rotate-180')}
        </summary>
        <div class="flex flex-col gap-4 border-t border-borde px-5 py-5 sm:px-6">
          <p class="text-[13px] text-texto">${disciplina(c.disciplina).nombre} · Presupuesto hasta <strong>${pesos(c.presupuesto)}</strong> · ${escapar(c.municipio)} · Evento el ${fecha(c.fechaEvento)}</p>
          ${c.adjudicada ? `
            <div class="flex flex-wrap items-center gap-3 rounded-xl bg-exito/10 p-4">
              <p class="min-w-0 flex-1 text-[15px]">Elegiste a <strong>${escapar(c.adjudicada.nombre)}</strong> por <strong>${pesos(c.adjudicada.precio)}</strong>. Los demás postulados ya recibieron el motivo.</p>
              ${enCotizacion
                ? `<a href="#empresa-cotizacion" class="flex min-h-11 items-center gap-2 rounded-lg bg-superficie px-4 text-sm font-semibold hover:text-marca">${icono('recibo', 'size-[18px]')} Ver cotización</a>`
                : `<button type="button" data-llevar="${c.id}" class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-4 text-sm font-semibold text-white hover:bg-marca-oscuro">${icono('recibo', 'size-[18px]')} Llevar a cotización</button>`}
            </div>` : ''}
          ${estado === 'abierta' && postulantes.length ? '<p class="text-[13px] text-tenue">Puedes elegir antes del cierre si ya encontraste lo que buscas.</p>' : ''}
          <ul class="flex flex-col gap-3">
            ${postulantes.length
              ? postulantes.map((p) => htmlPostulante(c, p, estado)).join('')
              : '<li class="rounded-xl bg-fondo p-4 text-[15px] text-texto">Aún no hay postulados. Aparecerán aquí apenas se postulen.</li>'}
          </ul>
        </div>
      </details>
    </li>`;
}

// ---- Comportamiento ----
function montarConvocatorias(raiz) {
  const $ = (selector) => raiz.querySelector(selector);
  const { usuario } = ROLES.empresa;
  const borrador = { ...BORRADOR_VACIO, ...leer('convocatoria.borrador', {}) };
  const form = $('#form-conv');
  const secciones = [...raiz.querySelectorAll('#form-conv [data-paso]')];
  const completos = new Set();
  let pasoActual = 0;
  let abiertaId = null;

  const irA = montarPestanas(raiz, 'cv', (id) => guardar('convocatorias.pestana', id));

  // Mis convocatorias
  const pintarMias = () => {
    const mias = convocatoriasDe(usuario.empresa);
    $('[data-lista-mias]').innerHTML = mias.length
      ? mias.map((c, i) => htmlMia(c, c.id === abiertaId || (!abiertaId && i === 0))).join('')
      : `<li class="flex flex-col items-start gap-3 rounded-2xl bg-superficie p-6 text-[15px] text-texto">
           Aún no publicas convocatorias.
           <button type="button" data-ir-publicar class="min-h-11 rounded-lg bg-marca px-4 text-sm font-semibold text-white hover:bg-marca-oscuro">Publicar la primera</button>
         </li>`;
    actualizarConteo(raiz, 'mias', mias.length);
    const abierta = raiz.querySelector('[data-conv-detalle][open]');
    if (abierta) marcarVista({ id: abierta.dataset.convDetalle });
  };

  const lista = $('[data-lista-mias]');
  lista.addEventListener('toggle', (ev) => {
    if (ev.target.open) marcarVista({ id: ev.target.dataset.convDetalle });
  }, true);

  const buscar = (convId, artistaId) => {
    const c = convocatoriasDe(usuario.empresa).find((x) => x.id === convId);
    return { c, p: postulantesDe(c).find((x) => x.artistaId === artistaId) };
  };

  const llevarACotizacion = (c) => {
    const p = postulantesDe(c).find((x) => x.artistaId === c.adjudicada.artistaId);
    const yaEsta = cargarCotizacion().some((i) => i.clave === claveItem(p.artistaId, `conv-${c.id}`));
    if (!yaEsta) {
      const { total } = alternarEnCotizacion({ ...p.artista, conPoliza: p.conPoliza }, ofertaDesdeConvocatoria(c, p));
      actualizarContadorMenu(raiz, 'empresa-cotizacion', total);
    }
    location.hash = 'empresa-cotizacion';
  };

  lista.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-ir-publicar]')) return irA('publicar');
    const perfil = ev.target.closest('[data-ver-perfil]');
    if (perfil) {
      const detalle = perfil.closest('[data-conv-detalle]');
      const { p } = buscar(detalle.dataset.convDetalle, perfil.dataset.verPerfil);
      $('[data-perfil-contenido]').innerHTML = detalleArtista(p.artista);
      return $('#dialogo-perfil').showModal();
    }
    const llevar = ev.target.closest('[data-llevar]');
    if (llevar) return llevarACotizacion(convocatoriasDe(usuario.empresa).find((x) => x.id === llevar.dataset.llevar));
    const elegir = ev.target.closest('[data-elegir]');
    if (elegir) abrirEleccion(elegir.dataset.conv, elegir.dataset.elegir);
  });

  const dialogoElegir = $('#dialogo-elegir');
  const abrirEleccion = (convId, artistaId) => {
    const { c, p } = buscar(convId, artistaId);
    const otros = postulantesDe(c).length - 1;
    $('[data-elegir-contenido]').innerHTML = `
      <div class="flex flex-col gap-5">
        <p class="text-[15px] text-texto">Vas a elegir a <strong>${escapar(p.artista.nombre)}</strong> por <strong>${pesos(p.precio)}</strong> para «${escapar(c.titulo)}».</p>
        ${otros > 0 ? `
          <fieldset class="flex flex-col gap-2">
            <legend class="mb-2 text-[15px] font-medium">¿Qué les decimos a los otros ${otros === 1 ? 'postulado' : `${otros} postulados`}?</legend>
            ${MOTIVOS_DESCARTE.map((m, i) => `
              <label class="flex cursor-pointer items-start gap-3 rounded-xl border border-borde p-3 has-checked:border-marca has-checked:bg-marca-suave/40">
                <input type="radio" name="motivo" value="${m.id}" ${i === 0 ? 'checked' : ''} class="mt-1 size-4 accent-marca" />
                <span class="text-[15px]">${m.motivo}</span>
              </label>`).join('')}
            <p class="text-[13px] text-tenue">Verán este motivo y un consejo para su próxima postulación.</p>
          </fieldset>` : ''}
        <div class="flex flex-wrap justify-end gap-2">
          <button type="button" data-cerrar-dialogo class="min-h-11 rounded-lg px-4 font-medium text-texto hover:bg-fondo">Volver</button>
          <button type="button" data-confirmar-eleccion class="min-h-11 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">Sí, elegir</button>
        </div>
      </div>`;
    dialogoElegir.querySelector('[data-confirmar-eleccion]').addEventListener('click', () => {
      const motivo = dialogoElegir.querySelector('input[name="motivo"]:checked')?.value;
      const adjudicada = adjudicar(c, p, motivo);
      dialogoElegir.close();
      abiertaId = c.id;
      pintarMias();
      mostrarAviso({ mensaje: `Elegiste a ${p.artista.nombre}`, accion: { texto: 'Llevar a cotización', alHacer: () => llevarACotizacion(adjudicada) } });
    });
    dialogoElegir.showModal();
  };

  // Publicar: pasos, borrador y validación
  const controles = {
    titulo: $('#cv-titulo'), fechaEvento: $('#cv-fecha'), cierre: $('#cv-cierre'),
    municipio: $('#cv-municipio'), descripcion: $('#cv-descripcion'), presupuesto: $('#cv-presupuesto'),
  };
  const leerFormulario = () => ({
    disciplina: form.querySelector('input[name="cv-disciplina"]:checked')?.value ?? '',
    modalidad: $('#cv-modalidad').value,
    tipoEvento: $('#cv-evento').value,
    ...Object.fromEntries(Object.entries(controles).map(([k, input]) => [k, valorCampo(input)])),
  });
  const guardarBorrador = () => {
    Object.assign(borrador, leerFormulario());
    const ok = guardar('convocatoria.borrador', borrador);
    $('[data-estado-borrador]').innerHTML = ok
      ? `${icono('check', 'size-4 text-exito')} Borrador guardado`
      : `${icono('alerta', 'size-4 text-error')} No se pudo guardar el borrador`;
  };

  const errorDe = (id, mensaje) => {
    const el = $(`#${id}-error`);
    el.classList.toggle('hidden', !mensaje);
    el.classList.toggle('flex', Boolean(mensaje));
    el.innerHTML = mensaje ? `${icono('alerta', 'size-4')} ${mensaje}` : '';
    return !mensaje;
  };

  const validarPaso = (n) => {
    if (n === 0) {
      const d = leerFormulario();
      const okDisc = errorDe('cv-disciplina', d.disciplina ? '' : 'Elige una disciplina.');
      const okMod = errorDe('cv-modalidad', d.modalidad ? '' : 'Elige una modalidad.');
      const okEv = errorDe('cv-evento', d.tipoEvento ? '' : 'Elige un tipo de evento.');
      const okTxt = validarCampos(secciones[0]);
      if (!okDisc) form.querySelector('input[name="cv-disciplina"]').focus();
      else if (!okMod) $('#cv-modalidad').focus();
      else if (!okEv) $('#cv-evento').focus();
      return okDisc && okMod && okEv && okTxt;
    }
    if (!validarCampos(secciones[n])) return false;
    if (n === 1 && valorCampo(controles.cierre) >= valorCampo(controles.fechaEvento)) {
      mostrarErrorCampo(controles.cierre, 'El cierre debe ser antes de la fecha del evento.');
      controles.cierre.focus();
      return false;
    }
    return true;
  };

  const pintarReferencia = () => {
    const d = leerFormulario();
    const rango = rangoReferencia(d.disciplina);
    $('[data-referencia]').innerHTML = rango ? `
      <p class="flex items-start gap-2 rounded-xl bg-fondo p-4 text-[15px] text-texto">
        ${icono('info', 'size-[18px] mt-0.5 shrink-0 text-marca')}
        <span>En el catálogo, los artistas de ${disciplina(d.disciplina).nombre.toLowerCase()} cobran desde <strong>${pesos(rango.minimo)}</strong> hasta <strong>${pesos(rango.maximo)}</strong> por sus servicios más sencillos.</span>
      </p>` : '';
    const avisos = [];
    const presupuesto = valorCampo(controles.presupuesto);
    if (rango && presupuesto && presupuesto < rango.minimo) {
      avisos.push(`Tu presupuesto está por debajo de lo que cobra cualquier artista de esta disciplina. Puede que recibas pocas o ninguna postulación.`);
    }
    $('[data-avisos-presupuesto]').innerHTML = avisos.map((a) => `
      <li class="flex items-start gap-2 rounded-xl bg-alerta/10 px-3 py-2 text-[13px] text-alerta">${icono('alerta', 'size-4 mt-px')} <span>${a}</span></li>`).join('');
  };

  const pintarVistaPrevia = () => {
    const d = leerFormulario();
    $('[data-vista-previa]').innerHTML = tarjetaConvocatoria({ ...d, id: 'vista-previa', empresa: usuario.empresa }, { vistaPrevia: true });
    $('[data-alcance]').textContent = `Se publicará para los artistas verificados de ${disciplina(d.disciplina).nombre.toLowerCase()}. Podrás elegir a quien quieras antes o después del cierre.`;
  };

  const irAPaso = (destino) => {
    if (destino > pasoActual) {
      for (let n = pasoActual; n < destino; n++) {
        if (!validarPaso(n)) { destino = n; break; }
        completos.add(n);
      }
    }
    pasoActual = destino;
    secciones.forEach((s, i) => (s.hidden = i !== pasoActual));
    actualizarIndicador(raiz.querySelector('#cv-panel-publicar'), pasoActual, completos);
    $('#cv-atras').classList.toggle('invisible', pasoActual === 0);
    $('[data-texto-siguiente]').textContent = pasoActual === PASOS.length - 1 ? 'Publicar convocatoria' : 'Siguiente';
    if (pasoActual === 2) pintarReferencia();
    if (pasoActual === 3) pintarVistaPrevia();
    $(`#cv-titulo-paso-${pasoActual}`).focus({ preventScroll: true });
  };

  montarCampos(form, () => { guardarBorrador(); if (pasoActual === 2) pintarReferencia(); });
  form.addEventListener('change', guardarBorrador);
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (pasoActual < PASOS.length - 1) return irAPaso(pasoActual + 1);
    const d = leerFormulario();
    const nueva = publicarConvocatoria({ ...d, empresa: usuario.empresa });
    borrar('convocatoria.borrador');
    guardar('convocatorias.pestana', 'mias');
    raiz.innerHTML = vistaConvocatoriasEmpresa.render();
    vistaConvocatoriasEmpresa.montar(raiz);
    mostrarAviso({ mensaje: `Convocatoria publicada. Ya la ven los artistas de ${disciplina(d.disciplina).nombre.toLowerCase()}.` });
  });
  $('#cv-atras').addEventListener('click', () => irAPaso(pasoActual - 1));
  raiz.querySelectorAll('#cv-panel-publicar [data-ir-paso]').forEach((boton) =>
    boton.addEventListener('click', () => irAPaso(Number(boton.dataset.irPaso))),
  );
  $('#cv-descartar').addEventListener('click', () => {
    const anterior = { ...borrador };
    borrar('convocatoria.borrador');
    raiz.innerHTML = vistaConvocatoriasEmpresa.render();
    vistaConvocatoriasEmpresa.montar(raiz);
    mostrarAviso({
      mensaje: 'Borrador descartado',
      accion: { texto: 'Deshacer', alHacer: () => { guardar('convocatoria.borrador', anterior); raiz.innerHTML = vistaConvocatoriasEmpresa.render(); vistaConvocatoriasEmpresa.montar(raiz); } },
    });
  });

  if (borrador.presupuesto) controles.presupuesto.value = miles(Number(borrador.presupuesto));
  actualizarIndicador(raiz.querySelector('#cv-panel-publicar'), pasoActual, completos);
  pintarMias();
}
// ==== Fin V2.2 ====
