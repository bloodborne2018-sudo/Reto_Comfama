// ==== Almacenamiento local ====
// Guarda datos de conveniencia en el navegador (respuestas a medio llenar, última tarifa).
// Si el navegador no lo permite, la app sigue funcionando sin recordar nada.

const PREFIJO = 'elpauer.';

export function leer(clave, porDefecto = null) {
  try {
    const valor = localStorage.getItem(PREFIJO + clave);
    return valor ? JSON.parse(valor) : porDefecto;
  } catch {
    return porDefecto;
  }
}

export function guardar(clave, valor) {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

export function borrar(clave) {
  try {
    localStorage.removeItem(PREFIJO + clave);
  } catch {
    /* sin almacenamiento disponible */
  }
}
// ==== Fin almacenamiento local ====
