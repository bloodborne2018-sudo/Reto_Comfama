// ==== Perfil público del artista ====
// Lo que ve una empresa: datos del artista, sello de verificación, fotos, enlaces y
// ofertas con precio. Lo usan la vista previa de la vitrina y el panel del catálogo
// (que agrega un botón por oferta con accionOferta).

import { icono } from './icons.js';
import { escapar, enlaceValido } from './campos.js';
import { disciplina, tipoOferta } from '../data/catalogos.js';
import { tipoEnlace } from '../logic/vitrina.js';
import { pesos } from '../logic/formato.js';

export function textoPrecio(oferta) {
  const { unidad } = tipoOferta(oferta.tipo);
  if (unidad === 'desde') return `Desde ${pesos(oferta.precio)}`;
  if (unidad === 'precio de venta') return pesos(oferta.precio);
  return `${pesos(oferta.precio)} ${unidad}`;
}

export function iniciales(nombre) {
  return nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '?';
}

export function selloVerificado(verificado) {
  if (!verificado) return '';
  return `
    <span class="inline-flex items-center gap-1.5 rounded-full bg-exito/10 px-3 py-1 text-[13px] font-semibold text-exito">
      ${icono('verificado', 'size-4')} Verificado Comfama · ${escapar(verificado.programa)} ${escapar(verificado.cohorte)}
    </span>`;
}

export function detalleArtista(perfil, { acciones = '', accionOferta = null } = {}) {
  const disc = disciplina(perfil.disciplina);
  return `
    <article class="flex flex-col gap-6">
      <header class="flex flex-wrap items-start gap-4">
        <span class="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-marca-suave text-xl font-bold text-marca" aria-hidden="true">${escapar(iniciales(perfil.nombre))}</span>
        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <h3 class="text-2xl font-bold tracking-tight">${escapar(perfil.nombre) || 'Sin nombre'}</h3>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-texto">
            <span class="flex items-center gap-1.5">${icono(disc.icono, 'size-[18px] text-marca')} ${disc.nombre}</span>
            ${perfil.ciudad ? `<span class="flex items-center gap-1.5">${icono('ubicacion', 'size-[18px] text-tenue')} ${escapar(perfil.ciudad)}</span>` : ''}
          </div>
          <div>${selloVerificado(perfil.verificado)}</div>
        </div>
      </header>

      <p class="text-[15px] leading-relaxed text-texto">${escapar(perfil.descripcion) || 'Este artista aún no tiene descripción.'}</p>

      <section class="flex flex-col gap-3">
        <h4 class="text-base font-semibold">Trabajo</h4>
        ${perfil.fotos.length ? `
          <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3">
            ${perfil.fotos.map((f) => `
              <li class="flex flex-col gap-1.5">
                <img src="${escapar(f.src)}" alt="${escapar(f.titulo || 'Obra de ' + perfil.nombre)}" class="aspect-[4/3] w-full rounded-xl object-cover" />
                ${f.titulo ? `<span class="text-[13px] text-texto">${escapar(f.titulo)}</span>` : ''}
              </li>`).join('')}
          </ul>` : `<p class="flex items-center gap-2 rounded-xl bg-fondo px-4 py-6 text-[15px] text-tenue">${icono('imagen', 'size-5')} Todavía no hay fotos.</p>`}
        ${perfil.enlaces.some((e) => enlaceValido(e.url)) ? `
          <ul class="flex flex-wrap gap-2">
            ${perfil.enlaces.filter((e) => enlaceValido(e.url)).map((e) => {
              const tipo = tipoEnlace(e.url);
              return `<li><a href="${escapar(e.url)}" target="_blank" rel="noopener noreferrer" class="flex min-h-10 items-center gap-2 rounded-full border border-borde px-3 text-sm hover:border-marca hover:text-marca">${icono(tipo.icono, 'size-4')} ${escapar(tipo.nombre)}</a></li>`;
            }).join('')}
          </ul>` : ''}
      </section>

      <section class="flex flex-col gap-3">
        <h4 class="text-base font-semibold">Servicios y obras</h4>
        ${perfil.ofertas.length ? `
          <ul class="flex flex-col gap-3">
            ${perfil.ofertas.map((o) => `
              <li class="flex flex-col gap-1 rounded-xl border border-borde p-4">
                <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span class="text-[13px] font-medium text-marca">${tipoOferta(o.tipo).nombre}</span>
                  <span class="whitespace-nowrap font-semibold tabular-nums">${textoPrecio(o)}</span>
                </div>
                <span class="text-[15px] font-semibold">${escapar(o.nombre)}</span>
                ${o.descripcion ? `<span class="text-[13px] text-tenue">${escapar(o.descripcion)}</span>` : ''}
                ${accionOferta ? accionOferta(o) : ''}
              </li>`).join('')}
          </ul>` : '<p class="rounded-xl bg-fondo px-4 py-6 text-[15px] text-tenue">Todavía no hay servicios ni obras publicados.</p>'}
      </section>
      ${acciones}
    </article>`;
}
// ==== Fin perfil público del artista ====
