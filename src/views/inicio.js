// ==== V0: Inicio y elección de rol ====
// Primera ventana. Explica en una frase qué es la plataforma y deja elegir cómo entrar:
// artista, empresa afiliada o curador Comfama. Ofrece además la calculadora de tarifas
// sin registro (HU-04 abierta a cualquier artista).

import { layoutPublico, montarLayoutPublico } from '../layout/public-layout.js';
import { icono } from '../ui/icons.js';
import { ROLES } from '../data/roles.js';
import fotoFestival from '../assets/festival-teatro-musica.jpg';
import fotoDanza from '../assets/danza-calle.jpg';
import fotoMusica from '../assets/banner-ocio.webp';
import fotoMural from '../assets/mural-itagui.png';

const FOTOS = [
  { src: fotoMusica, alt: 'Agrupación de música andina y bailarina en tarima frente al público', pie: 'Música en vivo' },
  { src: fotoDanza, alt: 'Cuatro bailarines con trajes de colores actuando en la calle frente a un edificio patrimonial', pie: 'Danza en espacio público' },
  { src: fotoFestival, alt: 'Presentación del Festival de Teatro y Música de Comfama', pie: 'Teatro y música' },
  { src: fotoMural, alt: 'Mural pintado por artistas en la sede Comfama de Itagüí', pie: 'Artes plásticas' },
];

const TARJETAS = [
  {
    rol: 'artista',
    titulo: 'Soy artista',
    descripcion: 'Muestra tu trabajo a empresas, postúlate a convocatorias y protégete con una póliza por evento.',
    accion: 'Entrar como artista',
  },
  {
    rol: 'empresa',
    titulo: 'Soy empresa afiliada',
    descripcion: 'Encuentra talento verificado para tus eventos de bienestar y contrata todo con una sola factura.',
    accion: 'Entrar como empresa',
  },
  {
    rol: 'curador',
    titulo: 'Soy curador Comfama',
    descripcion: 'Mide el impacto de los programas y acompaña a los artistas después de su formación.',
    accion: 'Entrar como curador',
  },
];

export const vistaInicio = {
  titulo: 'Inicio',
  render: () => layoutPublico(contenido()),
  montar: (raiz) => {
    montarLayoutPublico(raiz);
    montarCarrusel(raiz);
  },
};

const INTERVALO_CARRUSEL = 4500;

function montarCarrusel(raiz) {
  const pista = raiz.querySelector('[data-carrusel]');
  const pausa = raiz.querySelector('[data-pausa]');
  const paso = () => pista.firstElementChild.offsetWidth + 16;
  const mover = (dir) => {
    const alFinal = pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 4;
    pista.scrollTo({ left: dir > 0 && alFinal ? 0 : pista.scrollLeft + dir * paso(), behavior: 'smooth' });
  };
  raiz.querySelectorAll('[data-mover]').forEach((b) => b.addEventListener('click', () => mover(Number(b.dataset.mover))));

  // Se detiene con el mouse encima, con foco dentro o con el botón; no arranca si el usuario pide menos movimiento.
  let pausadoPorUsuario = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let encima = false;
  const pintarPausa = () => {
    pausa.innerHTML = icono(pausadoPorUsuario ? 'reproducir' : 'pausa', 'size-4');
    pausa.setAttribute('aria-label', pausadoPorUsuario ? 'Reanudar fotos' : 'Pausar fotos');
  };
  pausa.addEventListener('click', () => { pausadoPorUsuario = !pausadoPorUsuario; pintarPausa(); });
  pista.addEventListener('pointerenter', () => { encima = true; });
  pista.addEventListener('pointerleave', () => { encima = false; });
  pintarPausa();

  const id = setInterval(() => {
    if (!pista.isConnected) return clearInterval(id); // la vista se desmontó al navegar
    if (!pausadoPorUsuario && !encima && !pista.contains(document.activeElement) && !document.hidden) mover(1);
  }, INTERVALO_CARRUSEL);
}

function contenido() {
  return `
    <div class="mx-auto flex max-w-6xl flex-col gap-14 px-5 pb-16 pt-12 sm:px-6 sm:pt-16 lg:gap-20">

      <section class="flex flex-col gap-8" aria-labelledby="titulo-inicio">
        <div class="flex max-w-3xl flex-col gap-5">
          <h1 id="titulo-inicio" class="font-titulo text-[2.5rem] leading-[1.08] text-balance sm:text-5xl lg:text-[4rem]">
            El arte de <span class="whitespace-nowrap"><span class="inline-block rounded-2xl bg-marca px-3 text-white sm:rounded-3xl">Antioquia</span>,</span> listo para tu próximo evento.
          </h1>
          <p class="max-w-xl text-lg leading-relaxed text-texto sm:text-xl">
            Artistas formados en Comfama, con tarifa justa y póliza por evento. Las empresas pagan todo en una sola factura.
          </p>
        </div>

        <div class="flex flex-col gap-3">
          <ul data-carrusel class="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:-mx-6 sm:px-6 [scrollbar-width:none]" aria-label="Fotos de artistas en presentaciones">
            ${FOTOS.map(fotoCarrusel).join('')}
          </ul>
          <div class="flex items-center justify-between gap-4">
            <p class="text-sm text-tenue">Músicos, bailarines, actores y artistas plásticos verificados</p>
            <div class="flex gap-2">
              <button type="button" data-pausa class="flex size-11 items-center justify-center rounded-full border border-tinta hover:bg-tinta hover:text-white"></button>
              <button type="button" data-mover="-1" aria-label="Ver fotos anteriores" class="flex size-11 items-center justify-center rounded-full border border-tinta hover:bg-tinta hover:text-white">${icono('flechaIzquierda', 'size-5')}</button>
              <button type="button" data-mover="1" aria-label="Ver más fotos" class="flex size-11 items-center justify-center rounded-full border border-tinta hover:bg-tinta hover:text-white">${icono('flechaDerecha', 'size-5')}</button>
            </div>
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-6" aria-labelledby="titulo-roles">
        <h2 id="titulo-roles" class="font-titulo text-3xl sm:text-4xl">¿Cómo quieres entrar?</h2>
        <div class="grid gap-5 md:grid-cols-3">
          ${TARJETAS.map(tarjetaRol).join('')}
        </div>
      </section>

      <a href="#calculadora" class="group grid items-center gap-6 overflow-hidden rounded-[2rem] bg-tinta p-7 text-white sm:grid-cols-[1fr_auto] sm:p-10">
        <span class="flex flex-col gap-3">
          <span class="font-titulo text-3xl leading-tight sm:text-4xl">Tu arte también es <span class="text-marca-claro">trabajo</span>. Cóbralo bien.</span>
          <span class="flex items-center gap-2 text-[15px] font-semibold">
            Calcula tu tarifa sin registrarte
            ${icono('flechaDerecha', 'size-[18px] transition group-hover:translate-x-1')}
          </span>
        </span>
        <span class="hidden h-28 items-end gap-2 sm:flex" aria-hidden="true">
          <span class="h-full w-14 rounded-t-full rounded-b-2xl bg-marca"></span>
          <span class="h-3/4 w-14 rounded-full bg-marca-claro"></span>
          <span class="h-[90%] w-14 rounded-t-2xl rounded-b-full bg-white"></span>
        </span>
      </a>

    </div>
  `;
}

function fotoCarrusel(foto) {
  return `
    <li class="relative w-[82%] shrink-0 snap-start overflow-hidden rounded-[1.75rem] sm:w-[60%] lg:w-[72%]">
      <img src="${foto.src}" alt="${foto.alt}" loading="lazy" class="aspect-[4/3] w-full object-cover sm:aspect-[16/9] lg:max-h-[68vh]" />
      <span class="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-[13px] lg:bottom-5 lg:left-5 lg:px-4 lg:py-1.5 lg:text-[15px] font-semibold text-tinta">${foto.pie}</span>
    </li>
  `;
}

const ESTILO_ROL = {
  artista: { tarjeta: 'bg-marca text-white', icono: 'bg-white text-marca', etiqueta: 'bg-white/20', accion: 'bg-white text-tinta' },
  empresa: { tarjeta: 'bg-tinta text-white', icono: 'bg-marca text-white', etiqueta: 'bg-white/15', accion: 'bg-white text-tinta' },
  curador: { tarjeta: 'bg-marca-suave text-tinta', icono: 'bg-tinta text-white', etiqueta: 'bg-white', accion: 'bg-tinta text-white' },
};

function tarjetaRol(tarjeta) {
  const { icono: iconoRol, menu } = ROLES[tarjeta.rol];
  const e = ESTILO_ROL[tarjeta.rol];
  return `
    <a href="#${menu[0].ruta}" class="group flex min-h-[19rem] flex-col gap-5 rounded-[1.75rem] border-2 border-tinta p-6 shadow-[0_6px_0_var(--color-tinta)] transition hover:-translate-y-1 hover:shadow-[0_10px_0_var(--color-tinta)] sm:p-7 ${e.tarjeta}">
      <span class="flex size-14 items-center justify-center rounded-full ${e.icono}">${icono(iconoRol, 'size-7')}</span>
      <span class="flex flex-col gap-2">
        <span class="font-titulo text-[1.75rem] leading-tight">${tarjeta.titulo}</span>
        <span class="text-[15px] leading-relaxed opacity-90">${tarjeta.descripcion}</span>
      </span>
      <span class="flex flex-wrap gap-1.5">
        ${menu.map((item) => `<span class="rounded-full px-2.5 py-1 text-[12px] font-medium ${e.etiqueta}">${item.etiqueta}</span>`).join('')}
      </span>
      <span class="mt-auto inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-[15px] font-semibold ${e.accion}">
        ${tarjeta.accion}
        ${icono('flechaDerecha', 'size-[18px] transition group-hover:translate-x-1')}
      </span>
    </a>
  `;
}
// ==== Fin V0 ====
