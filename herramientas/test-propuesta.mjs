import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { execSync } from 'node:child_process';

const base = 'http://localhost:8765/';
const dir = '/home/claude/shots/c10';
const navegador = await chromium.launch();
const errores = [];
let fallas = 0;
const ok = (cond, msg) => { if (!cond) fallas++; console.log((cond ? 'OK   ' : 'FALLA ') + msg); };
const nueva = async (ancho, alto) => {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !m.text().includes('fonts') && errores.push(m.text()));
  return p;
};
const texto = (p, sel) => p.locator(sel).first().textContent();
const ir = async (p, ruta) => { await p.goto(base + '#' + ruta); await p.waitForTimeout(250); };

let p = await nueva(1440, 900);
await ir(p, 'artista-herramientas');
ok(await p.locator('nav[aria-label="Herramientas"] a[aria-current="page"]:has-text("Calculadora")').isVisible(), 'Herramientas muestra la subnavegación con Calculadora activa');
await p.click('nav[aria-label="Herramientas"] a:has-text("Propuesta con IA")');
await p.waitForTimeout(250);
ok((await texto(p, 'main h1')) === 'Propuesta con IA', 'abre la propuesta');
ok(await p.locator('nav a[aria-current="page"]:has-text("Herramientas")').first().isVisible(), 'el menú sigue marcando Herramientas');
ok((await texto(p, '[data-zona-borrador]')).includes('Generar propuesta'), 'estado vacío explica qué hacer');
ok((await texto(p, '#form-propuesta')).includes('Modo demostración'), 'avisa que es modo demostración');

await p.click('#form-propuesta button[type="submit"]');
ok(await p.locator('#pr-cliente-error').isVisible(), 'sin cliente no genera');
await p.fill('#pr-cliente', 'Textiles La Montaña S.A.S.');
await p.selectOption('#pr-servicio', 'o2');
ok((await p.inputValue('#pr-precio')) === '1.800.000', 'elegir servicio carga su precio');
await p.selectOption('#pr-evento', 'sede');
await p.click('label:has(input[value="formal"])');
await p.click('#form-propuesta button[type="submit"]');
ok((await texto(p, '[data-estado-borrador]')).includes('Generando'), 'muestra "Generando…"');
await p.waitForSelector('#pr-texto');
const v1 = (await p.inputValue('#pr-texto')).replace(/\u00a0/g, ' ');
ok(v1.startsWith('Propuesta para Textiles La Montaña S.A.S.') && v1.includes('desde $ 1.800.000') && v1.includes('50 %'), 'borrador con cliente, precio "desde" y pago 50/50');
await p.screenshot({ path: `${dir}-borrador.png`, fullPage: true });

await p.fill('#pr-texto', v1 + '\n\nPD: incluyo boceto previo sin costo.');
await p.reload();
await p.waitForTimeout(300);
ok((await p.inputValue('#pr-texto')).includes('PD: incluyo boceto'), 'la edición se guarda y sobrevive a recargar');
ok((await p.inputValue('#pr-cliente')) === 'Textiles La Montaña S.A.S.', 'los datos del formulario se recuerdan');

await p.click('[data-regenerar]');
await p.waitForSelector('#pr-texto');
await p.waitForTimeout(100);
const v2 = await p.inputValue('#pr-texto');
ok(v2 !== v1 && (await texto(p, '[data-estado-borrador]')).includes('Versión 2'), 'regenerar crea la versión 2 con otra redacción');
await p.click('[data-anterior]');
ok((await p.inputValue('#pr-texto')).includes('PD: incluyo boceto'), 'versión anterior recupera la editada');
await p.click('#avisos button:has-text("Deshacer")');
ok((await p.inputValue('#pr-texto')) === v2, 'deshacer vuelve a la versión 2');

await p.click('[data-copiar]');
await p.waitForTimeout(150);
ok((await p.evaluate(() => navigator.clipboard.readText())) === v2, 'copiar pone el texto en el portapapeles');

const [descarga] = await Promise.all([p.waitForEvent('download'), p.click('[data-pdf]')]);
await descarga.saveAs(`${dir}-propuesta.pdf`);
const pdf = execSync(`pdftotext -layout ${dir}-propuesta.pdf -`).toString();
ok(descarga.suggestedFilename() === 'propuesta-textiles-la-monta-a-s-a-s-.pdf' || descarga.suggestedFilename().startsWith('propuesta-textiles'), 'nombre del PDF con el cliente');
ok(pdf.includes('Propuesta para Textiles La Montaña') && pdf.includes('1.800.000'), 'PDF válido con el contenido');

// Desde la calculadora, con tarifa
p = await nueva(1440, 900);
await ir(p, 'artista-herramientas');
await p.click('[data-accion="artista-propuesta"]');
await p.waitForTimeout(300);
ok(p.url().endsWith('#artista-propuesta'), '"Crear propuesta con IA" lleva a la propuesta');
ok((await p.inputValue('#pr-servicio')) === 'tarifa' && (await p.inputValue('#pr-precio')) === '415.000', 'precarga la tarifa calculada');
await p.fill('#pr-cliente', 'Logística Andina');
await p.selectOption('#pr-evento', 'fin-de-ano');
await p.click('#form-propuesta button[type="submit"]');
await p.waitForSelector('#pr-texto');
ok((await p.inputValue('#pr-texto')).includes('8 horas'), 'con la tarifa, detalla las horas de la calculadora');

p = await nueva(390, 844);
await ir(p, 'artista-propuesta');
await p.screenshot({ path: `${dir}-cel.png`, fullPage: true });

await navegador.close();
console.log(`\n${fallas} fallas`);
console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores de JS');
