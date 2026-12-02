// ==== V3.1: Mi vitrina (HU-03) ====
// El artista arma lo que verán las empresas: datos básicos, portafolio (enlaces y fotos)
// y servicios u obras con precio. Una barra de progreso indica qué falta, las secciones
// se abren de a una, todo se guarda solo y "Ver como empresa" muestra el resultado final.

import { layoutApp, montarLayoutApp } from '../layout/app-layout.js';
import { dialogo } from '../layout/comun.js';
import { icono } from '../ui/icons.js';
import { campoTexto, campoPesos, montarCampos, validarCampos, validarCampo, limpiarError, escapar, valorCampo } from '../ui/campos.js';
import { mostrarAviso } from '../ui/aviso.js';
import { detalleArtista, textoPrecio, selloVerificado } from '../ui/perfil-artista.js';
import { DISCIPLINAS, TIPOS_OFERTA, tipoOferta } from '../data/catalogos.js';
import { progresoVitrina, seccionCompleta, tipoEnlace, nuevoId, cargarPerfil, MIN_DESCRIPCION, MAX_FOTOS } from '../logic/vitrina.js';
import { leer, guardar } from '../logic/almacen.js';
import { pesos, miles } from '../logic/formato.js';

const MAX_ENLACES = 5;
const PESO_MAXIMO_FOTO = 10 * 1024 * 1024;

const SECCIONES = [
  { id: 'sobre-mi', titulo: 'Sobre mí', icono: 'personas' },
  { id: 'portafolio', titulo: 'Portafolio', icono: 'imagen' },
  { id: 'ofertas', titulo: 'Servicios y obras', icono: 'tienda' },
];

export const vistaVitrina = {
  titulo: 'Mi vitrina',
  render: () => layoutApp('artista', 'artista-vitrina', contenido(cargarPerfil())),
  montar: (raiz) => {
    montarLayoutApp(raiz);
    montarVitrina(raiz);
  },
};

// ---- Estructura de la ventana ----
function contenido(perfil) {
  const abierta = progresoVitrina(perfil).pendientes[0]?.seccion ?? 'sobre-mi';
  return `
    <div class="mx-auto flex max-w-4xl flex-col gap-6 px-5 pt-6 sm:px-8 lg:pt-8">
      <header class="flex flex-wrap items-start justify-between gap-4">
        <div class="flex flex-col gap-2">
          <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Mi vitrina</h1>
          <p class="text-texto">Así te presentas ante las empresas afiliadas.</p>
          <p class="flex items-center gap-1.5 text-[13px] text-tenue" data-estado-guardado role="status">${icono('check', 'size-4 text-exito')} Los cambios se guardan solos</p>
        </div>
        <button type="button" id="ver-como-empresa" class="flex min-h-11 items-center gap-2 rounded-lg border border-borde bg-superficie px-4 font-semibold hover:border-marca hover:text-marca">
          ${icono('ojo', 'size-[18px]')} Ver como empresa
        </button>
      </header>

      ${tarjetaProgreso()}
      <div data-banner-tarifa class="empty:hidden"></div>

      <div class="flex flex-col gap-3">
        ${seccion(SECCIONES[0], abierta, seccionSobreMi(perfil))}
        ${seccion(SECCIONES[1], abierta, seccionPortafolio())}
        ${seccion(SECCIONES[2], abierta, seccionOfertas())}
      </div>
    </div>

    ${dialogo({
      id: 'dialogo-vista-previa',
      titulo: 'Así te ven las empresas',
      ancho: 'w-[min(760px,calc(100%-2rem))]',
      contenido: '<div data-vista-previa></div>',
    })}`;
}

function tarjetaProgreso() {
  return `
    <section aria-labelledby="titulo-progreso" class="flex flex-col gap-4 rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="titulo-progreso" class="text-lg font-semibold">Tu vitrina está al <span class="text-marca" data-porcentaje>0 %</span></h2>
        <span class="text-[13px] text-tenue" data-conteo-pendientes></span>
      </div>
      <div class="h-2.5 overflow-hidden rounded-full bg-fondo" role="progressbar" aria-labelledby="titulo-progreso" aria-valuemin="0" aria-valuemax="100" data-barra-progreso>
        <div class="h-full rounded-full bg-marca transition-all" data-relleno-progreso></div>
      </div>
      <div data-siguiente-paso></div>
    </section>`;
}

function seccion({ id, titulo, icono: iconoSeccion }, abierta, cuerpo) {
  return `
    <details name="vitrina" id="sec-${id}" class="group rounded-2xl border border-borde bg-superficie" ${id === abierta ? 'open' : ''}>
      <summary class="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-2xl px-5 py-3 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span class="flex size-10 items-center justify-center rounded-xl bg-marca-suave text-marca">${icono(iconoSeccion, 'size-5')}</span>
        <span class="flex-1 text-lg font-semibold">${titulo}</span>
        <span data-estado-seccion="${id}"></span>
        ${icono('abajo', 'size-5 text-tenue transition group-open:rotate-180')}
      </summary>
      <div class="flex flex-col gap-6 border-t border-borde px-5 py-6 sm:px-6">${cuerpo}</div>
    </details>`;
}

// ---- Sección 1: sobre mí ----
function seccionSobreMi(perfil) {
  return `
    <div class="grid gap-6 sm:grid-cols-2">
      ${campoTexto({ id: 'v-nombre', etiqueta: 'Nombre artístico', valor: perfil.nombre, min: 1, max: 60 })}
      ${campoTexto({ id: 'v-ciudad', etiqueta: 'Ciudad o municipio', valor: perfil.ciudad, max: 40, placeholder: 'Ej. Medellín' })}
    </div>
    <fieldset class="flex flex-col gap-3">
      <legend class="mb-3 text-[15px] font-medium">Disciplina principal</legend>
      <div class="flex flex-wrap gap-2">
        ${DISCIPLINAS.map((d) => `
          <label class="cursor-pointer">
            <input type="radio" name="v-disciplina" value="${d.id}" class="peer sr-only" ${d.id === perfil.disciplina ? 'checked' : ''} />
            <span class="flex min-h-11 items-center gap-2 rounded-full border border-borde px-4 text-sm text-texto peer-checked:border-marca peer-checked:bg-marca-suave peer-checked:font-semibold peer-checked:text-marca peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-marca">${icono(d.icono, 'size-[18px]')} ${d.nombre}</span>
          </label>`).join('')}
      </div>
    </fieldset>
    ${campoTexto({ id: 'v-descripcion', etiqueta: 'Cuéntale a las empresas quién eres', valor: perfil.descripcion, min: MIN_DESCRIPCION, max: 400, multilinea: true,
      descripcion: `Mínimo ${MIN_DESCRIPCION} caracteres. Di qué haces, con qué estilo y para qué tipo de eventos.` })}
    <div class="flex flex-col gap-2 rounded-xl bg-fondo p-4">
      <div>${selloVerificado(perfil.verificado)}</div>
      <p class="text-[13px] text-tenue">Este sello lo asigna Comfama a quienes pasaron por sus programas. No se puede editar.</p>
    </div>`;
}

// ---- Sección 2: portafolio ----
function seccionPortafolio() {
  return `
    <div class="flex flex-col gap-3">
      <h3 class="text-base font-semibold">Enlaces a tu trabajo</h3>
      <ul class="flex flex-col gap-2" data-lista-enlaces></ul>
      <form id="form-enlace" novalidate class="flex flex-col gap-2 sm:flex-row sm:items-start">
        <div class="flex-1">
          ${campoTexto({ id: 'v-enlace', etiqueta: 'Agregar enlace', tipo: 'url', max: 300, placeholder: 'https://', validarAlSalir: false,
            descripcion: 'Spotify, YouTube, Instagram, TikTok o tu página web.' })}
        </div>
        <button type="submit" class="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-borde px-4 font-semibold hover:border-marca hover:text-marca sm:mt-[30px]">
          ${icono('mas', 'size-[18px]')} Agregar
        </button>
      </form>
    </div>

    <div class="flex flex-col gap-3 border-t border-borde pt-6">
      <div class="flex items-baseline justify-between gap-3">
        <h3 class="text-base font-semibold">Fotos de tu trabajo</h3>
        <span class="text-[13px] tabular-nums text-tenue" data-conteo-fotos></span>
      </div>
      <p class="text-[13px] text-tenue">Obras, montajes o presentaciones. JPG, PNG o WEBP de hasta 10 MB; las reducimos para que carguen rápido.</p>
      <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3" data-lista-fotos></ul>
      <input type="file" id="v-archivo-foto" accept="image/jpeg,image/png,image/webp" multiple class="sr-only" tabindex="-1" aria-hidden="true" />
    </div>`;
}

// ---- Sección 3: servicios y obras ----
function seccionOfertas() {
  return `
    <ul class="flex flex-col gap-3" data-lista-ofertas></ul>

    <button type="button" id="v-nueva-oferta" class="flex min-h-11 items-center justify-center gap-2 self-start rounded-lg border border-dashed border-borde px-4 font-semibold text-texto hover:border-marca hover:text-marca">
      ${icono('mas', 'size-[18px]')} Agregar servicio u obra
    </button>

    <form id="form-oferta" novalidate hidden class="flex flex-col gap-5 rounded-xl border border-marca/40 bg-marca-suave/30 p-5">
      <h3 class="text-base font-semibold" data-titulo-form-oferta>Nuevo servicio u obra</h3>
      <div class="flex flex-col gap-2">
        <label for="o-tipo" class="text-[15px] font-medium">Tipo</label>
        <select id="o-tipo" class="h-11 max-w-xs rounded-lg border border-borde bg-superficie px-3 text-base outline-none focus:border-marca">
          ${TIPOS_OFERTA.map((t) => `<option value="${t.id}">${t.nombre}</option>`).join('')}
        </select>
      </div>
      ${campoTexto({ id: 'o-nombre', etiqueta: 'Nombre', min: 1, max: 80, placeholder: 'Ej. Show acústico de 45 minutos' })}
      <div class="flex flex-col gap-3">
        ${campoPesos({ id: 'o-precio', etiqueta: 'Precio', valor: '', min: 1, max: 500_000_000 })}
        <p class="text-[13px] text-tenue" data-unidad-precio></p>
        <div class="flex flex-wrap gap-2">
          <button type="button" data-usar-tarifa hidden class="min-h-10 rounded-full border border-marca/40 bg-superficie px-3 text-[13px] font-semibold text-marca hover:bg-marca-suave"></button>
          <a href="#artista-herramientas" class="flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[13px] text-texto hover:text-marca">${icono('calculadora', 'size-4')} Calcular en Herramientas</a>
        </div>
      </div>
      ${campoTexto({ id: 'o-descripcion', etiqueta: 'Detalles (opcional)', max: 200, multilinea: true, placeholder: 'Duración, medidas, qué incluye.' })}
      <div class="flex flex-wrap justify-end gap-2">
        <button type="button" data-cancelar-oferta class="min-h-11 rounded-lg px-4 font-medium text-texto hover:bg-superficie">Cancelar</button>
        <button type="submit" class="min-h-11 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">Guardar</button>
      </div>
    </form>`;
}

// ---- Listas que se repintan al cambiar ----
function htmlEnlaces(perfil) {
  if (!perfil.enlaces.length) return '<li class="rounded-xl bg-fondo px-4 py-3 text-[15px] text-tenue">Aún no tienes enlaces.</li>';
  return perfil.enlaces.map((e) => {
    const tipo = tipoEnlace(e.url);
    return `
      <li class="flex items-center gap-3 rounded-xl border border-borde px-3 py-2">
        <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-fondo text-texto">${icono(tipo.icono, 'size-[18px]')}</span>
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="text-[15px] font-medium">${escapar(tipo.nombre)}</span>
          <span class="truncate text-[13px] text-tenue">${escapar(e.url)}</span>
        </span>
        <button type="button" data-quitar-enlace="${e.id}" aria-label="Quitar enlace de ${escapar(tipo.nombre)}" class="flex size-11 shrink-0 items-center justify-center rounded-lg text-tenue hover:bg-fondo hover:text-error">${icono('papelera', 'size-[18px]')}</button>
      </li>`;
  }).join('');
}

function htmlFotos(perfil) {
  const fotos = perfil.fotos.map((f, i) => `
    <li class="flex flex-col gap-2">
      <div class="relative">
        <img src="${escapar(f.src)}" alt="${escapar(f.titulo || `Foto ${i + 1}`)}" class="aspect-[4/3] w-full rounded-xl object-cover" />
        <button type="button" data-quitar-foto="${f.id}" aria-label="Quitar foto ${i + 1}" class="absolute right-2 top-2 flex size-10 items-center justify-center rounded-full bg-tinta/80 text-white hover:bg-error">${icono('papelera', 'size-4')}</button>
      </div>
      <input type="text" data-titulo-foto="${f.id}" value="${escapar(f.titulo)}" maxlength="60" placeholder="Nombre de la obra" aria-label="Nombre de la foto ${i + 1}"
        class="h-10 rounded-lg border border-borde bg-superficie px-3 text-sm outline-none focus:border-marca" />
    </li>`).join('');

  const agregar = perfil.fotos.length < MAX_FOTOS ? `
    <li>
      <button type="button" id="v-foto" class="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-borde text-texto hover:border-marca hover:text-marca">
        ${icono('imagenMas', 'size-7')}
        <span class="text-sm font-semibold">Agregar foto</span>
      </button>
    </li>` : '';
  return fotos + agregar;
}

function htmlOfertas(perfil) {
  if (!perfil.ofertas.length) return '<li class="rounded-xl bg-fondo px-4 py-3 text-[15px] text-tenue">Aún no publicas servicios ni obras.</li>';
  return perfil.ofertas.map((o) => `
    <li class="flex flex-col gap-3 rounded-xl border border-borde p-4 sm:flex-row sm:items-start">
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="text-[13px] font-medium text-marca">${tipoOferta(o.tipo).nombre}</span>
        <span class="text-[15px] font-semibold">${escapar(o.nombre)}</span>
        ${o.descripcion ? `<span class="text-[13px] text-tenue">${escapar(o.descripcion)}</span>` : ''}
      </div>
      <div class="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
        <span class="whitespace-nowrap font-semibold tabular-nums">${textoPrecio(o)}</span>
        <span class="flex gap-1">
          <button type="button" data-editar-oferta="${o.id}" aria-label="Editar ${escapar(o.nombre)}" class="flex size-10 items-center justify-center rounded-lg text-tenue hover:bg-fondo hover:text-marca">${icono('lapiz', 'size-[18px]')}</button>
          <button type="button" data-quitar-oferta="${o.id}" aria-label="Eliminar ${escapar(o.nombre)}" class="flex size-10 items-center justify-center rounded-lg text-tenue hover:bg-fondo hover:text-error">${icono('papelera', 'size-[18px]')}</button>
        </span>
      </div>
    </li>`).join('');
}

// ---- Comportamiento ----
function montarVitrina(raiz) {
  const perfil = cargarPerfil();
  let ofertaEditando = null;

  const $ = (selector) => raiz.querySelector(selector);
  const formOferta = $('#form-oferta');
  const botonNuevaOferta = $('#v-nueva-oferta');

  const guardarPerfil = () => {
    const ok = guardar('vitrina', perfil);
    $('[data-estado-guardado]').innerHTML = ok
      ? `${icono('check', 'size-4 text-exito')} Cambios guardados`
      : `${icono('alerta', 'size-4 text-error')} No se pudo guardar en este navegador`;
    actualizarProgreso();
    return ok;
  };

  const actualizarProgreso = () => {
    const { porcentaje, pendientes } = progresoVitrina(perfil);
    $('[data-porcentaje]').textContent = `${porcentaje} %`;
    $('[data-relleno-progreso]').style.width = `${porcentaje}%`;
    $('[data-barra-progreso]').setAttribute('aria-valuenow', porcentaje);
    $('[data-conteo-pendientes]').textContent = pendientes.length ? `${pendientes.length} ${pendientes.length === 1 ? 'paso' : 'pasos'} por completar` : '';
    $('[data-siguiente-paso]').innerHTML = pendientes.length
      ? `<button type="button" data-ir-pendiente="${pendientes[0].id}" class="group flex min-h-11 w-full items-center gap-3 rounded-xl bg-fondo px-4 text-left text-[15px] hover:bg-marca-suave">
           <span class="text-tenue">Siguiente:</span>
           <span class="flex-1 font-semibold">${pendientes[0].texto}</span>
           ${icono('flechaDerecha', 'size-[18px] text-marca transition group-hover:translate-x-1')}
         </button>`
      : `<p class="flex items-center gap-2 rounded-xl bg-exito/10 px-4 py-3 text-[15px] font-medium text-exito">${icono('verificado', 'size-5')} Tu vitrina está completa. Las empresas ya pueden encontrarte.</p>`;

    SECCIONES.forEach(({ id }) => {
      const completa = seccionCompleta(perfil, id);
      $(`[data-estado-seccion="${id}"]`).innerHTML = completa
        ? `<span class="flex items-center gap-1 rounded-full bg-exito/10 px-2.5 py-1 text-[13px] font-semibold text-exito">${icono('check', 'size-4')} Completa</span>`
        : `<span class="flex items-center gap-1 rounded-full bg-alerta/10 px-2.5 py-1 text-[13px] font-semibold text-alerta">${icono('alerta', 'size-4')} Pendiente</span>`;
    });
  };

  const pintarEnlaces = () => { $('[data-lista-enlaces]').innerHTML = htmlEnlaces(perfil); };
  const pintarFotos = () => {
    $('[data-lista-fotos]').innerHTML = htmlFotos(perfil);
    $('[data-conteo-fotos]').textContent = `${perfil.fotos.length} de ${MAX_FOTOS}`;
  };
  const pintarOfertas = () => { $('[data-lista-ofertas]').innerHTML = htmlOfertas(perfil); };

  const deshacerEliminacion = (lista, item, posicion, pintar, mensaje) => {
    mostrarAviso({
      mensaje,
      accion: { texto: 'Deshacer', alHacer: () => { lista.splice(posicion, 0, item); pintar(); guardarPerfil(); } },
    });
  };

  // Ir al primer pendiente: abre su sección y pone el foco en el campo
  $('[data-siguiente-paso]').addEventListener('click', (ev) => {
    const boton = ev.target.closest('[data-ir-pendiente]');
    if (!boton) return;
    const pendiente = progresoVitrina(perfil).pendientes.find((p) => p.id === boton.dataset.irPendiente);
    $(`#sec-${pendiente.seccion}`).open = true;
    const campo = $(`#${pendiente.campo}`);
    campo?.scrollIntoView({ block: 'center' });
    campo?.focus({ preventScroll: true });
  });

  // Sobre mí
  montarCampos($('#sec-sobre-mi'), (id, valor) => {
    const clave = { 'v-nombre': 'nombre', 'v-ciudad': 'ciudad', 'v-descripcion': 'descripcion' }[id];
    perfil[clave] = valor;
    guardarPerfil();
  });
  raiz.querySelectorAll('input[name="v-disciplina"]').forEach((radio) =>
    radio.addEventListener('change', () => { perfil.disciplina = radio.value; guardarPerfil(); }),
  );

  // Enlaces
  montarCampos($('#form-enlace'), () => {});
  $('#form-enlace').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = $('#v-enlace');
    if (!validarCampo(input)) return input.focus();
    if (perfil.enlaces.length >= MAX_ENLACES) return mostrarAviso({ mensaje: `Puedes tener hasta ${MAX_ENLACES} enlaces.`, tipo: 'error' });
    perfil.enlaces.push({ id: nuevoId(), url: valorCampo(input) });
    input.value = '';
    pintarEnlaces();
    guardarPerfil();
  });
  $('[data-lista-enlaces]').addEventListener('click', (ev) => {
    const boton = ev.target.closest('[data-quitar-enlace]');
    if (!boton) return;
    const posicion = perfil.enlaces.findIndex((e) => e.id === boton.dataset.quitarEnlace);
    const [quitado] = perfil.enlaces.splice(posicion, 1);
    pintarEnlaces();
    guardarPerfil();
    deshacerEliminacion(perfil.enlaces, quitado, posicion, pintarEnlaces, 'Enlace quitado');
  });

  // Fotos
  const archivo = $('#v-archivo-foto');
  $('[data-lista-fotos]').addEventListener('click', (ev) => {
    if (ev.target.closest('#v-foto')) return archivo.click();
    const boton = ev.target.closest('[data-quitar-foto]');
    if (!boton) return;
    const posicion = perfil.fotos.findIndex((f) => f.id === boton.dataset.quitarFoto);
    const [quitada] = perfil.fotos.splice(posicion, 1);
    pintarFotos();
    guardarPerfil();
    deshacerEliminacion(perfil.fotos, quitada, posicion, pintarFotos, 'Foto quitada');
  });
  $('[data-lista-fotos]').addEventListener('input', (ev) => {
    const foto = perfil.fotos.find((f) => f.id === ev.target.dataset.tituloFoto);
    if (!foto) return;
    foto.titulo = ev.target.value.trim();
    guardarPerfil();
  });
  archivo.addEventListener('change', async () => {
    const archivos = [...archivo.files];
    archivo.value = '';
    for (const f of archivos) {
      if (perfil.fotos.length >= MAX_FOTOS) { mostrarAviso({ mensaje: `Puedes subir hasta ${MAX_FOTOS} fotos.`, tipo: 'error' }); break; }
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { mostrarAviso({ mensaje: `"${f.name}" no es JPG, PNG o WEBP.`, tipo: 'error' }); continue; }
      if (f.size > PESO_MAXIMO_FOTO) { mostrarAviso({ mensaje: `"${f.name}" pesa más de 10 MB.`, tipo: 'error' }); continue; }
      try {
        perfil.fotos.push({ id: nuevoId(), src: await reducirImagen(f), titulo: '' });
      } catch {
        mostrarAviso({ mensaje: `No pudimos leer "${f.name}".`, tipo: 'error' });
        continue;
      }
      if (!guardarPerfil()) {
        perfil.fotos.pop();
        guardarPerfil();
        mostrarAviso({ mensaje: 'No hay espacio para más fotos en este navegador.', tipo: 'error' });
        break;
      }
    }
    pintarFotos();
    $('#v-foto')?.focus();
  });

  // Servicios y obras
  const tarifa = leer('tarifa', null);
  const botonTarifa = $('[data-usar-tarifa]');
  if (tarifa) {
    botonTarifa.hidden = false;
    botonTarifa.textContent = `Usar mi tarifa calculada (${pesos(tarifa.total)})`;
    botonTarifa.addEventListener('click', () => {
      const input = $('#o-precio');
      input.value = miles(tarifa.total);
      validarCampo(input);
    });
  }

  const actualizarUnidad = () => {
    const { unidad } = tipoOferta($('#o-tipo').value);
    $('[data-unidad-precio]').textContent = unidad === 'desde'
      ? 'Precio mínimo; se mostrará como "Desde".'
      : unidad === 'precio de venta' ? 'Precio de venta de la obra.' : `Se mostrará ${unidad}.`;
  };
  $('#o-tipo').addEventListener('change', actualizarUnidad);

  const abrirFormOferta = (oferta = null, precioInicial = '') => {
    ofertaEditando = oferta;
    $('[data-titulo-form-oferta]').textContent = oferta ? 'Editar servicio u obra' : 'Nuevo servicio u obra';
    $('#o-tipo').value = oferta?.tipo ?? (perfil.disciplina === 'plasticas' ? 'venta' : 'show');
    $('#o-nombre').value = oferta?.nombre ?? '';
    $('#o-precio').value = oferta ? miles(oferta.precio) : precioInicial;
    $('#o-descripcion').value = oferta?.descripcion ?? '';
    formOferta.querySelectorAll('[data-tipo]').forEach(limpiarError);
    formOferta.querySelector('[data-contador="o-descripcion"]').textContent = `${$('#o-descripcion').value.length}/200`;
    actualizarUnidad();
    formOferta.hidden = false;
    botonNuevaOferta.hidden = true;
    $('#sec-ofertas').open = true;
    formOferta.scrollIntoView({ block: 'nearest' });
    $('#o-nombre').focus({ preventScroll: true });
  };
  const cerrarFormOferta = () => {
    formOferta.hidden = true;
    botonNuevaOferta.hidden = false;
    ofertaEditando = null;
    botonNuevaOferta.focus();
  };

  montarCampos(formOferta, () => {});
  botonNuevaOferta.addEventListener('click', () => abrirFormOferta());
  formOferta.querySelector('[data-cancelar-oferta]').addEventListener('click', cerrarFormOferta);
  formOferta.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!validarCampos(formOferta)) return;
    const datos = {
      tipo: $('#o-tipo').value,
      nombre: valorCampo($('#o-nombre')),
      precio: valorCampo($('#o-precio')),
      descripcion: valorCampo($('#o-descripcion')),
    };
    if (ofertaEditando) Object.assign(ofertaEditando, datos);
    else perfil.ofertas.push({ id: nuevoId(), ...datos });
    if (tarifa && datos.precio === tarifa.total) guardar('tarifa', { ...tarifa, usada: true });
    const editada = Boolean(ofertaEditando);
    pintarOfertas();
    guardarPerfil();
    cerrarFormOferta();
    mostrarAviso({ mensaje: editada ? 'Cambios guardados' : 'Publicado en tu vitrina' });
    pintarBannerTarifa();
  });
  $('[data-lista-ofertas]').addEventListener('click', (ev) => {
    const editar = ev.target.closest('[data-editar-oferta]');
    if (editar) return abrirFormOferta(perfil.ofertas.find((o) => o.id === editar.dataset.editarOferta));
    const quitar = ev.target.closest('[data-quitar-oferta]');
    if (!quitar) return;
    const posicion = perfil.ofertas.findIndex((o) => o.id === quitar.dataset.quitarOferta);
    const [quitada] = perfil.ofertas.splice(posicion, 1);
    pintarOfertas();
    guardarPerfil();
    deshacerEliminacion(perfil.ofertas, quitada, posicion, pintarOfertas, 'Servicio eliminado');
  });

  // Aviso de tarifa recién calculada
  const pintarBannerTarifa = () => {
    const actual = leer('tarifa', null);
    const banner = $('[data-banner-tarifa]');
    if (!actual || actual.usada || actual.descartada) { banner.innerHTML = ''; return; }
    banner.innerHTML = `
      <div class="flex flex-wrap items-center gap-3 rounded-2xl border border-marca/30 bg-marca-suave/50 p-4" role="status">
        ${icono('calculadora', 'size-5 text-marca')}
        <p class="min-w-0 flex-1 text-[15px]">Calculaste una tarifa de <strong>${pesos(actual.total)}</strong>. ¿La usas en un servicio nuevo?</p>
        <button type="button" data-crear-con-tarifa class="min-h-11 rounded-lg bg-marca px-4 text-sm font-semibold text-white hover:bg-marca-oscuro">Crear servicio con esta tarifa</button>
        <button type="button" data-descartar-tarifa aria-label="Descartar aviso" class="flex size-11 items-center justify-center rounded-lg text-tenue hover:bg-superficie">${icono('cerrar', 'size-5')}</button>
      </div>`;
    banner.querySelector('[data-crear-con-tarifa]').addEventListener('click', () => abrirFormOferta(null, miles(actual.total)));
    banner.querySelector('[data-descartar-tarifa]').addEventListener('click', () => {
      guardar('tarifa', { ...actual, descartada: true });
      pintarBannerTarifa();
    });
  };

  // Vista como empresa
  $('#ver-como-empresa').addEventListener('click', () => {
    $('[data-vista-previa]').innerHTML = detalleArtista(perfil);
    $('#dialogo-vista-previa').showModal();
  });

  pintarEnlaces();
  pintarFotos();
  pintarOfertas();
  pintarBannerTarifa();
  actualizarProgreso();
}

// Reduce la foto a 1000 px de lado mayor y la convierte a JPEG para ocupar poco espacio.
function reducirImagen(archivo) {
  return new Promise((resolver, rechazar) => {
    const url = URL.createObjectURL(archivo);
    const imagen = new Image();
    imagen.onload = () => {
      const escala = Math.min(1, 1000 / Math.max(imagen.width, imagen.height));
      const lienzo = document.createElement('canvas');
      lienzo.width = Math.round(imagen.width * escala);
      lienzo.height = Math.round(imagen.height * escala);
      lienzo.getContext('2d').drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      URL.revokeObjectURL(url);
      resolver(lienzo.toDataURL('image/jpeg', 0.8));
    };
    imagen.onerror = () => { URL.revokeObjectURL(url); rechazar(new Error('imagen inválida')); };
    imagen.src = url;
  });
}
// ==== Fin V3.1 ====
