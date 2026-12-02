// Uso: node herramientas/agregar-icono.mjs nombre '<path d="..."/>'
// Inserta un icono nuevo al final de TRAZOS en src/ui/icons.js sin tocar las demás claves.
import fs from 'node:fs';
const [nombre, trazo] = process.argv.slice(2);
const ruta = new URL('../src/ui/icons.js', import.meta.url);
const texto = fs.readFileSync(ruta, 'utf8');
const cierre = texto.indexOf('\n};');
const linea = `\n  ${nombre}: '${trazo.replace(/'/g, "\\'")}',`;
fs.writeFileSync(ruta, texto.slice(0, cierre) + linea + texto.slice(cierre));
console.log(`Icono "${nombre}" agregado.`);
