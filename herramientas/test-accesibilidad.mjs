import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const rutas = ['inicio','calculadora','artista-herramientas','artista-vitrina','artista-oportunidades','artista-propuesta','artista-polizas','empresa-catalogo','empresa-convocatorias','empresa-cotizacion','empresa-polizas','curador-impacto','curador-seguimiento','curador-desconocida'];
const b = await chromium.launch(); let total = 0;
for (const [ancho, alto] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: ancho, height: alto } });
  for (const r of rutas) {
    await p.goto('http://localhost:8765/#' + r); await p.waitForTimeout(200);
    const fallas = await p.evaluate(() => {
      const f = []; const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
      const nombre = (e) => (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') && document.getElementById(e.getAttribute('aria-labelledby'))?.textContent || e.textContent || e.getAttribute('title') || '').trim();
      const ids = {}; document.querySelectorAll('[id]').forEach((e) => { ids[e.id] = (ids[e.id] || 0) + 1; });
      Object.entries(ids).filter(([, n]) => n > 1).forEach(([id]) => f.push('id repetido: ' + id));
      const h1 = [...document.querySelectorAll('h1')].filter(vis).length; if (h1 !== 1) f.push('h1 visibles: ' + h1);
      document.querySelectorAll('button, a[href], [role=tab]').forEach((e) => { if (vis(e) && !nombre(e)) f.push('sin nombre: ' + e.outerHTML.slice(0, 90)); });
      document.querySelectorAll('input:not([type=hidden]), select, textarea').forEach((e) => {
        if (!vis(e) && e.type !== 'radio' && e.type !== 'checkbox' && e.type !== 'file') return;
        const ok = e.labels?.length || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.closest('label');
        if (!ok) f.push('campo sin etiqueta: ' + (e.id || e.name || e.outerHTML.slice(0, 80)));
      });
      document.querySelectorAll('img').forEach((e) => { if (!e.hasAttribute('alt')) f.push('img sin alt'); });
      document.querySelectorAll('button, a[href], input[type=checkbox], input[type=radio], select').forEach((e) => {
        if (!vis(e)) return; const r = e.getBoundingClientRect(); const obj = e.closest('label') || e;
        const ro = obj.getBoundingClientRect(); if (Math.max(r.height, ro.height) < 32 && !e.closest('p')) f.push('objetivo pequeño (' + Math.round(Math.max(r.height, ro.height)) + 'px): ' + nombre(e).slice(0, 40));
      });
      return [...new Set(f)];
    });
    total += fallas.length; if (fallas.length) console.log(`${ancho} ${r}:\n  ` + fallas.join('\n  '));
  }
  await p.close();
}
console.log(total ? `${total} hallazgos` : 'sin hallazgos de accesibilidad'); await b.close();
