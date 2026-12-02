import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';

const base = 'http://localhost:8765/';
const dir = '/home/claude/shots/c4';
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

let p = await nueva(1440, 900);
await p.goto(base + '#artista-vitrina');
await p.click('nav a[href="#artista-oportunidades"]');
await p.waitForTimeout(300);
ok((await texto(p, 'main h1')) === 'Oportunidades', 'abre Oportunidades desde el menú');
ok(await p.locator('[data-lista-convocatorias] > li').count() === 3, 'filtro "Para artes plásticas" muestra 3');
ok(await p.locator('[data-lista-convocatorias] li:has-text("Encaja con tu perfil")').count() === 3, 'las 3 encajan con el perfil');
ok((await texto(p, '[data-conteo-pestana="convocatorias"]')) === '5', 'contador de convocatorias = 5');
ok((await texto(p, '[data-lista-convocatorias]')).includes('Cierra en 2 días'), 'muestra días para el cierre');
await p.screenshot({ path: `${dir}-convocatorias.png`, fullPage: true });

await p.click('label:has(input[value="todas"])');
ok(await p.locator('[data-lista-convocatorias] > li').count() === 5, 'filtro "Todas" muestra 5');

await p.click('[data-postular="c1"]');
ok(await p.locator('#dialogo-postular[open]').isVisible(), 'abre diálogo de postulación');
ok((await texto(p, '[data-avisos-postular]')).includes('80 %'), 'avisa que la vitrina no está completa');
await p.fill('#pp-precio', '3000000');
ok((await texto(p, '[data-avisos-postular]')).includes('Superas el presupuesto'), 'avisa si supera el presupuesto');
await p.uncheck('#pp-poliza');
ok((await texto(p, '[data-avisos-postular]')).includes('Sin póliza'), 'avisa si no incluye póliza');
await p.check('#pp-poliza');
await p.fill('#pp-precio', '');
await p.click('#form-postular button[type="submit"]');
ok(await p.locator('#pp-precio-error').isVisible(), 'precio vacío bloquea el envío');
await p.fill('#pp-precio', '2400000');
await p.fill('#pp-mensaje', 'Tengo experiencia en murales corporativos.');
await p.screenshot({ path: `${dir}-dialogo.png` });
await p.click('#form-postular button[type="submit"]');
await p.waitForTimeout(200);
ok(!(await p.locator('#dialogo-postular[open]').count()), 'cierra el diálogo al enviar');
ok((await texto(p, '#avisos')).includes('Textiles La Montaña'), 'aviso de postulación enviada');
ok((await texto(p, '[data-lista-convocatorias]')).includes('Ya te postulaste'), 'la tarjeta cambia a "Ya te postulaste"');

await p.click('#avisos button:has-text("Ver")');
ok(await p.locator('#op-panel-postulaciones').isVisible(), 'el aviso lleva a Mis postulaciones');
ok((await texto(p, '[data-conteo-pestana="postulaciones"]')) === '4', 'contador de postulaciones = 4');
ok((await texto(p, '[data-lista-postulaciones]')).includes('Por qué no te eligieron'), 'muestra motivo de rechazo');
await p.screenshot({ path: `${dir}-postulaciones.png`, fullPage: true });

await p.click('[data-retirar]');
ok((await texto(p, '[data-conteo-pestana="postulaciones"]')) === '3', 'retirar postulación');
await p.click('#avisos button:has-text("Deshacer")');
ok((await texto(p, '[data-conteo-pestana="postulaciones"]')) === '4', 'deshacer retiro');

await p.click('[data-ir-pagos]');
ok(await p.locator('#op-panel-pagos').isVisible(), '"Ver pagos" cambia de pestaña');
ok((await texto(p, '[data-resumen-pagos]')).includes('1.000.000'), 'resumen: $1.000.000 recibido y por recibir');
await p.screenshot({ path: `${dir}-pagos.png`, fullPage: true });

await p.focus('#op-tab-pagos');
await p.keyboard.press('ArrowLeft');
ok(await p.evaluate(() => document.activeElement.id) === 'op-tab-postulaciones', 'flechas del teclado mueven las pestañas');

await p.reload();
await p.waitForTimeout(300);
ok(await p.locator('#op-panel-postulaciones').isVisible(), 'recuerda la pestaña al recargar');
ok((await texto(p, '[data-conteo-pestana="postulaciones"]')) === '4', 'persisten las postulaciones');

p = await nueva(390, 844);
await p.goto(base + '#artista-oportunidades');
await p.waitForTimeout(300);
await p.screenshot({ path: `${dir}-cel.png` });
await p.click('[data-postular]');
await p.waitForTimeout(200);
await p.screenshot({ path: `${dir}-cel-dialogo.png` });

await navegador.close();
console.log(`\n${fallas} fallas`);
console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores de JS');
