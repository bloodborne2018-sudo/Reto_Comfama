// ==== Formato de valores ====

const PESOS = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const MILES = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const DECIMAL = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });

const FECHA = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });

export const fecha = (iso) => {
  const [a, m, d] = iso.split('-').map(Number);
  return FECHA.format(new Date(a, m - 1, d)).replace('.', '');
};
export function hoyIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export const pesos = (valor) => PESOS.format(Math.round(valor));
export const miles = (valor) => MILES.format(Math.round(valor));
export const leerNumero = (texto) => Number(String(texto).replace(/\D/g, '')) || 0;
export const porcentaje = (valor) => `${DECIMAL.format(valor * 100)} %`;
// ==== Fin formato ====
