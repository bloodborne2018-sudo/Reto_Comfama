import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';

const base = 'http://localhost:8765/';
const dir = '/home/claude/shots/c3';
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
await p.goto(base);
await p.click('a[href="#artista-vitrina"]');
await p.waitForTimeout(300);
ok(await p.locator('nav a[aria-current="page"]:has-text("Mi vitrina")').first().isVisible(), 'menú lateral marca "Mi vitrina"');
ok((await texto(p, '[data-porcentaje]')) === '80 %', 'progreso inicial 80 %');
ok((await texto(p, '[data-siguiente-paso]')).includes('fotos'), 'siguiente paso: subir fotos');
ok(await p.locator('#sec-portafolio[open]').count() === 1, 'abre la sección con pendientes');
await p.screenshot({ path: `${dir}-inicio.png`, fullPage: true });

await p.click('[data-ir-pendiente]');
ok(await p.evaluate(() => document.activeElement.id) === 'v-foto', 'ir al pendiente enfoca "Agregar foto"');
await p.setInputFiles('#v-archivo-foto', ['/home/claude/testdata/obra1.jpg', '/home/claude/testdata/obra2.jpg', '/home/claude/testdata/texto.txt']);
await p.waitForTimeout(800);
ok(await p.locator('[data-lista-fotos] img').count() === 2, 'sube 2 fotos y rechaza el .txt');
ok((await texto(p, '#avisos')).includes('no es JPG'), 'aviso de archivo no válido');
ok((await texto(p, '[data-porcentaje]')) === '100 %', 'progreso llega a 100 %');
ok((await texto(p, '[data-siguiente-paso]')).includes('completa'), 'mensaje de vitrina completa');
const tamFoto = await p.evaluate(() => JSON.parse(localStorage.getItem('elpauer.vitrina')).fotos[0].src.length);
ok(tamFoto < 200000, `foto reducida (${Math.round(tamFoto / 1024)} KB en base64)`);
await p.fill('[data-titulo-foto]', 'Barrio adentro I');

await p.fill('#v-enlace', 'hola');
await p.click('#form-enlace button[type="submit"]');
ok(await p.locator('#v-enlace-error').isVisible(), 'enlace inválido muestra error');
await p.fill('#v-enlace', 'https://open.spotify.com/artist/ejemplo');
ok(!(await p.locator('#v-enlace-error').isVisible()), 'el error se limpia al corregir');
await p.click('#form-enlace button[type="submit"]');
ok((await texto(p, '[data-lista-enlaces]')).includes('Spotify'), 'enlace reconocido como Spotify');
await p.click('[data-quitar-enlace]');
ok(!(await texto(p, '[data-lista-enlaces]')).includes('Instagram'), 'quita enlace');
await p.click('#avisos button:has-text("Deshacer")');
ok((await texto(p, '[data-lista-enlaces]')).includes('Instagram'), 'deshacer restaura el enlace');
await p.screenshot({ path: `${dir}-portafolio.png`, fullPage: true });

await p.click('#sec-ofertas summary');
await p.click('#v-nueva-oferta');
await p.click('#form-oferta button[type="submit"]');
ok(await p.locator('#o-nombre-error').isVisible() && await p.locator('#o-precio-error').isVisible(), 'oferta vacía muestra errores');
await p.selectOption('#o-tipo', 'alquiler');
await p.fill('#o-nombre', 'Alquiler de obra para oficinas');
await p.fill('#o-precio', '350000');
await p.screenshot({ path: `${dir}-form-oferta.png` });
await p.click('#form-oferta button[type="submit"]');
ok((await texto(p, '[data-lista-ofertas]')).includes('350.000 al mes'), 'oferta de alquiler publicada "al mes"');
await p.click('[data-editar-oferta]');
ok((await p.inputValue('#o-precio')) === '2.400.000', 'editar carga los datos');
await p.click('[data-cancelar-oferta]');
const antes = await p.locator('[data-lista-ofertas] li').count();
await p.click('[data-quitar-oferta]');
await p.click('#avisos button:has-text("Deshacer")');
ok(await p.locator('[data-lista-ofertas] li').count() === antes, 'eliminar y deshacer oferta');

await p.click('#sec-sobre-mi summary');
await p.fill('#v-descripcion', 'Muy corto');
ok(!(await p.locator('#v-descripcion-error').isVisible()), 'no regaña mientras escribe');
await p.locator('#v-descripcion').blur();
ok(await p.locator('#v-descripcion-error').isVisible(), 'error al salir del campo');
ok((await texto(p, '[data-porcentaje]')) === '80 %', 'progreso baja a 80 %');

await p.click('#ver-como-empresa');
ok(await p.locator('#dialogo-vista-previa[open] h3:has-text("Alejo Restrepo")').isVisible(), 'vista como empresa muestra el perfil');
await p.screenshot({ path: `${dir}-vista-previa.png` });
await p.keyboard.press('Escape');

await p.reload();
await p.waitForTimeout(300);
ok((await p.inputValue('#v-descripcion')) === 'Muy corto', 'persisten los cambios al recargar');

await p.click('nav a[href="#artista-herramientas"]');
await p.waitForTimeout(300);
ok(await p.locator('nav a[aria-current="page"]:has-text("Herramientas")').first().isVisible(), 'calculadora dentro del rol');
await p.click('[data-accion="artista-vitrina"]');
await p.waitForTimeout(300);
ok((await texto(p, '[data-banner-tarifa]')).includes('415.000'), 'aviso de tarifa en la vitrina');
await p.click('[data-crear-con-tarifa]');
ok((await p.inputValue('#o-precio')) === '415.000', 'crear servicio con la tarifa la precarga');

await p.goto(base + '#curador-desconocida');
await p.waitForTimeout(200);
ok((await texto(p, 'main h1')).includes('No encontramos esta página') && (await texto(p, 'header')).includes('Curador'), 'dirección inexistente dentro del rol');
ok(await p.locator('main a:has-text("Ir a impacto")').isVisible(), 'provisional ofrece ir a la primera sección del rol');

await p.goto(base + '#empresa-catalogo');
await p.waitForTimeout(200);
ok((await texto(p, 'header')).includes('Empresa'), 'encabezado muestra rol empresa');

// Celular
p = await nueva(390, 844);
await p.goto(base + '#artista-vitrina');
await p.waitForTimeout(300);
await p.screenshot({ path: `${dir}-cel.png` });
await p.screenshot({ path: `${dir}-cel-completo.png`, fullPage: true });
await p.goto(base + '#artista-herramientas');
await p.waitForTimeout(300);
await p.screenshot({ path: `${dir}-cel-herramientas.png` });

await navegador.close();
console.log(`\n${fallas} fallas`);
console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores de JS');
