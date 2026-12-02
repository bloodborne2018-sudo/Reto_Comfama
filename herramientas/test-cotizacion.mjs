import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { execSync } from 'node:child_process';

const base = 'http://localhost:8765/';
const dir = '/home/claude/shots/c7';
const navegador = await chromium.launch();
const errores = [];
let fallas = 0;
const ok = (cond, msg) => { if (!cond) fallas++; console.log((cond ? 'OK   ' : 'FALLA ') + msg); };
const nueva = async (ancho, alto) => {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, acceptDownloads: true });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !m.text().includes('fonts') && errores.push(m.text()));
  return p;
};
const texto = (p, sel) => p.locator(sel).first().textContent();
const enDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

let p = await nueva(1440, 900);
await p.goto(base + '#empresa-cotizacion');
await p.waitForTimeout(300);
ok(await p.locator('[data-vacia]').isVisible(), 'cotización vacía muestra estado vacío con enlace al catálogo');

await p.goto(base + '#empresa-catalogo');
await p.waitForTimeout(200);
for (const [artista, oferta] of [['teo-cardenas', 't1'], ['valentina-arango', 'v1'], ['sara-londono', 's1']]) {
  await p.click(`[data-abrir-artista="${artista}"]`);
  await p.click(`#panel-artista [data-cotizar="${oferta}"]`);
  await p.keyboard.press('Escape');
}
await p.click('nav a[href="#empresa-cotizacion"]');
await p.waitForTimeout(300);
ok(await p.locator('[data-lista-items] > li').count() === 3, 'llegan los 3 servicios del catálogo');
ok((await texto(p, '[data-resumen]')).includes('2.483.700') === false, 'el total depende de personas (aún 1)');
ok((await texto(p, '[data-resumen]')).includes('$ 2.476.600') || (await texto(p, '[data-resumen]')).includes('2.476.600'), 'total inicial $2.476.600');
ok((await texto(p, '[data-lista-items]')).includes('No aplica: es entrega de obra'), 'la venta de obra no lleva póliza');
await p.click('[data-ajustar="valentina-arango:v1"][data-campo="personas"][data-delta="1"]');
ok((await texto(p, '[data-resumen]')).includes('2.483.700'), 'subir personas recalcula el total ($2.483.700)');
await p.screenshot({ path: `${dir}-cotizacion.png`, fullPage: true });

await p.click('[data-quitar="sara-londono:s1"]');
ok(await p.locator('[data-lista-items] > li').count() === 2, 'quitar servicio');
ok((await texto(p, '[data-contador-menu="empresa-cotizacion"]')) === '2', 'el menú se actualiza a 2');
await p.click('#avisos button:has-text("Deshacer")');
ok(await p.locator('[data-lista-items] > li').count() === 3, 'deshacer devuelve el servicio');

await p.click('#confirmar');
ok(await p.locator('#ev-nombre-error').isVisible() && await p.locator('#ev-fecha-error').isVisible(), 'sin datos del evento no deja confirmar');
await p.fill('#ev-nombre', 'Fiesta de fin de año');
await p.fill('#ev-fecha', enDias(-2));
await p.locator('#ev-fecha').blur();
ok((await texto(p, '#ev-fecha-error')).includes('hoy o después'), 'no acepta fechas pasadas');
await p.fill('#ev-fecha', enDias(17));
await p.click('#confirmar');
ok(await p.locator('#dialogo-confirmar[open]').isVisible(), 'abre la confirmación');
ok((await texto(p, '#dialogo-confirmar')).includes('1.241.850'), 'la confirmación muestra el anticipo de hoy');
await p.screenshot({ path: `${dir}-confirmar.png` });
await p.click('[data-confirmar-final]');
await p.waitForTimeout(200);
ok(await p.locator('#cot-panel-facturas').isVisible(), 'pasa a la pestaña Facturas');
ok((await texto(p, '[data-lista-facturas]')).includes('ELP-'), 'factura numerada');
ok((await texto(p, '[data-lista-facturas]')).includes('Anticipo pendiente'), 'estado: anticipo pendiente');
ok(!(await p.locator('[data-contador-menu="empresa-cotizacion"]').first().isVisible()), 'la cotización queda vacía y el contador se oculta');

const [descarga] = await Promise.all([p.waitForEvent('download'), p.click('[data-pdf]')]);
const ruta = `${dir}-factura.pdf`;
await descarga.saveAs(ruta);
const contenido = execSync(`pdftotext -layout ${ruta} -`).toString();
ok(descarga.suggestedFilename().startsWith('ELP-') && contenido.includes('Pre-factura consolidada') && contenido.includes('Valentina Arango') && contenido.includes('2.483.700'), 'PDF válido con artistas y total');

await p.click('[data-simular][data-parte="anticipo"]');
ok((await texto(p, '[data-lista-facturas]')).includes('Anticipo pagado'), 'simular anticipo');
await p.click('[data-simular][data-parte="saldo"]');
ok((await texto(p, '[data-lista-facturas] summary')).includes('Pagada'), 'simular saldo deja la factura pagada');
await p.screenshot({ path: `${dir}-factura.png`, fullPage: true });

await p.reload();
await p.waitForTimeout(300);
ok(await p.locator('#cot-panel-facturas').isVisible() && (await texto(p, '[data-conteo-pestana="facturas"]')) === '1', 'persisten facturas y pestaña');
const guardada = await p.evaluate(() => JSON.parse(localStorage.getItem('elpauer.contrataciones'))[0]);
ok(guardada.items.length === 3 && guardada.totales.total === 2483700 && guardada.empresa === 'Textiles La Montaña S.A.S.', 'contratación guardada para el curador');

p = await nueva(390, 844);
await p.goto(base + '#empresa-catalogo');
await p.click('[data-abrir-artista="teo-cardenas"]');
await p.click('#panel-artista [data-cotizar="t1"]');
await p.keyboard.press('Escape');
await p.goto(base + '#empresa-cotizacion');
await p.waitForTimeout(300);
await p.screenshot({ path: `${dir}-cel.png`, fullPage: true });

await navegador.close();
console.log(`\n${fallas} fallas`);
console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores de JS');
