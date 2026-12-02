// ==== V0: Inicio y elección de rol ====
// Primera ventana. Explica en una frase qué es la plataforma y deja elegir cómo entrar:
// artista, empresa afiliada o curador Comfama. Ofrece además la calculadora de tarifas
// sin registro (HU-04 abierta a cualquier artista).

import { layoutPublico, montarLayoutPublico } from '../layout/public-layout.js';
import { icono } from '../ui/icons.js';
import { ROLES } from '../data/roles.js';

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
  montar: (raiz) => montarLayoutPublico(raiz),
};

function contenido() {
  return `
    <div class="mx-auto flex max-w-6xl flex-col gap-12 px-5 pb-14 pt-12 sm:px-6 sm:pt-16 lg:gap-14">

      <section class="flex max-w-3xl flex-col gap-4">
        <p class="text-sm font-semibold text-marca">Una iniciativa de Comfama</p>
        <h1 class="text-3xl font-bold leading-tight tracking-tight text-balance sm:text-4xl lg:text-[2.75rem]">
          Conectamos el talento formado en Comfama con las empresas que lo necesitan
        </h1>
        <p class="text-lg leading-relaxed text-texto">
          Músicos, bailarines y artistas plásticos consiguen contratos reales, con tarifa justa y póliza por evento.
          Las empresas contratan con una sola factura.
        </p>
      </section>

      <section class="flex flex-col gap-4" aria-labelledby="titulo-roles">
        <h2 id="titulo-roles" class="text-lg font-semibold">¿Cómo quieres entrar?</h2>
        <div class="grid gap-5 md:grid-cols-3">
          ${TARJETAS.map(tarjetaRol).join('')}
        </div>
      </section>

      <a href="#calculadora" class="group flex items-center gap-3 self-start rounded-xl border border-dashed border-borde bg-superficie px-5 py-4 text-[15px] text-texto hover:border-marca">
        ${icono('calculadora', 'size-6 text-tenue group-hover:text-marca')}
        <span>¿Solo quieres saber cuánto cobrar? <span class="font-semibold text-marca">Calcula tu tarifa sin registrarte</span></span>
      </a>

    </div>
  `;
}

function tarjetaRol(tarjeta) {
  const { icono: iconoRol, menu } = ROLES[tarjeta.rol];
  return `
    <a href="#${menu[0].ruta}" class="group flex flex-col gap-4 rounded-2xl border border-borde bg-superficie p-6 transition hover:-translate-y-0.5 hover:border-marca/40 hover:shadow-lg sm:p-7">
      <span class="flex size-12 items-center justify-center rounded-xl bg-marca-suave text-marca">${icono(iconoRol)}</span>
      <span class="flex flex-col gap-1.5">
        <span class="text-xl font-bold">${tarjeta.titulo}</span>
        <span class="text-[15px] leading-relaxed text-texto">${tarjeta.descripcion}</span>
      </span>
      <span class="text-[13px] text-tenue">${menu.map((item) => item.etiqueta).join(' · ')}</span>
      <span class="mt-auto flex items-center gap-1.5 pt-1 text-[15px] font-semibold text-marca">
        ${tarjeta.accion}
        ${icono('flechaDerecha', 'size-[18px] transition group-hover:translate-x-1')}
      </span>
    </a>
  `;
}
// ==== Fin V0 ====
