import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const rutas = ['inicio','calculadora','artista-vitrina','artista-oportunidades','artista-herramientas','artista-propuesta','artista-polizas','empresa-catalogo','empresa-convocatorias','empresa-cotizacion','empresa-polizas','curador-impacto','curador-seguimiento'];
for (const r of rutas) { await p.goto('http://localhost:8765/#' + r); await p.waitForTimeout(200); const w = await p.evaluate(() => document.documentElement.scrollWidth); console.log((w > 390 ? 'DESBORDA ' : 'ok       ') + r + ' ' + w); }
await b.close();
