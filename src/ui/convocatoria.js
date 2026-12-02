// ==== Tarjeta de convocatoria ====
// Cómo se ve una convocatoria para el artista. La usan Oportunidades (V3.2), con el botón
// de postularse, y la vista previa de la empresa al publicar (V2.2), sin botón.

import { icono } from './icons.js';
import { escapar } from './campos.js';
import { disciplina, tipoOferta } from '../data/catalogos.js';
import { encajaConPerfil, diasHasta } from '../logic/oportunidades.js';
import { pesos, fecha } from '../logic/formato.js';

export function tarjetaConvocatoria(c, { perfil = null, postulado = false, vistaPrevia = false } = {}) {
  const disc = disciplina(c.disciplina);
  const dias = diasHasta(c.cierre);
  const urgente = dias <= 3;
  const cierre = dias === 0 ? 'Cierra hoy' : `Cierra en ${dias} ${dias === 1 ? 'día' : 'días'}`;
  const accion = vistaPrevia
    ? `<span class="flex min-h-11 items-center gap-2 rounded-lg bg-marca/60 px-5 font-semibold text-white" aria-hidden="true">${icono('enviar', 'size-[18px]')} Postularme</span>`
    : postulado
      ? `<span class="flex items-center gap-2">
           <span class="flex items-center gap-1 text-[13px] font-semibold text-exito">${icono('check', 'size-4')} Ya te postulaste</span>
           <button type="button" data-ver-postulaciones class="min-h-11 rounded-lg px-3 text-sm font-semibold text-marca hover:bg-marca-suave">Ver postulación</button>
         </span>`
      : `<button type="button" data-postular="${c.id}" class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">${icono('enviar', 'size-[18px]')} Postularme</button>`;
  return `
    <li class="flex list-none flex-col gap-4 rounded-2xl border border-borde bg-superficie p-5 sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="flex items-center gap-2 text-[13px] text-texto">${icono('edificio', 'size-4 text-tenue')} ${escapar(c.empresa)}</span>
        ${perfil && encajaConPerfil(c, perfil) ? `<span class="flex items-center gap-1 rounded-full bg-exito/10 px-2.5 py-1 text-[13px] font-semibold text-exito">${icono('check', 'size-4')} Encaja con tu perfil</span>` : ''}
      </div>
      <div class="flex flex-col gap-1.5">
        <h3 class="text-lg font-semibold">${escapar(c.titulo)}</h3>
        <p class="text-[15px] text-texto">${escapar(c.descripcion)}</p>
      </div>
      <ul class="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-texto">
        <li class="flex items-center gap-1.5">${icono(disc.icono, 'size-4 text-tenue')} ${disc.nombre}${c.modalidad ? ` · ${tipoOferta(c.modalidad).nombre}` : ''}</li>
        <li class="flex items-center gap-1.5">${icono('calendario', 'size-4 text-tenue')} Evento el ${fecha(c.fechaEvento)}</li>
        <li class="flex items-center gap-1.5">${icono('ubicacion', 'size-4 text-tenue')} ${escapar(c.municipio)}</li>
        <li class="flex items-center gap-1.5 font-semibold text-tinta">${icono('billetera', 'size-4 text-tenue')} Hasta ${pesos(c.presupuesto)}</li>
      </ul>
      <div class="flex flex-wrap items-center justify-between gap-3 border-t border-borde pt-4">
        <span class="flex items-center gap-1.5 text-[13px] ${urgente ? 'font-semibold text-alerta' : 'text-tenue'}">${icono(urgente ? 'alerta' : 'reloj', 'size-4')} ${cierre}</span>
        ${accion}
      </div>
    </li>`;
}
// ==== Fin tarjeta de convocatoria ====
