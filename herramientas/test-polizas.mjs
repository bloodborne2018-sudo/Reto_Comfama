import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { execSync } from 'node:child_process';

const base = 'http://localhost:8765/';
const dir = '/home/claude/shots/c9';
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
const ir = async (p, ruta) => { await p.goto(base + '#' + ruta); await p.waitForTimeout(250); };
const pdfTexto = async (p, selector, nombre) => {
  const [d] = await Promise.all([p.waitForEvent('download'), p.click(selector)]);
  const ruta = `${dir}-${nombre}.pdf`;
  await d.saveAs(ruta);
  return execSync(`pdftotext -layout ${ruta} -`).toString();
};

let p = await nueva(1440, 900);
await ir(p, 'artista-vitrina');
await p.click('nav a[href="#artista-polizas"]');
await p.waitForTimeout(250);
ok((await texto(p, 'main h1')) === 'Pólizas', 'abre Pólizas desde el menú del artista');
ok(await p.locator('[data-lista-polizas] > li').count() === 2, '2 pólizas de ejemplo');
ok((await texto(p, '[data-lista-polizas] > li')).includes('Próxima'), 'la primera es próxima');
ok((await texto(p, '[data-lista-polizas]')).includes('Vencida'), 'hay una vencida');
ok((await texto(p, '[data-lista-polizas]')).includes('•••• 2345'), 'documentos enmascarados');
const cert = await pdfTexto(p, '[data-certificado="pz1"]', 'certificado');
ok(cert.includes('Certificado de póliza por evento') && cert.includes('K7QD-29XA') && cert.includes('2345') && !cert.includes('1037612345'), 'certificado PDF válido y sin el documento completo');
await p.screenshot({ path: `${dir}-mias.png`, fullPage: true });

// Solicitar
await p.click('#pz-tab-solicitar');
ok((await texto(p, '#pz-panel-solicitar')).includes('Mural institucional para sede administrativa'), 'ofrece el evento donde lo eligieron');
await p.click('#form-poliza button[type="submit"]');
ok(await p.locator('#pz-nombre-error').isVisible() && await p.locator('#pz-fecha-error').isVisible(), 'paso 1 vacío muestra errores');
await p.click('#form-poliza label:has(input[name="pz-evento"][value="p1"])');
ok((await p.inputValue('#pz-nombre')) === 'Mural institucional para sede administrativa', 'elegir el evento llena los datos');
ok((await p.inputValue('#pz-nivel')) === '5', 'un mural sugiere riesgo V');
ok(!(await p.locator('#pz-nombre-error').isVisible()) && !(await p.locator('#pz-fecha-error').isVisible()), 'al llenarse solos se limpian los errores');
await p.click('[data-sumar="pz-dias"]');
await p.fill('#pz-municipio', 'Medellín');
await p.screenshot({ path: `${dir}-paso1.png`, fullPage: true });
await p.click('#form-poliza button[type="submit"]');
ok(await p.locator('[data-paso="1"]').isVisible(), 'pasa a personas');
ok((await p.inputValue('#pz-persona-0')) === 'Alejo Restrepo', 'la primera persona es el artista');
await p.click('#form-poliza button[type="submit"]');
ok(await p.locator('#pz-doc-0-error').isVisible(), 'pide documento');
await p.fill('#pz-doc-0', '1037612345');
await p.click('#pz-agregar-persona');
await p.fill('#pz-persona-1', 'Juliana Mesa');
await p.fill('#pz-doc-1', '12ab345');
ok((await p.inputValue('#pz-doc-1')) === '12345', 'el documento solo acepta números');
await p.click('#form-poliza button[type="submit"]');
ok(await p.locator('#pz-doc-1-error').isVisible(), 'documento corto no pasa');
await p.fill('#pz-doc-1', '1020458876');
await p.click('#form-poliza button[type="submit"]');
ok((await texto(p, '#pz-eps-1-error')).includes('EPS activa'), 'sin EPS no deja avanzar y explica qué hacer');
await p.screenshot({ path: `${dir}-personas.png`, fullPage: true });
await p.check('#pz-eps-1');
await p.click('[data-quitar-persona="1"]');
ok(await p.locator('[data-persona]').count() === 1, 'quitar persona');
await p.click('#avisos button:has-text("Deshacer")');
ok(await p.locator('[data-persona]').count() === 2 && (await p.inputValue('#pz-persona-1')) === 'Juliana Mesa', 'deshacer la devuelve con sus datos');
await p.click('#form-poliza button[type="submit"]');
ok((await texto(p, '[data-valor-poliza]')).includes('81.200'), 'valor: 2 personas × 2 días × riesgo V = $81.200');
await p.click('#form-poliza label:has(input[value="empresa"])');
await p.click('#form-poliza button[type="submit"]');
ok((await texto(p, '[data-resumen-poliza]')).includes('•••• 8876') && (await texto(p, '[data-resumen-poliza]')).includes('La paga la empresa'), 'resumen con documentos enmascarados y pagador');
await p.screenshot({ path: `${dir}-resumen.png`, fullPage: true });
await p.click('[data-ir-paso-resumen="1"]');
ok(await p.locator('[data-paso="1"]').isVisible(), '"Editar" vuelve al paso de personas');
await p.click('#form-poliza button[type="submit"]');
await p.click('#form-poliza button[type="submit"]');
await p.click('#form-poliza button[type="submit"]');
await p.waitForTimeout(250);
ok(await p.locator('#pz-panel-mias').isVisible() && (await texto(p, '[data-conteo-pestana="mias"]')) === '3', 'solicitada: vuelve a Mis pólizas con 3');
ok((await texto(p, '#avisos')).includes('POL-'), 'aviso con el número de la póliza');

// Desde Oportunidades
await ir(p, 'artista-oportunidades');
await p.click('#op-tab-postulaciones');
await p.click('[data-poliza-desde="p1"]');
await p.waitForTimeout(300);
ok(p.url().endsWith('#artista-polizas') && (await texto(p, '#avisos')).includes('Ya tienes la póliza'), '"Póliza del evento" reconoce la póliza existente');

// Empresa
await ir(p, 'empresa-polizas');
ok((await texto(p, 'main h1')) === 'Pólizas de mis eventos', 'vista de la empresa');
ok((await texto(p, '[data-lista-polizas]')).includes('Cuando confirmes una factura'), 'sin facturas: estado vacío con guía');
await ir(p, 'empresa-catalogo');
await p.click('[data-abrir-artista="valentina-arango"]');
await p.click('#panel-artista [data-cotizar="v1"]');
await p.keyboard.press('Escape');
await ir(p, 'empresa-cotizacion');
await p.fill('#ev-nombre', 'Semana del bienestar');
await p.fill('#ev-fecha', enDias(12));
await p.click('#confirmar');
await p.click('[data-confirmar-final]');
await ir(p, 'empresa-polizas');
ok((await texto(p, '[data-lista-polizas]')).includes('Titular: Valentina Arango'), 'la empresa ve la póliza incluida en su factura');
const certEmpresa = await pdfTexto(p, '[data-certificado]', 'certificado-empresa');
ok(certEmpresa.includes('Semana del bienestar') && certEmpresa.includes('Valentina Arango'), 'certificado de la empresa válido');
await p.screenshot({ path: `${dir}-empresa.png`, fullPage: true });

p = await nueva(390, 844);
await ir(p, 'artista-polizas');
await p.screenshot({ path: `${dir}-cel.png` });
await p.click('#pz-tab-solicitar');
await p.screenshot({ path: `${dir}-cel-solicitar.png` });

await navegador.close();
console.log(`\n${fallas} fallas`);
console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores de JS');
