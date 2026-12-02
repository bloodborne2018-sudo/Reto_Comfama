import { compile } from '/opt/npm-tools/node_modules/tailwindcss/dist/lib.mjs';
import fs from 'node:fs';
import path from 'node:path';

const [proyecto, salida] = process.argv.slice(2);
const twIndex = fs.readFileSync('/opt/npm-tools/node_modules/tailwindcss/index.css', 'utf8');

function archivos(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? archivos(p) : [p];
  });
}

const fuentes = [path.join(proyecto, 'index.html'), ...archivos(path.join(proyecto, 'src')).filter((f) => f.endsWith('.js'))];
const candidatos = new Set();
for (const f of fuentes) {
  for (const t of fs.readFileSync(f, 'utf8').split(/[\s"'`<>{}$;]+/)) if (t) candidatos.add(t);
}

const css = fs.readFileSync(path.join(proyecto, 'src/styles.css'), 'utf8');
const compilador = await compile(css, {
  base: proyecto,
  loadStylesheet: async (id, base) => {
    if (id === 'tailwindcss') return { path: 'tailwindcss/index.css', base, content: twIndex };
    throw new Error('no se puede cargar ' + id);
  },
});
const resultado = compilador.build([...candidatos]);

fs.rmSync(salida, { recursive: true, force: true });
fs.mkdirSync(path.join(salida, 'assets'), { recursive: true });
fs.writeFileSync(path.join(salida, 'assets/app.css'), resultado);
for (const f of archivos(path.join(proyecto, 'src')).filter((f) => f.endsWith('.js'))) {
  const destino = path.join(salida, path.relative(proyecto, f));
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(f, destino);
}
const html = fs.readFileSync(path.join(proyecto, 'index.html'), 'utf8').replace('./src/styles.css', './assets/app.css');
fs.writeFileSync(path.join(salida, 'index.html'), html);
console.log('css bytes', resultado.length, 'candidatos', candidatos.size);
