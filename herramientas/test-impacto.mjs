import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';

const base = 'http://localhost:8765/';
const dir = '/home/claude/shots/c11';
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
const ir = async (p, ruta) => { await p.goto(base + '#' + ruta); await p.waitForTimeout(250); };
const enDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

let p = await nueva(1440, 900);
await ir(p, 'inicio');
await p.click('a[href="#curador-impacto"]');
await p.waitForTimeout(250);
ok((await texto(p, 'main h1')) === 'Resumen de impacto', 'entra como curador al resumen');
ok(await p.locator('[data-indicadores] article').count() === 4, '4 indicadores');
ok((await texto(p, '[data-valor="contratos"]')) === '40', 'contratos en 6 meses = 40');
ok((await texto(p, '[data-valor="activos"]')) === '15', 'activos = 15');
ok((await texto(p, '[data-indicadores]')).includes('de 22 egresados'), 'muestra el total de egresados');
ok((await texto(p, '[data-cambio="pctPoliza"]')).includes('+13 pts'), 'variación de póliza en puntos (+13)');
ok(await p.locator('[data-grafica] [role="img"] > div').count() === 6, 'gráfica con 6 meses');
ok((await p.locator('[data-grafica] [role="img"]').getAttribute('aria-label')).startsWith('Contratos por mes:'), 'gráfica con descripción accesible');
await p.screenshot({ path: `${dir}-resumen.png`, fullPage: true });

await p.selectOption('#imp-meses', '12');
ok(await p.locator('[data-grafica] [role="img"] > div').count() === 12, 'periodo de 12 meses cambia la gráfica');
await p.selectOption('#imp-disciplina', 'danza');
const activosDanza = Number(await texto(p, '[data-valor="activos"]'));
ok(activosDanza > 0 && activosDanza < 15, `filtro de danza reduce los activos (${activosDanza})`);
await p.selectOption('#imp-cohorte', '2025');
ok((await texto(p, '[data-indicadores]')).includes('de 3 egresados'), 'cohorte 2025 de danza = 3 egresados');
await p.reload();
await p.waitForTimeout(250);
ok((await p.inputValue('#imp-cohorte')) === '2025' && (await p.inputValue('#imp-meses')) === '12', 'los filtros se recuerdan');
await p.click('#imp-limpiar');
ok((await texto(p, '[data-valor="contratos"]')) === '40', 'limpiar vuelve a 6 meses y todos');

await p.click('[data-ayuda="imp-ayuda-retorno"]');
ok(await p.locator('#imp-ayuda-retorno').isVisible(), 'ayuda ⓘ explica el retorno');

// La demo alimenta los indicadores: la empresa confirma una factura con Teo
await ir(p, 'empresa-catalogo');
await p.click('[data-abrir-artista="teo-cardenas"]');
await p.click('#panel-artista [data-cotizar="t1"]');
await p.keyboard.press('Escape');
await ir(p, 'empresa-cotizacion');
await p.fill('#ev-nombre', 'Cierre de año');
await p.fill('#ev-fecha', enDias(15));
await p.click('#confirmar');
await p.click('[data-confirmar-final]');
await ir(p, 'curador-impacto');
ok((await texto(p, '[data-valor="contratos"]')) === '41', 'una factura confirmada suma un contrato (41)');

await p.click('[data-ir-seguimiento="poliza"]');
await p.waitForTimeout(250);
ok(p.url().endsWith('#curador-seguimiento') && (await texto(p, '[data-enfoque]')).includes('Contratos con póliza') && (await p.inputValue('#seg-meses')) === '6', '"Ver detalle" abre el seguimiento con el enfoque y los filtros');

p = await nueva(390, 844);
await ir(p, 'curador-impacto');
await p.screenshot({ path: `${dir}-cel.png`, fullPage: true });

await navegador.close();
console.log(`\n${fallas} fallas`);
console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores de JS');
