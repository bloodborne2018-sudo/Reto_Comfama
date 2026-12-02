import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';

const base = 'http://localhost:8765/';
const dir = '/home/claude/shots/c6';
const navegador = await chromium.launch();
const errores = [];
let fallas = 0;
const ok = (cond, msg) => { if (!cond) fallas++; console.log((cond ? 'OK   ' : 'FALLA ') + msg); };
const nueva = async (ancho, alto) => {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !m.text().includes('fonts') && errores.push(m.text()));
  return p;
};
const texto = (p, sel) => p.locator(sel).first().textContent();
const tarjetas = (p) => p.locator('[data-lista-artistas] [data-abrir-artista]').count();

let p = await nueva(1440, 900);
await p.goto(base);
await p.click('a[href="#empresa-catalogo"]');
await p.waitForTimeout(300);
ok((await texto(p, 'main h1')) === 'Catálogo de talento', 'entra al catálogo desde la tarjeta de empresa');
ok(await tarjetas(p) === 9, 'muestra 9 artistas (8 de ejemplo + Alejo)');
ok((await texto(p, '[data-conteo-resultados]')).includes('9 artistas'), 'contador de resultados');
await p.screenshot({ path: `${dir}-catalogo.png`, fullPage: true });

await p.click('label:has(input[value="danza"])');
ok(await tarjetas(p) === 3, 'filtro Danza = 3');
await p.selectOption('#cat-evento', 'pausa-activa');
ok(await tarjetas(p) === 2, 'Danza + pausa activa = 2');
await p.selectOption('#cat-presupuesto', '500000');
ok(await tarjetas(p) === 2, 'con presupuesto hasta $500.000 siguen 2');
await p.click('#cat-limpiar');
ok(await tarjetas(p) === 3, 'limpiar filtros conserva la disciplina');
await p.click('label:has(input[value="todas"])');
await p.fill('#cat-buscar', 'acustico');
ok(await tarjetas(p) === 1, 'búsqueda sin tilde encuentra "acústico"');
await p.fill('#cat-buscar', 'zzzz');
ok((await texto(p, '[data-lista-artistas]')).includes('Ningún artista'), 'estado vacío');
await p.click('[data-limpiar-todo]');
ok(await tarjetas(p) === 9, 'limpiar todo restaura 9');

await p.click('[data-abrir-artista="teo-cardenas"]');
ok(await p.locator('#panel-artista[open]').isVisible(), 'abre el panel lateral');
ok((await texto(p, '#panel-artista')).includes('Verificado Comfama'), 'panel muestra el sello');
await p.click('#panel-artista [data-cotizar="t1"]');
ok((await texto(p, '#panel-artista [data-cotizar="t1"]')).includes('En tu cotización'), 'botón cambia a "En tu cotización"');
ok((await texto(p, '[data-contador-menu="empresa-cotizacion"]')) === '1', 'contador del menú = 1');
ok(await p.locator('#panel-artista [data-avisos] button:has-text("Ver cotización")').isVisible(), 'aviso dentro del panel');
await p.screenshot({ path: `${dir}-panel.png` });
await p.click('#panel-artista [data-cotizar="t1"]');
ok((await texto(p, '[data-contador-menu="empresa-cotizacion"]')) === '0' || !(await p.locator('[data-contador-menu="empresa-cotizacion"]').first().isVisible()), 'quitar baja el contador');
await p.click('#panel-artista [data-avisos] button:has-text("Deshacer")');
ok((await texto(p, '[data-contador-menu="empresa-cotizacion"]')) === '1', 'deshacer dentro del panel funciona');
await p.keyboard.press('Escape');
ok(!(await p.locator('#panel-artista[open]').count()), 'Escape cierra el panel');

await p.click('[data-abrir-artista="valentina-arango"]');
await p.click('#panel-artista [data-cotizar="v1"]');
await p.keyboard.press('Escape');
await p.reload();
await p.waitForTimeout(300);
ok((await texto(p, '[data-contador-menu="empresa-cotizacion"]')) === '2', 'cotización persiste (2)');
const items = await p.evaluate(() => JSON.parse(localStorage.getItem('elpauer.cotizacion')));
ok(items.length === 2 && items[0].oferta.precio === 1200000 && items[0].artista.nombre === 'Teo Cárdenas', 'cotización guarda copia de artista y oferta');

await p.goto(base + '#artista-vitrina');
await p.waitForTimeout(200);
await p.click('#sec-sobre-mi summary');
await p.fill('#v-nombre', 'Alejo R. Muralista');
await p.goto(base + '#empresa-catalogo');
await p.waitForTimeout(300);
ok((await texto(p, '[data-lista-artistas]')).includes('Alejo R. Muralista'), 'el catálogo refleja los cambios de la vitrina');

p = await nueva(390, 844);
await p.goto(base + '#empresa-catalogo');
await p.waitForTimeout(300);
ok(!(await p.locator('#cat-presupuesto').isVisible()), 'en celular los filtros extra empiezan ocultos');
await p.screenshot({ path: `${dir}-cel.png` });
await p.click('#cat-mostrar-filtros');
ok(await p.locator('#cat-presupuesto').isVisible(), '"Más filtros" los muestra');
await p.click('[data-abrir-artista="sara-londono"]');
await p.waitForTimeout(200);
await p.screenshot({ path: `${dir}-cel-panel.png` });

await navegador.close();
console.log(`\n${fallas} fallas`);
console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores de JS');
