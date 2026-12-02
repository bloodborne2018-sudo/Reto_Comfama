// ==== V5.1 y V5.2: Póliza por evento (HU-05) ====
// Artista: "Mis pólizas" (estado vigente, próxima o vencida y certificado en PDF) y
// "Solicitar póliza" en 4 pasos: evento y riesgo, personas con EPS activa, quién paga
// y resumen editable. Empresa: las pólizas de los artistas que contrató.

import { layoutApp, montarLayoutApp } from '../layout/app-layout.js';
import { icono } from '../ui/icons.js';
import { pestanas, montarPestanas, actualizarConteo } from '../ui/pestanas.js';
import { indicadorPasos, actualizarIndicador } from '../ui/pasos.js';
import { campoTexto, campoNumero, montarCampos, validarCampos, validarCampo, valorCampo, escapar } from '../ui/campos.js';
import { botonAyuda, notaAyuda, montarAyudas } from '../ui/ayuda.js';
import { mostrarAviso } from '../ui/aviso.js';
import { crearPdf, descargarArchivo } from '../ui/pdf.js';
import { ROLES } from '../data/roles.js';
import { ESTADOS_POLIZA, PAGADORES_POLIZA } from '../data/catalogos.js';
import { ACTIVIDADES, NIVELES_RIESGO, valorPolizaPersonaDia } from '../logic/parametros.js';
import {
  cargarPolizas, crearPoliza, estadoPoliza, valorPoliza, finDeCobertura, enmascarar, eventosElegidos,
  polizasDeEmpresa, bloquesPdfCertificado,
} from '../logic/polizas.js';
import { cargarPerfil } from '../logic/vitrina.js';
import { leer, guardar, borrar } from '../logic/almacen.js';
import { pesos, fecha } from '../logic/formato.js';

const PESTANAS = [
  { id: 'mias', etiqueta: 'Mis pólizas', icono: 'escudo' },
  { id: 'solicitar', etiqueta: 'Solicitar póliza', icono: 'mas' },
];
const PASOS = ['Evento', 'Personas', 'Quién paga', 'Resumen'];
const MAX_PERSONAS = 20;
const ORDEN_ESTADO = { vigente: 0, proxima: 1, vencida: 2 };

export const vistaPolizasArtista = {
  titulo: 'Pólizas',
  render: () => layoutApp('artista', 'artista-polizas', contenidoArtista(leer('polizas.pestana', 'mias'))),
  montar: (raiz) => {
    montarLayoutApp(raiz);
    montarArtista(raiz);
  },
};

export const vistaPolizasEmpresa = {
  titulo: 'Pólizas de mis eventos',
  render: () => layoutApp('empresa', 'empresa-polizas', contenidoEmpresa()),
  montar: (raiz) => {
    montarLayoutApp(raiz);
    montarEmpresa(raiz);
  },
};

// ---- Tarjeta de póliza (artista y empresa) ----
function tarjetaPoliza(p, { vista = 'artista' } = {}) {
  const estado = ESTADOS_POLIZA[estadoPoliza(p)];
  const nivel = NIVELES_RIESGO[p.nivel - 1];
  const personas = p.personas.length;
  return `
    <li class="flex flex-col gap-4 rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
      <div class="flex flex-wrap items-start gap-3">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-marca-suave text-marca">${icono('escudo', 'size-5')}</span>
        <div class="flex min-w-0 flex-1 flex-col">
          <span class="text-[13px] text-tenue">${p.numero}</span>
          <h3 class="text-[17px] font-semibold">${escapar(p.evento.nombre)}</h3>
          <span class="text-[13px] text-texto">${vista === 'empresa' ? `Titular: ${escapar(p.titular)}${p.factura ? ` · Factura ${p.factura}` : ''}` : escapar(p.evento.cliente || 'Evento propio')}</span>
        </div>
        <span class="flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold ${estado.clase}">${icono(estado.icono, 'size-4')} ${estado.nombre}</span>
      </div>
      <ul class="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-texto">
        <li class="flex items-center gap-1.5">${icono('calendario', 'size-4 text-tenue')} Del ${fecha(p.evento.fecha)} al ${fecha(finDeCobertura(p.evento))}</li>
        ${p.evento.municipio ? `<li class="flex items-center gap-1.5">${icono('ubicacion', 'size-4 text-tenue')} ${escapar(p.evento.municipio)}</li>` : ''}
        <li class="flex items-center gap-1.5">${icono('personas', 'size-4 text-tenue')} ${personas} ${personas === 1 ? 'persona' : 'personas'}</li>
        <li class="flex items-center gap-1.5">${icono('alerta', 'size-4 text-tenue')} Riesgo ${nivel.nombre} · ${nivel.etiqueta}</li>
        <li class="flex items-center gap-1.5 font-semibold text-tinta">${icono('billetera', 'size-4 text-tenue')} ${pesos(valorPoliza(p.nivel, personas, p.evento.dias))}</li>
      </ul>
      ${vista === 'artista' ? `
        <p class="text-[13px] text-tenue">Cubre a: ${p.personas.map((x) => `${escapar(x.nombre)} (C.C. ${enmascarar(x.documento)})`).join(', ')}</p>` : ''}
      <button type="button" data-certificado="${p.id}" class="flex min-h-11 items-center gap-2 self-start rounded-lg border border-borde px-4 text-sm font-semibold hover:border-marca hover:text-marca">
        ${icono('recibo', 'size-[18px]')} Descargar certificado
      </button>
    </li>`;
}

const ordenar = (lista) => [...lista].sort((a, b) =>
  ORDEN_ESTADO[estadoPoliza(a)] - ORDEN_ESTADO[estadoPoliza(b)] || a.evento.fecha.localeCompare(b.evento.fecha));

function descargarCertificado(p) {
  descargarArchivo(crearPdf(bloquesPdfCertificado(p)), `${p.numero}.pdf`);
  mostrarAviso({ mensaje: `Descargando ${p.numero}.pdf` });
}

// ---- Vista del artista ----
function contenidoArtista(activa) {
  const eventos = eventosElegidos();
  const panel = (id, cuerpo) => `
    <section role="tabpanel" id="pz-panel-${id}" aria-labelledby="pz-tab-${id}" class="flex flex-col gap-4" ${id === activa ? '' : 'hidden'}>${cuerpo}</section>`;

  return `
    <div class="mx-auto flex max-w-4xl flex-col gap-6 px-5 pt-6 sm:px-8 lg:pt-8">
      <header class="flex flex-col gap-2">
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Pólizas</h1>
        <p class="text-texto">Protege a tu equipo en cada evento. Solo pagas por los días que trabajas.</p>
      </header>

      ${pestanas('pz', 'Pólizas', PESTANAS, activa)}

      ${panel('mias', '<ul class="flex flex-col gap-4" data-lista-polizas></ul>')}

      ${panel('solicitar', `
        <div class="flex flex-col gap-6 rounded-2xl border border-borde bg-superficie p-5 sm:p-8">
          ${indicadorPasos(PASOS)}
          <form id="form-poliza" novalidate class="flex flex-col gap-8">
            <section data-paso="0" aria-labelledby="pz-titulo-paso-0" class="flex flex-col gap-6">
              <h2 id="pz-titulo-paso-0" tabindex="-1" class="text-xl font-bold outline-none">¿Para qué evento es?</h2>
              ${eventos.length ? `
                <fieldset class="flex flex-col gap-2">
                  <legend class="mb-2 text-[15px] font-medium">Eventos en los que te eligieron</legend>
                  ${[...eventos, { id: 'otro', nombre: 'Otro evento', cliente: 'Escribe los datos abajo' }].map((e) => `
                    <label class="flex cursor-pointer items-start gap-3 rounded-xl border border-borde p-3 has-checked:border-marca has-checked:bg-marca-suave/40">
                      <input type="radio" name="pz-evento" value="${e.id}" class="mt-1 size-4 accent-marca" ${e.id === 'otro' ? 'checked' : ''} />
                      <span class="flex flex-col"><span class="text-[15px] font-medium">${escapar(e.nombre)}</span><span class="text-[13px] text-tenue">${escapar(e.cliente)}${e.fecha ? ` · ${fecha(e.fecha)}` : ''}</span></span>
                    </label>`).join('')}
                </fieldset>` : ''}
              <div class="grid gap-6 sm:grid-cols-2">
                ${campoTexto({ id: 'pz-nombre', etiqueta: 'Nombre del evento', min: 1, max: 80 })}
                ${campoTexto({ id: 'pz-cliente', etiqueta: 'Empresa o cliente (opcional)', max: 60 })}
                ${campoTexto({ id: 'pz-fecha', etiqueta: 'Primer día del evento', tipo: 'fecha' })}
                ${campoNumero({ id: 'pz-dias', etiqueta: 'Días de cobertura', valor: 1, min: 1, max: 30, unidad: 'días' })}
              </div>
              ${campoTexto({ id: 'pz-municipio', etiqueta: 'Municipio o sede', min: 1, max: 40, placeholder: 'Ej. Medellín' })}
              <fieldset class="flex flex-col gap-3">
                <legend class="mb-3 text-[15px] font-medium">Tipo de actividad</legend>
                <div class="flex flex-wrap gap-2">
                  ${ACTIVIDADES.map((a) => `
                    <label class="cursor-pointer">
                      <input type="radio" name="pz-actividad" value="${a.id}" class="peer sr-only" />
                      <span class="flex min-h-11 items-center rounded-full border border-borde px-4 text-sm text-texto peer-checked:border-marca peer-checked:bg-marca-suave peer-checked:font-semibold peer-checked:text-marca peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-marca">${a.nombre}</span>
                    </label>`).join('')}
                </div>
              </fieldset>
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-1">
                  <label for="pz-nivel" class="text-[15px] font-medium">Nivel de riesgo</label>
                  ${botonAyuda('pz-nivel-ayuda', 'Nivel de riesgo')}
                </div>
                ${notaAyuda('pz-nivel-ayuda', 'Qué tan probable es un accidente durante la actividad. Va de I (mínimo) a V (máximo) y cambia el valor de la póliza. Lo sugerimos según la actividad; puedes cambiarlo.')}
                <select id="pz-nivel" class="h-11 max-w-xs rounded-lg border border-borde bg-superficie px-3 text-base outline-none focus:border-marca">
                  ${NIVELES_RIESGO.map((n) => `<option value="${n.nivel}">${n.nombre} · ${n.etiqueta}</option>`).join('')}
                </select>
                <p class="text-[13px] text-tenue" data-ejemplo-nivel></p>
              </div>
            </section>

            <section data-paso="1" aria-labelledby="pz-titulo-paso-1" class="flex flex-col gap-5" hidden>
              <h2 id="pz-titulo-paso-1" tabindex="-1" class="text-xl font-bold outline-none">¿Quiénes trabajan en el evento?</h2>
              <p class="flex items-start gap-2 rounded-xl bg-fondo p-4 text-[15px] text-texto">${icono('info', 'size-[18px] mt-0.5 shrink-0 text-marca')} Cada persona debe tener EPS activa para quedar cubierta.</p>
              <ul class="flex flex-col gap-3" data-lista-personas></ul>
              <button type="button" id="pz-agregar-persona" class="flex min-h-11 items-center gap-2 self-start rounded-lg border border-dashed border-borde px-4 font-semibold text-texto hover:border-marca hover:text-marca">${icono('mas', 'size-[18px]')} Agregar persona</button>
            </section>

            <section data-paso="2" aria-labelledby="pz-titulo-paso-2" class="flex flex-col gap-5" hidden>
              <h2 id="pz-titulo-paso-2" tabindex="-1" class="text-xl font-bold outline-none">¿Quién paga la póliza?</h2>
              <fieldset class="flex flex-col gap-2">
                <legend class="sr-only">Quién paga</legend>
                ${PAGADORES_POLIZA.map((x, i) => `
                  <label class="flex cursor-pointer items-start gap-3 rounded-xl border border-borde p-4 has-checked:border-marca has-checked:bg-marca-suave/40">
                    <input type="radio" name="pz-pagador" value="${x.id}" class="mt-1 size-4 accent-marca" ${i === 0 ? 'checked' : ''} />
                    <span class="flex flex-col"><span class="text-[15px] font-medium">${x.nombre}</span><span class="text-[13px] text-tenue">${x.detalle}</span></span>
                  </label>`).join('')}
              </fieldset>
              <div class="flex flex-col gap-1 rounded-xl bg-fondo p-4" data-valor-poliza></div>
            </section>

            <section data-paso="3" aria-labelledby="pz-titulo-paso-3" class="flex flex-col gap-4" hidden>
              <h2 id="pz-titulo-paso-3" tabindex="-1" class="text-xl font-bold outline-none">Revisa antes de solicitar</h2>
              <dl class="flex flex-col divide-y divide-borde rounded-xl border border-borde" data-resumen-poliza></dl>
              <p class="text-[13px] text-tenue">Prototipo: la póliza y su valor son simulados.</p>
            </section>

            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-borde pt-6">
              <button type="button" id="pz-atras" class="invisible flex min-h-11 items-center gap-2 rounded-lg px-4 font-medium text-texto hover:bg-fondo">${icono('flechaIzquierda', 'size-[18px]')} Atrás</button>
              <button type="submit" class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro"><span data-texto-siguiente>Siguiente</span> ${icono('flechaDerecha', 'size-[18px]')}</button>
            </div>
          </form>
        </div>`)}
    </div>`;
}

function htmlPersonas(personas) {
  return personas.map((x, i) => `
    <li class="flex flex-col gap-3 rounded-xl border border-borde p-4" data-persona="${i}">
      <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
        ${campoTexto({ id: `pz-persona-${i}`, etiqueta: i === 0 ? 'Nombre completo (tú)' : `Nombre completo (persona ${i + 1})`, valor: x.nombre, min: 3, max: 60 })}
        ${campoTexto({ id: `pz-doc-${i}`, etiqueta: 'Número de documento', valor: x.documento, tipo: 'documento', max: 10 })}
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label class="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
          <input type="checkbox" id="pz-eps-${i}" class="size-5 accent-marca" ${x.eps ? 'checked' : ''} aria-describedby="pz-eps-${i}-error" />
          Tiene EPS activa
        </label>
        ${personas.length > 1 ? `<button type="button" data-quitar-persona="${i}" class="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-error hover:bg-error/10">${icono('papelera', 'size-4')} Quitar</button>` : ''}
      </div>
      <p id="pz-eps-${i}-error" class="hidden items-start gap-1.5 text-[13px] font-medium text-error" role="alert"></p>
    </li>`).join('');
}

function montarArtista(raiz) {
  const $ = (selector) => raiz.querySelector(selector);
  const perfil = cargarPerfil();
  const form = $('#form-poliza');
  const secciones = [...raiz.querySelectorAll('#form-poliza [data-paso]')];
  const completos = new Set();
  let pasoActual = 0;
  let personas = [{ nombre: perfil.nombre, documento: '', eps: true }];

  const irA = montarPestanas(raiz, 'pz', (id) => guardar('polizas.pestana', id));
  montarAyudas($('#pz-panel-solicitar'));

  // Mis pólizas
  const pintarLista = () => {
    const lista = ordenar(cargarPolizas());
    $('[data-lista-polizas]').innerHTML = lista.length
      ? lista.map((p) => tarjetaPoliza(p)).join('')
      : `<li class="flex flex-col items-start gap-3 rounded-2xl bg-superficie p-6 text-[15px] text-texto">
           Aún no tienes pólizas.
           <button type="button" data-ir-solicitar class="min-h-11 rounded-lg bg-marca px-4 text-sm font-semibold text-white hover:bg-marca-oscuro">Solicitar la primera</button>
         </li>`;
    actualizarConteo(raiz, 'mias', lista.length);
  };
  $('[data-lista-polizas]').addEventListener('click', (ev) => {
    if (ev.target.closest('[data-ir-solicitar]')) return irA('solicitar');
    const boton = ev.target.closest('[data-certificado]');
    if (boton) descargarCertificado(cargarPolizas().find((p) => p.id === boton.dataset.certificado));
  });

  // Paso 1: evento y riesgo
  const elegirActividad = (id) => {
    const actividad = ACTIVIDADES.find((a) => a.id === id);
    form.querySelector(`input[name="pz-actividad"][value="${id}"]`).checked = true;
    $('#pz-nivel').value = String(actividad.nivel);
    pintarEjemploNivel();
  };
  const pintarEjemploNivel = () => {
    const nivel = NIVELES_RIESGO[Number($('#pz-nivel').value) - 1];
    $('[data-ejemplo-nivel]').textContent = `${nivel.ejemplo} ${pesos(valorPolizaPersonaDia(nivel.nivel))} por persona y día.`;
  };
  form.querySelectorAll('input[name="pz-actividad"]').forEach((r) => r.addEventListener('change', () => elegirActividad(r.value)));
  $('#pz-nivel').addEventListener('change', pintarEjemploNivel);

  const eventos = eventosElegidos();
  const usarEvento = (id) => {
    const e = eventos.find((x) => x.id === id);
    $('#pz-nombre').value = e?.nombre ?? '';
    $('#pz-cliente').value = e?.cliente ?? '';
    $('#pz-fecha').value = e?.fecha ?? '';
    ['#pz-nombre', '#pz-cliente', '#pz-fecha'].forEach((s) => {
      if ($(s).getAttribute('aria-invalid') === 'true') validarCampo($(s));
    });
    if (e && /mural/i.test(e.nombre)) elegirActividad('mural');
  };
  form.querySelectorAll('input[name="pz-evento"]').forEach((r) => r.addEventListener('change', () => usarEvento(r.value)));

  // Paso 2: personas
  const leerPersonas = () => personas.map((_, i) => ({
    nombre: valorCampo($(`#pz-persona-${i}`)),
    documento: valorCampo($(`#pz-doc-${i}`)),
    eps: $(`#pz-eps-${i}`).checked,
  }));
  const pintarPersonas = () => {
    $('[data-lista-personas]').innerHTML = htmlPersonas(personas);
    montarCampos($('[data-lista-personas]'), () => {});
    $('#pz-agregar-persona').hidden = personas.length >= MAX_PERSONAS;
  };
  $('#pz-agregar-persona').addEventListener('click', () => {
    personas = [...leerPersonas(), { nombre: '', documento: '', eps: false }];
    pintarPersonas();
    $(`#pz-persona-${personas.length - 1}`).focus();
  });
  $('[data-lista-personas]').addEventListener('click', (ev) => {
    const quitar = ev.target.closest('[data-quitar-persona]');
    if (!quitar) return;
    const actuales = leerPersonas();
    const [quitada] = actuales.splice(Number(quitar.dataset.quitarPersona), 1);
    personas = actuales;
    pintarPersonas();
    mostrarAviso({ mensaje: `${quitada.nombre || 'Persona'} quitada`, accion: { texto: 'Deshacer', alHacer: () => { personas = [...leerPersonas(), quitada]; pintarPersonas(); } } });
  });

  // Paso 3: quién paga
  const datos = () => {
    const nivel = Number($('#pz-nivel').value);
    const dias = valorCampo($('#pz-dias'));
    const lista = leerPersonas();
    return {
      evento: { nombre: valorCampo($('#pz-nombre')), cliente: valorCampo($('#pz-cliente')), fecha: valorCampo($('#pz-fecha')), dias, municipio: valorCampo($('#pz-municipio')) },
      nivel,
      actividad: ACTIVIDADES.find((a) => a.id === form.querySelector('input[name="pz-actividad"]:checked')?.value)?.nombre ?? '',
      personas: lista.map(({ nombre, documento }) => ({ nombre, documento })),
      pagador: form.querySelector('input[name="pz-pagador"]:checked').value,
      postulacionId: form.querySelector('input[name="pz-evento"]:checked')?.value !== 'otro' ? form.querySelector('input[name="pz-evento"]:checked')?.value : undefined,
      titular: perfil.nombre,
      valor: valorPoliza(nivel, lista.length, dias),
    };
  };
  const pintarValor = () => {
    const d = datos();
    $('[data-valor-poliza]').innerHTML = `
      <span class="text-[13px] text-texto">Valor de la póliza</span>
      <span class="text-3xl font-bold tabular-nums">${pesos(d.valor)}</span>
      <span class="text-[13px] text-tenue">${d.personas.length} ${d.personas.length === 1 ? 'persona' : 'personas'} × ${d.evento.dias} ${d.evento.dias === 1 ? 'día' : 'días'} × ${pesos(valorPolizaPersonaDia(d.nivel))} (riesgo ${NIVELES_RIESGO[d.nivel - 1].nombre})</span>`;
  };
  form.querySelectorAll('input[name="pz-pagador"]').forEach((r) => r.addEventListener('change', pintarValor));

  // Paso 4: resumen editable
  const pintarResumen = () => {
    const d = datos();
    const fila = (titulo, contenido, paso) => `
      <div class="flex flex-wrap items-start justify-between gap-3 p-4">
        <div class="flex min-w-0 flex-1 flex-col gap-0.5"><dt class="text-[13px] font-semibold text-texto">${titulo}</dt><dd class="text-[15px]">${contenido}</dd></div>
        <button type="button" data-ir-paso-resumen="${paso}" class="flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-marca hover:bg-marca-suave">${icono('lapiz', 'size-4')} Editar</button>
      </div>`;
    $('[data-resumen-poliza]').innerHTML = [
      fila('Evento', `${escapar(d.evento.nombre)}${d.evento.cliente ? ` · ${escapar(d.evento.cliente)}` : ''}<br>Del ${fecha(d.evento.fecha)} al ${fecha(finDeCobertura(d.evento))} · ${escapar(d.evento.municipio)}`, 0),
      fila('Riesgo', `${escapar(d.actividad)} · Nivel ${NIVELES_RIESGO[d.nivel - 1].nombre}`, 0),
      fila('Personas cubiertas', d.personas.map((x) => `${escapar(x.nombre)} (C.C. ${enmascarar(x.documento)})`).join('<br>'), 1),
      fila('Quién paga', PAGADORES_POLIZA.find((x) => x.id === d.pagador).nombre, 2),
      `<div class="flex items-baseline justify-between gap-3 p-4"><dt class="text-[15px] font-semibold">Total</dt><dd class="text-2xl font-bold tabular-nums">${pesos(d.valor)}</dd></div>`,
    ].join('');
  };
  $('[data-resumen-poliza]').addEventListener('click', (ev) => {
    const boton = ev.target.closest('[data-ir-paso-resumen]');
    if (boton) irAPaso(Number(boton.dataset.irPasoResumen));
  });

  // Validación y navegación
  const errorEps = (i, mensaje) => {
    const el = $(`#pz-eps-${i}-error`);
    el.classList.toggle('hidden', !mensaje);
    el.classList.toggle('flex', Boolean(mensaje));
    el.innerHTML = mensaje ? `${icono('alerta', 'size-4 mt-px shrink-0')} ${mensaje}` : '';
  };
  const validarPaso = (n) => {
    if (n === 0) {
      const ok = validarCampos(secciones[0]);
      if (!form.querySelector('input[name="pz-actividad"]:checked')) {
        mostrarAviso({ mensaje: 'Elige el tipo de actividad.', tipo: 'error' });
        form.querySelector('input[name="pz-actividad"]').focus();
        return false;
      }
      return ok;
    }
    if (n === 1) {
      let ok = validarCampos(secciones[1]);
      leerPersonas().forEach((x, i) => {
        const sinEps = !x.eps;
        errorEps(i, sinEps ? 'Sin EPS activa no puede quedar cubierta. Quítala de la lista o actualiza su afiliación antes de solicitar.' : '');
        if (sinEps && ok) { $(`#pz-eps-${i}`).focus(); ok = false; }
      });
      return ok;
    }
    return true;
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
    actualizarIndicador($('#pz-panel-solicitar'), pasoActual, completos);
    $('#pz-atras').classList.toggle('invisible', pasoActual === 0);
    $('[data-texto-siguiente]').textContent = pasoActual === PASOS.length - 1 ? 'Solicitar póliza' : 'Siguiente';
    if (pasoActual === 2) pintarValor();
    if (pasoActual === 3) pintarResumen();
    $(`#pz-titulo-paso-${pasoActual}`).focus({ preventScroll: true });
  };

  montarCampos(secciones[0], () => {});
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (pasoActual < PASOS.length - 1) return irAPaso(pasoActual + 1);
    const { valor, ...poliza } = datos();
    const nueva = crearPoliza(poliza);
    guardar('polizas.pestana', 'mias');
    raiz.innerHTML = vistaPolizasArtista.render();
    vistaPolizasArtista.montar(raiz);
    mostrarAviso({ mensaje: `Póliza ${nueva.numero} lista. Ya puedes descargar el certificado.` });
  });
  $('#pz-atras').addEventListener('click', () => irAPaso(pasoActual - 1));
  raiz.querySelectorAll('#pz-panel-solicitar [data-ir-paso]').forEach((b) => b.addEventListener('click', () => irAPaso(Number(b.dataset.irPaso))));

  // Llegada desde Oportunidades ("Póliza del evento")
  const desde = leer('poliza.desde', null);
  if (desde) {
    borrar('poliza.desde');
    const existente = cargarPolizas().find((p) => p.postulacionId === desde);
    if (existente) {
      irA('mias');
      mostrarAviso({ mensaje: `Ya tienes la póliza de este evento (${existente.numero}).` });
    } else if (eventos.some((e) => e.id === desde)) {
      irA('solicitar');
      form.querySelector(`input[name="pz-evento"][value="${desde}"]`).checked = true;
      usarEvento(desde);
    }
  }

  if (!form.querySelector('input[name="pz-actividad"]:checked')) {
    elegirActividad({ musica: 'musica', danza: 'danza', plasticas: 'plasticas' }[perfil.disciplina] ?? 'musica');
  }
  pintarPersonas();
  actualizarIndicador($('#pz-panel-solicitar'), pasoActual, completos);
  pintarLista();
}

// ---- Vista de la empresa ----
function contenidoEmpresa() {
  return `
    <div class="mx-auto flex max-w-4xl flex-col gap-6 px-5 pt-6 sm:px-8 lg:pt-8">
      <header class="flex flex-col gap-2">
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Pólizas de mis eventos</h1>
        <p class="text-texto">Las pólizas de los artistas que contrataste. Descarga el certificado cuando lo necesites.</p>
      </header>
      <ul class="flex flex-col gap-4" data-lista-polizas></ul>
    </div>`;
}

function montarEmpresa(raiz) {
  const { usuario } = ROLES.empresa;
  const lista = ordenar(polizasDeEmpresa(usuario.empresa));
  const contenedor = raiz.querySelector('[data-lista-polizas]');
  contenedor.innerHTML = lista.length
    ? lista.map((p) => tarjetaPoliza(p, { vista: 'empresa' })).join('')
    : `<li class="flex flex-col items-start gap-3 rounded-2xl bg-superficie p-6 text-[15px] text-texto">
         Cuando confirmes una factura con artistas, aquí verás sus pólizas por evento.
         <a href="#empresa-catalogo" class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-4 text-sm font-semibold text-white hover:bg-marca-oscuro">${icono('buscar', 'size-[18px]')} Ir al catálogo</a>
       </li>`;
  contenedor.addEventListener('click', (ev) => {
    const boton = ev.target.closest('[data-certificado]');
    if (boton) descargarCertificado(lista.find((p) => p.id === boton.dataset.certificado));
  });
}
// ==== Fin V5.1 y V5.2 ====
