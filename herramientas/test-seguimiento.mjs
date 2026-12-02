import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const base = 'http://localhost:8765/';
const dir = '/home/claude/shots/c12';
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
const ir = async (p, ruta) => { await p.goto(base + '#' + ruta); await p.waitForTimeout(250); };
const filas = (p) => p.locator('[data-filas] tr').count();
const primera = (p) => texto(p, '[data-filas] tr:first-child td:first-child');

let p = await nueva(1440, 900);
await ir(p, 'curador-impacto');
await p.click('nav a[href="#curador-seguimiento"]');
await p.waitForTimeout(250);
ok((await texto(p, 'main h1')) === 'Seguimiento de egresados', 'abre el seguimiento desde el menú');
ok(await filas(p) === 22 && (await texto(p, '[data-conteo]')).includes('22 de 22'), 'muestra los 22 egresados');
ok((await texto(p, '[data-conteo-estado="activo"]')) === '12' && (await texto(p, '[data-conteo-estado="inactivo"]')) === '8' && (await texto(p, '[data-conteo-estado="poliza-vencida"]')) === '2', 'conteo por estado: 12 activos, 8 sin contratos, 2 póliza vencida');
ok((await p.locator('[data-columna="contratos"]').getAttribute('aria-sort')) === 'descending', 'orden inicial por contratos (accesible con aria-sort)');
await p.screenshot({ path: `${dir}-tabla.png`, fullPage: true });

await p.click('label:has(input[name="seg-estado"][value="inactivo"])');
ok(await filas(p) === 8, 'filtro "Sin contratos en 90 días" = 8');
await p.click('label:has(input[name="seg-estado"][value=""])');
await p.fill('#seg-buscar', 'raiz');
ok(await filas(p) === 1 && (await primera(p)).includes('Colectivo Raíz'), 'búsqueda sin tildes');
await p.fill('#seg-buscar', 'zzz');
ok((await texto(p, '[data-filas]')).includes('Ningún egresado coincide'), 'estado vacío');
await p.fill('#seg-buscar', '');

await p.click('[data-ordenar="nombre"]');
ok((await primera(p)).includes('Valentina Arango'), 'ordenar por artista (Z → A)');
await p.click('[data-ordenar="nombre"]');
ok((await primera(p)).includes('Alejo Restrepo'), 'segundo clic invierte (A → Z)');

await p.selectOption('#seg-disciplina', 'danza');
ok(await filas(p) === 7, 'filtro de danza = 7 egresados');
await ir(p, 'curador-impacto');
ok((await p.inputValue('#imp-disciplina')) === 'danza', 'filtros compartidos con el resumen');
await p.click('#imp-limpiar');

// Llegada desde los indicadores
await p.click('[data-ir-seguimiento="activo"]');
await p.waitForTimeout(250);
ok((await texto(p, '[data-enfoque]')).includes('Artistas activos') && await filas(p) === 15, 'desde "Artistas activos": los mismos 15 del indicador');
await p.click('[data-ver-todos]');
ok(await filas(p) === 22 && !(await texto(p, '[data-enfoque]')), '"Ver todos" quita el enfoque');
await ir(p, 'curador-impacto');
await p.click('[data-ir-seguimiento="poliza"]');
await p.waitForTimeout(250);
const pcts = await p.locator('[data-filas] tr td:nth-child(4)').allTextContents();
const conContratos = pcts.filter((t) => t.includes(' de '));
const porc = conContratos.map((t) => { const [a, b] = t.split(' de ').map(Number); return a / b; });
ok(porc.every((v, i) => i === 0 || v >= porc[i - 1]) && pcts.at(-1).trim() === '—', 'desde "Contratos con póliza": de menor a mayor y sin contratos al final');
await p.screenshot({ path: `${dir}-enfoque.png` });
await ir(p, 'curador-impacto');
await p.click('[data-ir-seguimiento="ingresos"]');
await p.waitForTimeout(250);
ok((await p.locator('[data-columna="ingresos"]').getAttribute('aria-sort')) === 'descending', 'desde "Retorno estimado": ordenado por ingresos');

const [descarga] = await Promise.all([p.waitForEvent('download'), p.click('#seg-exportar')]);
await descarga.saveAs(`${dir}-seguimiento.csv`);
const csv = fs.readFileSync(`${dir}-seguimiento.csv`, 'utf8');
ok(csv.charCodeAt(0) === 0xfeff && csv.includes('"Artista";"Disciplina"') && csv.split('\r\n').length === 23, 'CSV con BOM, punto y coma y 22 filas');

p = await nueva(390, 844);
await ir(p, 'curador-seguimiento');
ok(await p.locator('[data-tarjetas] li').count() === 22 && !(await p.locator('table').isVisible()), 'en celular se ve como tarjetas');
ok(!(await p.locator('#seg-meses').isVisible()), 'en celular los filtros extra empiezan ocultos');
await p.click('#seg-mostrar-filtros');
ok(await p.locator('#seg-meses').isVisible(), '"Más filtros" los muestra');
await p.click('#seg-mostrar-filtros');
await p.screenshot({ path: `${dir}-cel.png` });

await navegador.close();
console.log(`\n${fallas} fallas`);
console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores de JS');
