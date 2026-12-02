// ==== Reglas de la vitrina ====
// Qué tan completa está la vitrina, qué le falta y cómo se reconoce cada enlace.
// Sin interfaz: la usan la vitrina, oportunidades y la usará el panel del curador.

import { ARTISTA_DEMO } from '../data/artista-demo.js';
import { leer } from './almacen.js';

export const cargarPerfil = () => leer('vitrina', null) ?? structuredClone(ARTISTA_DEMO);

export const MIN_DESCRIPCION = 80;
export const MIN_FOTOS = 2;
export const MAX_FOTOS = 6;

const REQUISITOS = [
  { id: 'nombre', seccion: 'sobre-mi', campo: 'v-nombre', texto: 'Escribe tu nombre artístico', cumple: (p) => p.nombre.trim().length > 0 },
  { id: 'descripcion', seccion: 'sobre-mi', campo: 'v-descripcion', texto: `Cuenta quién eres en al menos ${MIN_DESCRIPCION} caracteres`, cumple: (p) => p.descripcion.trim().length >= MIN_DESCRIPCION },
  { id: 'enlace', seccion: 'portafolio', campo: 'v-enlace', texto: 'Agrega un enlace a tu trabajo', cumple: (p) => p.enlaces.length > 0 },
  { id: 'fotos', seccion: 'portafolio', campo: 'v-foto', texto: `Sube al menos ${MIN_FOTOS} fotos de tu trabajo`, cumple: (p) => p.fotos.length >= MIN_FOTOS },
  { id: 'oferta', seccion: 'ofertas', campo: 'v-nueva-oferta', texto: 'Publica un servicio u obra con precio', cumple: (p) => p.ofertas.length > 0 },
];

export function progresoVitrina(perfil) {
  const pendientes = REQUISITOS.filter((r) => !r.cumple(perfil));
  return {
    porcentaje: Math.round(((REQUISITOS.length - pendientes.length) / REQUISITOS.length) * 100),
    pendientes,
  };
}

export function seccionCompleta(perfil, seccion) {
  return REQUISITOS.filter((r) => r.seccion === seccion).every((r) => r.cumple(perfil));
}

const TIPOS_ENLACE = [
  { patron: /spotify\./, nombre: 'Spotify', icono: 'musica' },
  { patron: /(youtube\.|youtu\.be)/, nombre: 'YouTube', icono: 'video' },
  { patron: /instagram\./, nombre: 'Instagram', icono: 'camara' },
  { patron: /tiktok\./, nombre: 'TikTok', icono: 'video' },
];

export function tipoEnlace(url) {
  const host = (() => { try { return new URL(url).hostname; } catch { return ''; } })();
  return TIPOS_ENLACE.find((t) => t.patron.test(host)) ?? { nombre: host.replace(/^www\./, '') || 'Enlace', icono: 'globo' };
}

export const nuevoId = () => Math.random().toString(36).slice(2, 9);
// ==== Fin reglas de la vitrina ====
