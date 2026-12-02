// ==== Vista provisional ====
// Se muestra para cualquier ruta que todavía no tiene ventana. Si la ruta es de un rol
// (artista-, empresa-, curador-) aparece dentro del marco de la app con su menú; si no,
// en el marco público. Distingue una sección en construcción de una dirección inexistente.

import { layoutPublico, montarLayoutPublico } from '../layout/public-layout.js';
import { layoutApp, montarLayoutApp } from '../layout/app-layout.js';
import { rolDeRuta, seccionDeRuta, ROLES } from '../data/roles.js';
import { icono } from '../ui/icons.js';

const OTRAS_SECCIONES = {
  ingresar: 'Ingreso con cuenta',
};

export function vistaProximamente(ruta) {
  const rol = rolDeRuta(ruta);
  const seccion = seccionDeRuta(ruta)?.etiqueta ?? OTRAS_SECCIONES[ruta];
  const titulo = seccion ? `${seccion} está en construcción` : 'No encontramos esta página';
  const detalle = seccion
    ? 'Esta ventana hace parte del prototipo y se agregará pronto.'
    : 'Puede que la dirección esté mal escrita o que la sección ya no exista.';
  const primera = rol ? ROLES[rol].menu[0] : null;
  const destino = primera
    ? { ruta: primera.ruta, texto: `Ir a ${primera.etiqueta.toLowerCase()}` }
    : { ruta: 'inicio', texto: 'Volver al inicio' };

  const contenido = `
    <div class="mx-auto flex max-w-xl flex-col items-center gap-5 px-5 py-24 text-center">
      <span class="flex size-14 items-center justify-center rounded-2xl bg-marca-suave text-marca">${icono('reloj', 'size-7')}</span>
      <h1 class="text-2xl font-bold tracking-tight">${titulo}</h1>
      <p class="text-texto">${detalle}</p>
      <a href="#${destino.ruta}" class="flex min-h-11 items-center gap-2 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro">
        ${icono('flechaIzquierda', 'size-[18px]')} ${destino.texto}
      </a>
    </div>`;

  return {
    titulo: seccion ?? 'Página no encontrada',
    render: () => (rol ? layoutApp(rol, ruta, contenido) : layoutPublico(contenido)),
    montar: (raiz) => (rol ? montarLayoutApp(raiz) : montarLayoutPublico(raiz)),
  };
}
// ==== Fin vista provisional ====
