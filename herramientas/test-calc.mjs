import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';

const base = 'http://localhost:8765/';
const dir = '/home/claude/shots/c2';
const navegador = await chromium.launch();
const errores = [];
const ok = (cond, msg) => console.log((cond ? 'OK   ' : 'FALLA ') + msg);

const nueva = async (ancho, alto) => {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !m.text().includes('fonts') && errores.push(m.text()));
  return p;
};

// Escritorio
let p = await nueva(1440, 900);
await p.goto(base + '#calculadora');
await p.waitForTimeout(300);
ok((await p.locator('aside [data-total]').textContent()).includes('415.000'), 'total del ejemplo = 415.000');
await p.screenshot({ path: `${dir}-paso1.png`, fullPage: true });

await p.fill('#horasEnsayo', '');
await p.click('#paso-siguiente');
ok(await p.locator('#horasEnsayo-error').isVisible(), 'campo vacío muestra error y bloquea');
ok(await p.locator('[data-paso="0"]').isVisible(), 'sigue en paso 1');
await p.screenshot({ path: `${dir}-error.png` });
await p.fill('#horasEnsayo', '6');

await p.click('[data-sugerencia="valorHora"][data-valor="50000"]');
ok((await p.inputValue('#valorHora')) === '50.000', 'sugerencia llena 50.000');
await p.click('[data-sugerencia="valorHora"][data-valor="35000"]');

await p.click('#paso-siguiente');
ok(await p.locator('[data-paso="1"]').isVisible(), 'pasa a paso 2');
await p.screenshot({ path: `${dir}-paso2.png` });
await p.click('#paso-siguiente');
ok(await p.locator('[data-paso="2"]').isVisible(), 'pasa a paso 3');
await p.click('label:has(input[value="danza"])');
ok((await p.inputValue('#nivelRiesgo')) === '3', 'danza sugiere nivel III');
await p.click('[data-sumar="personas"]');
await p.click('[data-sumar="personas"]');
ok((await p.inputValue('#personas')) === '3', 'personas sube a 3');
await p.click('[data-ayuda="seguridadSocial-ayuda"]');
await p.screenshot({ path: `${dir}-paso3.png`, fullPage: true });
await p.click('[data-ir-paso="0"]');
ok(await p.locator('[data-paso="0"]').isVisible(), 'volver al paso 1 desde el indicador');
await p.fill('#valorHora', '5000');
ok(await p.locator('[data-aviso-hora]').isVisible(), 'aviso de valor por hora bajo');
await p.fill('#valorHora', '35000');

await p.reload();
await p.waitForTimeout(300);
ok((await p.inputValue('#personas')) === '3', 'recuerda respuestas al recargar');
await p.click('#volver-ejemplo');
ok((await p.inputValue('#personas')) === '1', 'volver al ejemplo restaura');

await p.click('[data-accion="artista-vitrina"]');
await p.waitForTimeout(200);
ok(p.url().endsWith('#artista-vitrina'), 'acción lleva a la vitrina');
const tarifa = await p.evaluate(() => JSON.parse(localStorage.getItem('elpauer.tarifa')));
ok(tarifa?.total === 415000, 'tarifa guardada para la vitrina');

await p.goto(base);
await p.waitForTimeout(200);
await p.keyboard.press('Tab');
await p.keyboard.press('Enter');
ok(!p.url().includes('#contenido') && (await p.title()).startsWith('Inicio'), 'saltar al contenido ya no rompe la ruta');

// Celular
p = await nueva(390, 844);
await p.goto(base + '#calculadora');
await p.waitForTimeout(300);
await p.screenshot({ path: `${dir}-cel-paso1.png` });
await p.click('#paso-siguiente');
await p.click('#paso-siguiente');
await p.click('#paso-siguiente');
await p.waitForTimeout(500);
await p.screenshot({ path: `${dir}-cel-resultado.png` });
await p.screenshot({ path: `${dir}-cel-completo.png`, fullPage: true });

await navegador.close();
console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores de JS');
