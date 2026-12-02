// ==== V4.2: Propuesta con IA (HU-04) ====
// A la izquierda, un formulario corto precargado con el perfil, los servicios de la
// vitrina y la tarifa calculada. A la derecha, el borrador editable con regenerar,
// volver a la versión anterior, copiar y descargar en PDF. Se recuerda el último borrador.

import { layoutApp, montarLayoutApp } from '../layout/app-layout.js';
import { icono } from '../ui/icons.js';
import { subnavHerramientas } from '../ui/subnav.js';
import { campoTexto, campoPesos, montarCampos, validarCampos, valorCampo, validarCampo, escapar } from '../ui/campos.js';
import { mostrarAviso } from '../ui/aviso.js';
import { crearPdf, descargarArchivo } from '../ui/pdf.js';
import { TIPOS_EVENTO } from '../data/catalogos.js';
import { cargarPerfil } from '../logic/vitrina.js';
import {
  TONOS, iaConectada, generarPropuesta, generarPorPlantilla, serviciosDisponibles, bloquesPdfPropuesta, cargarPropuesta, guardarPropuesta,
} from '../logic/propuesta.js';
import { leer } from '../logic/almacen.js';
import { miles } from '../logic/formato.js';

const MAX_VERSIONES = 5;

export const vistaPropuesta = {
  titulo: 'Propuesta con IA',
  render: () => layoutApp('artista', 'artista-herramientas', contenido()),
  montar: (raiz) => {
    montarLayoutApp(raiz);
    montarPropuesta(raiz);
  },
};

// ---- Estructura de la ventana ----
function contenido() {
  const perfil = cargarPerfil();
  const tarifa = leer('tarifa', null);
  const servicios = serviciosDisponibles(perfil, tarifa);
  const previo = cargarPropuesta()?.datos ?? {};
  const servicioInicial = servicios.find((s) => s.id === previo.servicioId) ?? servicios[0];

  return `
    <div class="mx-auto flex max-w-6xl flex-col gap-6 px-5 pt-6 sm:px-8 lg:pt-8">
      ${subnavHerramientas('artista-propuesta')}
      <header class="flex flex-col gap-2">
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Propuesta con IA</h1>
        <p class="text-texto">Arma una propuesta comercial en segundos y ajústala a tu gusto antes de enviarla.</p>
      </header>

      <div class="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-8">
        <form id="form-propuesta" novalidate class="flex min-w-0 flex-col gap-5 rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
          ${campoTexto({ id: 'pr-cliente', etiqueta: 'Empresa o cliente', valor: previo.cliente ?? '', min: 1, max: 60, placeholder: 'Ej. Textiles La Montaña S.A.S.' })}
          <div class="flex flex-col gap-2">
            <label for="pr-evento" class="text-[15px] font-medium">Tipo de evento</label>
            <select id="pr-evento" class="h-11 w-full min-w-0 rounded-lg border border-borde bg-superficie px-3 text-base outline-none focus:border-marca">
              ${TIPOS_EVENTO.map((t) => `<option value="${t.id}" ${t.id === previo.tipoEvento ? 'selected' : ''}>${t.nombre}</option>`).join('')}
            </select>
          </div>
          <div class="flex flex-col gap-2">
            <label for="pr-servicio" class="text-[15px] font-medium">Qué vas a ofrecer</label>
            ${servicios.length ? `
              <select id="pr-servicio" class="h-11 w-full min-w-0 truncate rounded-lg border border-borde bg-superficie px-3 text-base outline-none focus:border-marca">
                ${servicios.map((s) => `<option value="${escapar(s.id)}" ${s.id === servicioInicial.id ? 'selected' : ''}>${escapar(s.nombre)}</option>`).join('')}
              </select>` : `
              <p class="rounded-lg bg-fondo p-3 text-[13px] text-texto">Aún no tienes servicios. <a href="#artista-vitrina" class="font-semibold text-marca">Agrégalos en tu vitrina</a> o <a href="#artista-herramientas" class="font-semibold text-marca">calcula tu tarifa</a>.</p>`}
          </div>
          ${campoPesos({ id: 'pr-precio', etiqueta: 'Precio', valor: previo.precio ?? servicioInicial?.precio ?? '', min: 1, max: 500_000_000 })}
          <fieldset class="flex flex-col gap-2">
            <legend class="mb-2 text-[15px] font-medium">Tono</legend>
            <div class="flex flex-wrap gap-2">
              ${TONOS.map((t) => `
                <label class="cursor-pointer">
                  <input type="radio" name="pr-tono" value="${t.id}" class="peer sr-only" ${t.id === (previo.tono ?? 'cercano') ? 'checked' : ''} />
                  <span class="flex min-h-11 items-center rounded-full border border-borde px-4 text-sm text-texto peer-checked:border-marca peer-checked:bg-marca-suave peer-checked:font-semibold peer-checked:text-marca peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-marca">${t.nombre}</span>
                </label>`).join('')}
            </div>
          </fieldset>
          <button type="submit" ${servicios.length ? '' : 'disabled'} class="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro disabled:opacity-50">
            ${icono('chispas', 'size-[18px]')} Generar propuesta
          </button>
          <p class="flex items-start gap-2 text-[13px] text-tenue">
            ${icono('info', 'size-4 mt-px shrink-0')}
            ${iaConectada()
              ? 'La redacta un modelo de lenguaje con tus datos. Revísala antes de enviarla.'
              : 'Modo demostración: el borrador se arma con una plantilla y tus datos. Con la IA conectada lo redacta un modelo de lenguaje.'}
          </p>
        </form>

        <section aria-labelledby="titulo-borrador" class="flex min-h-96 min-w-0 flex-col gap-4 rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 id="titulo-borrador" class="text-lg font-semibold">Borrador</h2>
            <span class="text-[13px] text-tenue" data-estado-borrador aria-live="polite"></span>
          </div>
          <div data-zona-borrador class="flex flex-1 flex-col"></div>
        </section>
      </div>
    </div>`;
}

const estadoVacio = () => `
  <div class="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl bg-fondo p-8 text-center">
    <span class="flex size-12 items-center justify-center rounded-xl bg-marca-suave text-marca">${icono('chispas', 'size-6')}</span>
    <p class="max-w-sm text-[15px] text-texto">Completa los datos y toca <strong>Generar propuesta</strong>. Tu borrador aparecerá aquí para que lo edites.</p>
  </div>`;

const estadoCargando = () => `
  <div class="flex flex-1 flex-col gap-3" aria-hidden="true">
    ${['w-2/3', 'w-full', 'w-11/12', 'w-full', 'w-4/5', 'w-1/2', 'w-full', 'w-3/4'].map((w) => `<span class="h-4 ${w} animate-pulse rounded bg-fondo"></span>`).join('')}
  </div>`;

const estadoError = () => `
  <div class="flex flex-1 flex-col items-start gap-3 rounded-xl bg-error/10 p-5" role="alert">
    <p class="flex items-center gap-2 font-semibold text-error">${icono('alerta', 'size-5')} No pudimos generar la propuesta</p>
    <p class="text-[15px] text-texto">Puede ser un problema de conexión. Tus datos siguen aquí.</p>
    <div class="flex flex-wrap gap-2">
      <button type="button" data-reintentar class="min-h-11 rounded-lg bg-marca px-4 text-sm font-semibold text-white hover:bg-marca-oscuro">Reintentar</button>
      <button type="button" data-usar-plantilla class="min-h-11 rounded-lg border border-borde px-4 text-sm font-semibold hover:border-marca hover:text-marca">Usar la plantilla</button>
    </div>
  </div>`;

const estadoBorrador = (texto, hayAnterior) => `
  <div class="flex flex-1 flex-col gap-4">
    <label for="pr-texto" class="sr-only">Texto de la propuesta (editable)</label>
    <textarea id="pr-texto" rows="20" class="min-h-96 w-full flex-1 resize-y rounded-xl border border-borde p-4 text-[15px] leading-relaxed outline-none focus:border-marca">${escapar(texto)}</textarea>
    <div class="flex flex-wrap gap-2">
      <button type="button" data-copiar class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-4 text-sm font-semibold text-white hover:bg-marca-oscuro">${icono('check', 'size-[18px]')} Copiar</button>
      <button type="button" data-pdf class="flex min-h-11 items-center gap-2 rounded-lg border border-borde px-4 text-sm font-semibold hover:border-marca hover:text-marca">${icono('recibo', 'size-[18px]')} Descargar PDF</button>
      <button type="button" data-regenerar class="flex min-h-11 items-center gap-2 rounded-lg border border-borde px-4 text-sm font-semibold hover:border-marca hover:text-marca">${icono('reiniciar', 'size-[18px]')} Regenerar</button>
      <button type="button" data-anterior ${hayAnterior ? '' : 'disabled'} class="flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-texto hover:bg-fondo disabled:opacity-40">${icono('flechaIzquierda', 'size-[18px]')} Versión anterior</button>
    </div>
  </div>`;

// ---- Comportamiento ----
function montarPropuesta(raiz) {
  const $ = (selector) => raiz.querySelector(selector);
  const perfil = cargarPerfil();
  const tarifa = leer('tarifa', null);
  const servicios = serviciosDisponibles(perfil, tarifa);
  const form = $('#form-propuesta');
  const zona = $('[data-zona-borrador]');
  const estadoTexto = $('[data-estado-borrador]');
  const guardado = cargarPropuesta();
  let versiones = guardado?.versiones ?? [];
  let variante = guardado?.variante ?? 0;
  let generando = false;

  const leerDatos = () => {
    const servicio = servicios.find((s) => s.id === $('#pr-servicio')?.value) ?? servicios[0];
    return {
      perfil, tarifa, servicio,
      cliente: valorCampo($('#pr-cliente')),
      tipoEvento: $('#pr-evento').value,
      precio: valorCampo($('#pr-precio')),
      tono: form.querySelector('input[name="pr-tono"]:checked').value,
    };
  };
  const persistir = () => {
    const d = leerDatos();
    guardarPropuesta({
      datos: { cliente: d.cliente, tipoEvento: d.tipoEvento, servicioId: d.servicio?.id, precio: d.precio, tono: d.tono },
      versiones, variante,
    });
  };

  const pintar = () => {
    if (!versiones.length) { zona.innerHTML = estadoVacio(); estadoTexto.textContent = ''; return; }
    zona.innerHTML = estadoBorrador(versiones.at(-1), versiones.length > 1);
    estadoTexto.textContent = `Versión ${versiones.length} · puedes editar el texto`;
  };

  const generar = async ({ forzarPlantilla = false } = {}) => {
    if (generando) return;
    if (!validarCampos(form)) return;
    generando = true;
    zona.innerHTML = estadoCargando();
    estadoTexto.textContent = 'Generando…';
    form.querySelector('button[type="submit"]').disabled = true;
    try {
      const datos = leerDatos();
      const { texto } = forzarPlantilla
        ? { texto: generarPorPlantilla(datos, variante) }
        : await generarPropuesta(datos, variante);
      variante += 1;
      versiones = [...versiones, texto].slice(-MAX_VERSIONES);
      persistir();
      pintar();
      $('#pr-texto').focus();
    } catch {
      zona.innerHTML = estadoError();
      estadoTexto.textContent = '';
    } finally {
      generando = false;
      form.querySelector('button[type="submit"]').disabled = false;
    }
  };

  $('#pr-servicio')?.addEventListener('change', () => {
    const s = servicios.find((x) => x.id === $('#pr-servicio').value);
    $('#pr-precio').value = miles(s.precio);
    validarCampo($('#pr-precio'));
    persistir();
  });
  montarCampos(form, persistir);
  form.addEventListener('change', persistir);
  form.addEventListener('submit', (ev) => { ev.preventDefault(); generar(); });

  zona.addEventListener('input', (ev) => {
    if (ev.target.id !== 'pr-texto') return;
    versiones[versiones.length - 1] = ev.target.value;
    persistir();
    estadoTexto.textContent = `Versión ${versiones.length} · cambios guardados`;
  });
  zona.addEventListener('click', async (ev) => {
    if (ev.target.closest('[data-reintentar]')) return generar();
    if (ev.target.closest('[data-usar-plantilla]')) return generar({ forzarPlantilla: true });
    if (ev.target.closest('[data-regenerar]')) return generar();
    if (ev.target.closest('[data-anterior]')) {
      const descartada = versiones.pop();
      persistir();
      pintar();
      return mostrarAviso({ mensaje: 'Volviste a la versión anterior', accion: { texto: 'Deshacer', alHacer: () => { versiones.push(descartada); persistir(); pintar(); } } });
    }
    if (ev.target.closest('[data-pdf]')) {
      const cliente = valorCampo($('#pr-cliente')).replace(/[^\w]+/g, '-').toLowerCase() || 'cliente';
      descargarArchivo(crearPdf(bloquesPdfPropuesta(versiones.at(-1))), `propuesta-${cliente}.pdf`);
      return mostrarAviso({ mensaje: 'Descargando la propuesta en PDF' });
    }
    if (ev.target.closest('[data-copiar]')) {
      try {
        await navigator.clipboard.writeText(versiones.at(-1));
        mostrarAviso({ mensaje: 'Propuesta copiada. Pégala en tu correo o WhatsApp.' });
      } catch {
        $('#pr-texto').select();
        mostrarAviso({ mensaje: 'Texto seleccionado: cópialo con Ctrl + C', tipo: 'error' });
      }
    }
  });

  pintar();
}
// ==== Fin V4.2 ====
