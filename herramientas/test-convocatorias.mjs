import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';

const base = 'http://localhost:8765/';
const dir = '/home/claude/shots/c8';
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
const enDias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const ir = async (p, ruta) => { await p.goto(base + '#' + ruta); await p.waitForTimeout(250); };

let p = await nueva(1440, 900);

// 1. El artista se postula al mural de Textiles La Montaña (c1)
await ir(p, 'artista-oportunidades');
await p.click('[data-postular="c1"]');
await p.fill('#pp-precio', '2400000');
await p.fill('#pp-mensaje', 'Mural con la historia de la planta.');
await p.click('#form-postular button[type="submit"]');

// 2. La empresa abre sus convocatorias
await ir(p, 'empresa-convocatorias');
ok((await texto(p, 'main h1')) === 'Convocatorias', 'abre Convocatorias de la empresa');
ok((await texto(p, '[data-conteo-pestana="mias"]')) === '2', 'la empresa tiene 2 convocatorias propias');
ok((await texto(p, '[data-conv-detalle="c1"] summary')).includes('3 postulados'), 'c1 tiene 3 postulados (2 de ejemplo + Alejo)');
ok((await texto(p, '[data-conv-detalle="c1"] summary')).includes('Abierta'), 'c1 está abierta');
ok((await texto(p, '[data-conv-detalle="c6"] summary')).includes('En evaluación'), 'c6 está en evaluación (cierre pasado)');
ok((await texto(p, '[data-conv-detalle="c1"]')).includes('Sin póliza'), 'marca a quien va sin póliza');
await p.screenshot({ path: `${dir}-mias.png`, fullPage: true });

// 3. El artista ve que su postulación fue vista
const estadoArtista = () => p.evaluate(() => JSON.parse(localStorage.getItem('elpauer.postulaciones')).find((x) => x.convocatoriaId === 'c1').estado);
ok((await estadoArtista()) === 'vista', 'al abrirla, la postulación del artista pasa a "vista"');

// 4. Ver perfil y elegir a Alejo con motivo "precio"
await p.click('[data-conv-detalle="c1"] [data-ver-perfil="alejo-restrepo"]');
ok(await p.locator('#dialogo-perfil[open]').isVisible(), 'ver perfil del postulado');
await p.keyboard.press('Escape');
await p.click('[data-conv-detalle="c1"] [data-elegir="alejo-restrepo"]');
ok((await texto(p, '#dialogo-elegir')).includes('otros 2 postulados'), 'el diálogo pide motivo para los otros 2');
await p.click('#dialogo-elegir input[value="precio"]');
await p.screenshot({ path: `${dir}-elegir.png` });
await p.click('[data-confirmar-eleccion]');
await p.waitForTimeout(200);
ok((await texto(p, '[data-conv-detalle="c1"] summary')).includes('Adjudicada'), 'c1 queda adjudicada');
ok((await estadoArtista()) === 'elegido', 'el artista queda elegido');

// 5. Llevar a cotización
await p.click('[data-conv-detalle="c1"] [data-llevar="c1"]');
await p.waitForTimeout(250);
ok(p.url().endsWith('#empresa-cotizacion'), 'lleva a la cotización');
ok((await texto(p, '[data-lista-items]')).includes('Mural para la recepción'), 'la cotización tiene el mural adjudicado');
ok((await texto(p, '[data-lista-items]')).includes('2.400.000'), 'con el precio propuesto');

// 6. Lado del artista
await ir(p, 'artista-oportunidades');
await p.click('#op-tab-postulaciones');
ok((await texto(p, '[data-lista-postulaciones]')).includes('Te eligieron'), 'el artista ve "Te eligieron"');
await p.click('#op-tab-convocatorias');
await p.click('label:has(input[value="todas"])');
ok(!(await texto(p, '[data-lista-convocatorias]')).includes('Mural para la recepción'), 'la convocatoria adjudicada ya no aparece abierta');

// 7. Publicar una nueva
await ir(p, 'empresa-convocatorias');
await p.click('#cv-tab-publicar');
await p.click('#form-conv button[type="submit"]');
ok(await p.locator('#cv-disciplina-error').isVisible() && await p.locator('#cv-modalidad-error').isVisible() && await p.locator('#cv-titulo-error').isVisible(), 'paso 1 sin datos muestra errores');
await p.click('label:has(input[name="cv-disciplina"][value="danza"])');
await p.selectOption('#cv-modalidad', 'clase');
await p.selectOption('#cv-evento', 'pausa-activa');
await p.fill('#cv-titulo', 'Taller de danza para el día del bienestar');
await p.reload();
await p.waitForTimeout(250);
ok((await p.inputValue('#cv-titulo')) === 'Taller de danza para el día del bienestar', 'el borrador sobrevive a recargar');
await p.click('#form-conv button[type="submit"]');
await p.fill('#cv-fecha', enDias(30));
await p.fill('#cv-cierre', enDias(40));
await p.fill('#cv-municipio', 'Itagüí');
await p.fill('#cv-descripcion', 'Una sesión de 60 minutos para 80 personas en el auditorio.');
await p.click('#form-conv button[type="submit"]');
ok((await texto(p, '#cv-cierre-error')).includes('antes de la fecha del evento'), 'cierre después del evento no se acepta');
await p.fill('#cv-cierre', enDias(15));
await p.click('#form-conv button[type="submit"]');
ok(await p.locator('[data-paso="2"]').isVisible(), 'pasa al presupuesto');
ok((await texto(p, '[data-referencia]')).includes('380.000'), 'muestra el rango de referencia de danza');
await p.fill('#cv-presupuesto', '200000');
ok((await texto(p, '[data-avisos-presupuesto]')).includes('por debajo'), 'avisa presupuesto bajo');
await p.fill('#cv-presupuesto', '600000');
await p.click('#form-conv button[type="submit"]');
ok((await texto(p, '[data-vista-previa]')).includes('Taller de danza para el día del bienestar'), 'vista previa igual a la del artista');
await p.screenshot({ path: `${dir}-vista-previa.png`, fullPage: true });
await p.click('#form-conv button[type="submit"]');
await p.waitForTimeout(250);
ok(await p.locator('#cv-panel-mias').isVisible() && (await texto(p, '[data-lista-mias] summary')).includes('Taller de danza'), 'publicada y primera en Mis convocatorias');
ok((await texto(p, '[data-conteo-pestana="mias"]')) === '3', 'ahora son 3');

await ir(p, 'artista-oportunidades');
await p.click('#op-tab-convocatorias');
await p.click('label:has(input[value="todas"])');
ok((await texto(p, '[data-lista-convocatorias]')).includes('Taller de danza para el día del bienestar'), 'el artista ve la convocatoria nueva');

// 8. Descartar borrador con deshacer
await ir(p, 'empresa-convocatorias');
await p.click('#cv-tab-publicar');
await p.fill('#cv-titulo', 'Borrador de prueba');
await p.locator('#cv-titulo').blur();
await p.click('#cv-descartar');
ok((await p.inputValue('#cv-titulo')) === '', 'descartar limpia el formulario');
await p.click('#avisos button:has-text("Deshacer")');
ok((await p.inputValue('#cv-titulo')) === 'Borrador de prueba', 'deshacer recupera el borrador');

p = await nueva(390, 844);
await ir(p, 'empresa-convocatorias');
await p.screenshot({ path: `${dir}-cel.png` });
await p.click('#cv-tab-publicar');
await p.screenshot({ path: `${dir}-cel-publicar.png` });

await navegador.close();
console.log(`\n${fallas} fallas`);
console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores de JS');
