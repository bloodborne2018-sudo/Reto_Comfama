// ==== V4.1: Calculadora de tarifa justa (HU-04) ====
// Tres pasos (tiempo, costos, equipo y riesgo) y un resultado que se recalcula en vivo
// con su desglose: trabajo, costos, seguridad social, póliza por evento y margen.
// Funciona sin registro (marco público) y dentro de "Herramientas" del artista (marco
// de la app). Recuerda las respuestas y deja la tarifa lista para la vitrina y la propuesta.

import { layoutPublico, montarLayoutPublico } from '../layout/public-layout.js';
import { layoutApp, montarLayoutApp } from '../layout/app-layout.js';
import { icono } from '../ui/icons.js';
import { subnavHerramientas } from '../ui/subnav.js';
import { indicadorPasos, actualizarIndicador } from '../ui/pasos.js';
import { campoNumero, campoPesos, montarCampos, validarCampos } from '../ui/campos.js';
import { botonAyuda, notaAyuda, montarAyudas } from '../ui/ayuda.js';
import { calcularTarifa, ENTRADAS_EJEMPLO } from '../logic/tarifa.js';
import {
  ACTIVIDADES, NIVELES_RIESGO, VALOR_HORA_MINIMO, PORCENTAJE_SEGURIDAD_SOCIAL,
  APORTE_MINIMO_MENSUAL, valorPolizaPersonaDia,
} from '../logic/parametros.js';
import { pesos, porcentaje } from '../logic/formato.js';
import { leer, guardar, borrar } from '../logic/almacen.js';

const PASOS = ['Tiempo', 'Costos', 'Equipo y riesgo'];

const RENGLONES = [
  { clave: 'trabajo', nombre: 'Tu trabajo', color: 'bg-marca' },
  { clave: 'costos', nombre: 'Gastos', color: 'bg-tenue' },
  { clave: 'seguridadSocial', nombre: 'Seguridad social', color: 'bg-marca-oscuro',
    ayuda: `Como independiente cotizas salud (12,5 %) y pensión (16 %) sobre el 40 % de lo que ganas: ${porcentaje(PORCENTAJE_SEGURIDAD_SOCIAL)} de tu trabajo. Si en el mes ganas poco, el aporte mínimo es ${pesos(APORTE_MINIMO_MENSUAL)}.` },
  { clave: 'poliza', nombre: 'Póliza por evento', color: 'bg-marca-claro',
    ayuda: 'Cubre accidentes de cada persona durante los días del evento. En este prototipo el valor es una simulación.' },
  { clave: 'margen', nombre: 'Margen e imprevistos', color: 'bg-neutro' },
];

let observadorResultado = null;

const cargarEntradas = () => ({ ...ENTRADAS_EJEMPLO, ...leer('calculadora', {}) });

function crearVista(enApp) {
  const vista = {
    titulo: 'Calculadora de tarifa justa',
    render: () => {
      const html = contenido(cargarEntradas(), enApp);
      return enApp ? layoutApp('artista', 'artista-herramientas', html) : layoutPublico(html);
    },
    montar: (raiz) => {
      if (enApp) montarLayoutApp(raiz);
      else montarLayoutPublico(raiz);
      montarCalculadora(raiz, vista);
    },
    desmontar: () => observadorResultado?.disconnect(),
  };
  return vista;
}

export const vistaCalculadora = crearVista(false);
export const vistaHerramientasArtista = crearVista(true);

// ---- Estructura de la ventana ----
function contenido(e, enApp) {
  return `
    <div class="mx-auto flex max-w-6xl flex-col gap-6 px-5 pb-10 pt-6 sm:px-6 lg:pb-14">
      ${enApp ? subnavHerramientas('artista-herramientas') : `
      <nav aria-label="Ruta" class="text-[13px] text-tenue">
        <ol class="flex items-center gap-2">
          <li><a href="#inicio" class="-my-3 inline-block py-3 hover:text-marca">Inicio</a></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" class="text-texto">Calculadora de tarifa justa</li>
        </ol>
      </nav>`}

      <header class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex max-w-2xl flex-col gap-2">
          <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Calculadora de tarifa justa</h1>
          <p class="text-texto">Responde tres preguntas y te mostramos cuánto cobrar sin regalar tu trabajo. Cargamos un ejemplo para que veas cómo funciona.</p>
        </div>
        <button type="button" id="volver-ejemplo" class="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-texto hover:bg-superficie hover:text-tinta">
          ${icono('reiniciar', 'size-[18px]')} Volver al ejemplo
        </button>
      </header>

      <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
        <section class="flex flex-col gap-6 rounded-2xl border border-borde bg-superficie p-5 sm:p-8" aria-label="Preguntas">
          ${indicadorPasos(PASOS)}
          <form id="form-tarifa" novalidate class="flex flex-col gap-8">
            ${pasoTiempo(e)}
            ${pasoCostos(e)}
            ${pasoEquipo(e)}
            <div class="flex items-center justify-between gap-3 border-t border-borde pt-6">
              <button type="button" id="paso-atras" class="invisible flex min-h-11 items-center gap-2 rounded-lg px-4 font-medium text-texto hover:bg-fondo">
                ${icono('flechaIzquierda', 'size-[18px]')} Atrás
              </button>
              <button type="submit" id="paso-siguiente" class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">
                <span data-texto-siguiente>Siguiente</span> ${icono('flechaDerecha', 'size-[18px]')}
              </button>
            </div>
          </form>
        </section>

        ${panelResultado()}
      </div>
    </div>

    <div data-barra-total class="sticky ${enApp ? 'bottom-16' : 'bottom-0'} z-10 border-t border-borde bg-superficie/95 px-5 py-3 backdrop-blur transition lg:hidden">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <div class="flex flex-col">
          <span class="text-[13px] text-tenue">Tarifa sugerida</span>
          <span class="text-xl font-bold tabular-nums" data-total>$ 0</span>
        </div>
        <button type="button" data-ver-resultado class="min-h-11 rounded-lg border border-borde px-4 text-sm font-semibold hover:border-marca hover:text-marca">Ver desglose</button>
      </div>
    </div>`;
}

function tituloPaso(i, iconoPaso, texto) {
  return `
    <h2 id="titulo-paso-${i}" tabindex="-1" class="flex items-center gap-3 text-xl font-bold outline-none">
      <span class="flex size-10 items-center justify-center rounded-xl bg-marca-suave text-marca">${icono(iconoPaso, 'size-5')}</span>
      ${texto}
    </h2>`;
}

// ---- Paso 1: tiempo ----
function pasoTiempo(e) {
  return `
    <section data-paso="0" aria-labelledby="titulo-paso-0" class="flex flex-col gap-6">
      ${tituloPaso(0, 'tiempo', '¿Cuánto tiempo le dedicas?')}
      ${campoNumero({ id: 'horasEnsayo', etiqueta: 'Horas de ensayo o preparación', valor: e.horasEnsayo, min: 0, max: 300, unidad: 'horas', descripcion: 'Ensayos, preparación o producción de la obra.' })}
      ${campoNumero({ id: 'horasPresentacion', etiqueta: 'Horas de presentación', valor: e.horasPresentacion, min: 0, max: 72, unidad: 'horas', descripcion: 'El tiempo del show, la clase o el montaje.' })}
      ${campoPesos({ id: 'valorHora', etiqueta: '¿Cuánto quieres ganar por hora?', valor: e.valorHora, max: 2_000_000, sugerencias: [20_000, 35_000, 50_000],
        ayuda: `Lo que quieres ganar por cada hora de trabajo, por persona. Como referencia, el salario mínimo equivale a unos ${pesos(VALOR_HORA_MINIMO)} por hora.` })}
    </section>`;
}

// ---- Paso 2: costos ----
function pasoCostos(e) {
  return `
    <section data-paso="1" aria-labelledby="titulo-paso-1" class="flex flex-col gap-6" hidden>
      ${tituloPaso(1, 'billetera', '¿Qué gastos tiene el evento?')}
      ${campoPesos({ id: 'materiales', etiqueta: 'Materiales e insumos', valor: e.materiales, descripcion: 'Pinturas, vestuario, maquillaje, lienzos.' })}
      ${campoPesos({ id: 'transporte', etiqueta: 'Transporte y alimentación', valor: e.transporte, descripcion: 'Ida y vuelta de todo el equipo, y comidas si aplica.' })}
      ${campoPesos({ id: 'equipo', etiqueta: 'Alquiler de equipos o sala', valor: e.equipo, descripcion: 'Sonido, luces, sala de ensayo o tarima.' })}
    </section>`;
}

// ---- Paso 3: equipo y riesgo ----
function pasoEquipo(e) {
  const nivel = NIVELES_RIESGO.find((n) => n.nivel === e.nivelRiesgo) ?? NIVELES_RIESGO[0];
  return `
    <section data-paso="2" aria-labelledby="titulo-paso-2" class="flex flex-col gap-6" hidden>
      ${tituloPaso(2, 'personas', '¿Quiénes participan y qué riesgo hay?')}
      <div class="grid gap-6 sm:grid-cols-2">
        ${campoNumero({ id: 'personas', etiqueta: 'Personas en el equipo', valor: e.personas, min: 1, max: 50, descripcion: 'Cuéntate a ti.' })}
        ${campoNumero({ id: 'dias', etiqueta: 'Días del evento', valor: e.dias, min: 1, max: 30, unidad: 'días' })}
      </div>

      <fieldset class="flex flex-col gap-3">
        <legend class="mb-3 text-[15px] font-medium">Tipo de actividad</legend>
        <div class="flex flex-wrap gap-2">
          ${ACTIVIDADES.map((a) => `
            <label class="cursor-pointer">
              <input type="radio" name="actividad" value="${a.id}" class="peer sr-only" ${a.id === e.actividad ? 'checked' : ''} />
              <span class="flex min-h-11 items-center rounded-full border border-borde px-4 text-sm text-texto peer-checked:border-marca peer-checked:bg-marca-suave peer-checked:font-semibold peer-checked:text-marca peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-marca">${a.nombre}</span>
            </label>`).join('')}
        </div>
      </fieldset>

      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-1">
          <label for="nivelRiesgo" class="text-[15px] font-medium">Nivel de riesgo</label>
          ${botonAyuda('nivel-ayuda', 'Nivel de riesgo')}
        </div>
        ${notaAyuda('nivel-ayuda', 'Mide qué tan probable es un accidente. Va de I (mínimo) a V (máximo) y cambia el valor de la póliza. Lo sugerimos según la actividad, pero puedes cambiarlo.')}
        <select id="nivelRiesgo" class="h-11 max-w-xs rounded-lg border border-borde bg-superficie px-3 text-base outline-none focus:border-marca">
          ${NIVELES_RIESGO.map((n) => `<option value="${n.nivel}" ${n.nivel === nivel.nivel ? 'selected' : ''}>${n.nombre} · ${n.etiqueta}</option>`).join('')}
        </select>
        <p class="text-[13px] text-tenue" data-ejemplo-riesgo>${nivel.ejemplo}</p>
      </div>

      <label class="flex cursor-pointer items-start gap-3 rounded-xl border border-borde p-4 has-checked:border-marca/50 has-checked:bg-marca-suave/40">
        <input type="checkbox" id="incluirPoliza" class="mt-0.5 size-5 shrink-0 accent-marca" ${e.incluirPoliza ? 'checked' : ''} />
        <span class="flex flex-col gap-0.5">
          <span class="flex items-center gap-2 text-[15px] font-medium">${icono('escudo', 'size-[18px] text-marca')} Incluir la póliza por evento en mi tarifa</span>
          <span class="text-[13px] text-tenue" data-valor-poliza>${pesos(valorPolizaPersonaDia(nivel.nivel))} por persona y día</span>
        </span>
      </label>

      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-1">
            <label for="margen" class="text-[15px] font-medium">Margen para imprevistos</label>
            ${botonAyuda('margen-ayuda', 'Margen para imprevistos')}
          </div>
          <output for="margen" class="text-[15px] font-semibold tabular-nums" data-margen>${e.margen} %</output>
        </div>
        ${notaAyuda('margen-ayuda', 'Un colchón para gastos que no esperabas o para ganar un poco más. Si no estás seguro, 10 % es un buen punto de partida.')}
        <input type="range" id="margen" min="0" max="30" step="5" value="${e.margen}" class="h-11 w-full accent-marca" />
        <div class="flex justify-between text-[13px] text-tenue" aria-hidden="true"><span>0 %</span><span>30 %</span></div>
      </div>
    </section>`;
}

// ---- Panel de resultado ----
function panelResultado() {
  return `
    <aside id="resultado" aria-labelledby="titulo-resultado" class="flex flex-col gap-5 rounded-2xl border border-borde bg-superficie p-5 sm:p-7 lg:sticky lg:top-6">
      <div class="flex flex-col gap-1">
        <h2 id="titulo-resultado" tabindex="-1" class="text-[15px] font-medium text-texto outline-none">Tarifa sugerida</h2>
        <p class="text-4xl font-bold tracking-tight text-tinta tabular-nums sm:text-5xl" data-total>$ 0</p>
        <p class="text-[13px] text-tenue" data-resumen></p>
      </div>

      <div class="flex h-3 overflow-hidden rounded-full bg-fondo" aria-hidden="true">
        ${RENGLONES.map((r) => `<span class="${r.color} h-full transition-all" data-barra="${r.clave}"></span>`).join('')}
      </div>

      <ul class="flex flex-col divide-y divide-borde">
        ${RENGLONES.map((r) => `
          <li class="flex flex-col gap-2 py-3">
            <div class="flex items-start justify-between gap-3">
              <span class="flex items-start gap-2.5">
                <span class="mt-1.5 size-2.5 shrink-0 rounded-full ${r.color}" aria-hidden="true"></span>
                <span class="flex flex-col">
                  <span class="flex items-center gap-1 text-[15px]">${r.nombre}${r.ayuda ? botonAyuda(`${r.clave}-ayuda`, r.nombre) : ''}</span>
                  <span class="text-[13px] text-tenue" data-detalle="${r.clave}"></span>
                </span>
              </span>
              <span class="whitespace-nowrap text-[15px] font-semibold tabular-nums" data-valor="${r.clave}"></span>
            </div>
            ${r.ayuda ? notaAyuda(`${r.clave}-ayuda`, r.ayuda) : ''}
          </li>`).join('')}
      </ul>

      <p class="flex items-center justify-between gap-3 rounded-xl bg-fondo px-4 py-3 text-[15px]">
        <span>Pago por persona por su trabajo</span>
        <span class="whitespace-nowrap font-semibold tabular-nums" data-por-persona></span>
      </p>

      <p class="hidden items-start gap-2 rounded-xl bg-alerta/10 px-4 py-3 text-[13px] text-alerta" data-aviso-hora role="status">
        ${icono('alerta', 'size-[18px] mt-px')}
        <span>Tu valor por hora está por debajo del salario mínimo por hora (${pesos(VALOR_HORA_MINIMO)}). Revisa si estás regalando tu trabajo.</span>
      </p>

      <div class="flex flex-col gap-2">
        <button type="button" data-accion="artista-vitrina" class="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">
          ${icono('tienda', 'size-[18px]')} Usar en mi vitrina
        </button>
        <button type="button" data-accion="artista-propuesta" class="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-borde px-5 font-semibold hover:border-marca hover:text-marca">
          ${icono('chispas', 'size-[18px]')} Crear propuesta con IA
        </button>
      </div>
      <p class="text-[13px] text-tenue">Valores de referencia. La póliza es una simulación del prototipo.</p>
    </aside>`;
}

// ---- Comportamiento ----
function montarCalculadora(raiz, vista) {
  let entradas = cargarEntradas();
  let pasoActual = 0;
  const completos = new Set();

  const form = raiz.querySelector('#form-tarifa');
  const secciones = [...raiz.querySelectorAll('[data-paso]')];
  const botonAtras = raiz.querySelector('#paso-atras');
  const textoSiguiente = raiz.querySelector('[data-texto-siguiente]');
  const selectNivel = raiz.querySelector('#nivelRiesgo');
  const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const recalcular = () => {
    const r = calcularTarifa(entradas);
    const horas = entradas.horasEnsayo + entradas.horasPresentacion;
    const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
    const detalles = {
      trabajo: `${plural(horas, 'hora', 'horas')} × ${pesos(entradas.valorHora)} × ${plural(entradas.personas, 'persona', 'personas')}`,
      costos: 'Materiales, transporte y alquileres',
      seguridadSocial: `${porcentaje(PORCENTAJE_SEGURIDAD_SOCIAL)} de tu trabajo`,
      poliza: entradas.incluirPoliza ? `Nivel ${NIVELES_RIESGO[entradas.nivelRiesgo - 1].nombre} · ${plural(entradas.personas, 'persona', 'personas')} · ${plural(entradas.dias, 'día', 'días')}` : 'No incluida',
      margen: `${entradas.margen} % sobre el total`,
    };
    const suma = RENGLONES.reduce((s, x) => s + r[x.clave], 0) || 1;

    raiz.querySelectorAll('[data-total]').forEach((el) => (el.textContent = pesos(r.total)));
    raiz.querySelector('[data-resumen]').textContent =
      `Por el evento completo · ${plural(entradas.personas, 'persona', 'personas')} · ${plural(entradas.dias, 'día', 'días')}`;
    RENGLONES.forEach(({ clave }) => {
      raiz.querySelector(`[data-valor="${clave}"]`).textContent = pesos(r[clave]);
      raiz.querySelector(`[data-detalle="${clave}"]`).textContent = detalles[clave];
      raiz.querySelector(`[data-barra="${clave}"]`).style.width = `${(r[clave] / suma) * 100}%`;
    });
    raiz.querySelector('[data-por-persona]').textContent = pesos(r.pagoPorPersona);

    const aviso = raiz.querySelector('[data-aviso-hora]');
    const bajo = entradas.valorHora < VALOR_HORA_MINIMO;
    aviso.classList.toggle('hidden', !bajo);
    aviso.classList.toggle('flex', bajo);

    guardar('calculadora', entradas);
    return r;
  };

  const actualizarRiesgo = () => {
    const nivel = NIVELES_RIESGO[entradas.nivelRiesgo - 1];
    selectNivel.value = String(nivel.nivel);
    raiz.querySelector('[data-ejemplo-riesgo]').textContent = nivel.ejemplo;
    raiz.querySelector('[data-valor-poliza]').textContent = `${pesos(valorPolizaPersonaDia(nivel.nivel))} por persona y día`;
  };

  const irAPaso = (destino) => {
    if (destino > pasoActual && !validarCampos(secciones[pasoActual])) return;
    for (let i = 0; i < destino; i++) completos.add(i);
    pasoActual = destino;
    secciones.forEach((s, i) => (s.hidden = i !== pasoActual));
    actualizarIndicador(raiz, pasoActual, completos);
    botonAtras.classList.toggle('invisible', pasoActual === 0);
    textoSiguiente.textContent = pasoActual === secciones.length - 1 ? 'Ver resultado' : 'Siguiente';
    const tarjeta = form.closest('section');
    if (tarjeta.getBoundingClientRect().top < 0) tarjeta.scrollIntoView({ block: 'start' });
    raiz.querySelector(`#titulo-paso-${pasoActual}`).focus({ preventScroll: true });
  };

  const mostrarResultado = () => {
    const panel = raiz.querySelector('#resultado');
    panel.scrollIntoView({ behavior: reducirMovimiento ? 'auto' : 'smooth', block: 'start' });
    raiz.querySelector('#titulo-resultado').focus({ preventScroll: true });
  };

  montarCampos(form, (id, valor, valido) => {
    if (!valido) return;
    entradas[id] = valor;
    recalcular();
  });
  montarAyudas(raiz.querySelector('#contenido'));

  form.querySelectorAll('input[name="actividad"]').forEach((radio) =>
    radio.addEventListener('change', () => {
      entradas.actividad = radio.value;
      entradas.nivelRiesgo = ACTIVIDADES.find((a) => a.id === radio.value).nivel;
      actualizarRiesgo();
      recalcular();
    }),
  );
  selectNivel.addEventListener('change', () => {
    entradas.nivelRiesgo = Number(selectNivel.value);
    actualizarRiesgo();
    recalcular();
  });
  form.querySelector('#incluirPoliza').addEventListener('change', (ev) => {
    entradas.incluirPoliza = ev.target.checked;
    recalcular();
  });
  form.querySelector('#margen').addEventListener('input', (ev) => {
    entradas.margen = Number(ev.target.value);
    raiz.querySelector('[data-margen]').textContent = `${entradas.margen} %`;
    recalcular();
  });

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (pasoActual < secciones.length - 1) return irAPaso(pasoActual + 1);
    if (!validarCampos(secciones[pasoActual])) return;
    completos.add(pasoActual);
    actualizarIndicador(raiz, pasoActual, completos);
    mostrarResultado();
  });
  botonAtras.addEventListener('click', () => irAPaso(pasoActual - 1));
  raiz.querySelectorAll('[data-ir-paso]').forEach((boton) =>
    boton.addEventListener('click', () => irAPaso(Number(boton.dataset.irPaso))),
  );
  raiz.querySelector('[data-ver-resultado]').addEventListener('click', mostrarResultado);

  const barraTotal = raiz.querySelector('[data-barra-total]');
  observadorResultado?.disconnect();
  observadorResultado = new IntersectionObserver(([entrada]) =>
    ['translate-y-full', 'opacity-0', 'pointer-events-none'].forEach((c) => barraTotal.classList.toggle(c, entrada.isIntersecting)), { threshold: 0.15 });
  observadorResultado.observe(raiz.querySelector('#resultado'));

  raiz.querySelector('#volver-ejemplo').addEventListener('click', () => {
    borrar('calculadora');
    raiz.innerHTML = vista.render();
    vista.montar(raiz);
  });

  raiz.querySelectorAll('[data-accion]').forEach((boton) =>
    boton.addEventListener('click', () => {
      const r = recalcular();
      guardar('tarifa', { total: r.total, desglose: r, entradas, fecha: new Date().toISOString() });
      location.hash = boton.dataset.accion;
    }),
  );

  actualizarIndicador(raiz, pasoActual, completos);
  recalcular();
}
// ==== Fin V4.1 ====
