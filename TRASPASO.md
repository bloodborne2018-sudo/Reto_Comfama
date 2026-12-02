# ELPAUER Conecta: documento de traspaso

Este documento sirve para que otra persona u otra IA continúe el prototipo justo donde quedó. Léelo completo antes de tocar el código.

**Estado:** las 12 ventanas están terminadas (sesión 2, ciclo 12). El prototipo cubre las 5 historias de usuario de punta a punta; lo que sigue son mejoras (sección 8)., más el marco de la app por rol. Todo probado en Chrome, en escritorio y en celular.

---

## 1. Contexto del proyecto

- **Reto:** Reto 4 de Comfama, "Ecosistema de impulso para artistas independientes", Equipo 7. Integrantes: Juan Pablo Botero Toro (UX/UI), Ronald Sneyder Hernández Gómez (líder técnico), María José Laverde Mahecha (front-end) y Simón Urrego Montoya (negocio y normativa).
- **Problema:** existe una desconexión entre la formación que da Comfama (ELPAUER) y la inserción comercial real de los artistas que egresan.
  - **P1.** Los artistas egresan sin demanda.
  - **P2.** No se aprovechan las 127.000 empresas afiliadas como compradoras.
  - **P3.** Hay barreras de formalización: facturación, tarifas y seguridad social.
  - **P4.** Las disciplinas no tienen las mismas oportunidades; las artes plásticas quedan relegadas.
  - **P5.** No hay seguimiento después de la formación.
- **Producto:** plataforma web con tres roles: Artista, Empresa afiliada y Curador Comfama.
- **Las 5 historias de usuario:**

| HU | Rol | Qué resuelve | Ventanas |
|---|---|---|---|
| HU-01 | Curador | Medir artistas activos, contratos y formalización | V1.1, V1.2 |
| HU-02 | Empresa | Explorar portafolios verificados, publicar convocatorias y contratar | V2.1, V2.2, V2.3 |
| HU-03 | Artista egresado | Vitrina sin intermediarios y postulaciones | V3.1, V3.2 |
| HU-04 | Artista y comunidad | Calculadora de tarifa justa y propuestas con IA | V4.1, V4.2 |
| HU-05 | Artista o empresa | Póliza por evento | V5.1, V5.2 |

- **Datos de la entrega que usa el código:**
  - Salario mínimo 2026: $1.750.905.
  - Aporte mínimo de salud más pensión: $499.008 (28,5 % del salario mínimo).
  - El independiente cotiza sobre un IBC del 40 % de lo que gana.
  - Tasas de ARL: del 0,522 % al 6,96 %.
  - Galerías: cobran comisiones del 30 % al 60 %.
- **Personas de la entrega:**
  - Teo, músico.
  - Valentina, bailarina.
  - Alejo, pintor. Es el artista de ejemplo de la demo.
  - Claudia, de Gestión Humana. Es la usuaria de ejemplo del rol empresa.
  - Samuel, curador. Es el usuario de ejemplo del rol curador.

---

## 2. Cómo correrlo

```bash
npm install
npm run dev      # servidor de desarrollo (Vite)
npm run build    # versión final en dist/
```

- No hay backend. Todo se guarda en el `localStorage` del navegador, con claves que empiezan por `elpauer.`.
- Para volver a los datos de ejemplo, borra esas claves desde las herramientas del navegador, en Application → Local Storage.
- La ruta vive en el hash: `#inicio`, `#calculadora`, `#artista-vitrina`, etc.
- **IA real para la propuesta (opcional):** desplegar en Vercel y, en Settings → Environment Variables, crear `ANTHROPIC_API_KEY` (la clave, solo en el servidor) y `VITE_PROPUESTA_IA` = `si`; volver a desplegar. Sin eso, la propuesta usa la plantilla. Nunca poner la clave en el código del navegador.

**Claves de `localStorage` en uso:**

| Clave | Qué guarda |
|---|---|
| `elpauer.calculadora` | Respuestas de la calculadora |
| `elpauer.tarifa` | Última tarifa enviada a la vitrina: `{ total, desglose, entradas, fecha, usada?, descartada? }` |
| `elpauer.vitrina` | Perfil del artista (ver `data/artista-demo.js`) |
| `elpauer.postulaciones` | Postulaciones del artista |
| `elpauer.convocatorias` | Todas las convocatorias (ejemplo + publicadas por la empresa, con `adjudicada` cuando se elige); si no existe, se usan las de ejemplo |
| `elpauer.convocatoria.borrador`, `elpauer.convocatorias.pestana` | Borrador de la convocatoria en curso y pestaña abierta |
| `elpauer.polizas` | Pólizas del artista: `{ id, numero, codigo, titular, evento { nombre, cliente, fecha, dias, municipio }, nivel, actividad, personas [{ nombre, documento }], pagador, postulacionId?, fechaSolicitud }` |
| `elpauer.impacto.filtros`, `elpauer.seguimiento.desde` | Filtros del resumen de impacto y enfoque con el que se abre el seguimiento |
| `elpauer.propuesta` | Datos del formulario de la propuesta y hasta 5 versiones del borrador |
| `elpauer.poliza.desde`, `elpauer.polizas.pestana` | Postulación desde la que se pidió la póliza (se borra al leerla) y pestaña abierta |
| `elpauer.oportunidades.pestana` | Última pestaña abierta en Oportunidades |
| `elpauer.cotizacion` | Ítems de la cotización: `{ clave, artista, oferta, personas, dias }` |
| `elpauer.catalogo.filtros` | Últimos filtros del catálogo |
| `elpauer.contrataciones` | Facturas confirmadas: `{ id, numero, fechaEmision, empresa, contacto, evento, items (con valores), totales, pagos }`. Las usará el curador |
| `elpauer.cotizacion.evento`, `elpauer.cotizacion.pestana` | Borrador de datos del evento y pestaña abierta |

---

## 3. Decisiones ya tomadas (no reabrir sin consultar al equipo)

1. **Stack:** Vite, JavaScript puro (sin React) y Tailwind CSS v4 con el plugin `@tailwindcss/vite`.
   - Se descartó React porque el equipo no lo conoce y es una demo. Más adelante se podría migrar.
2. **Colores de Comfama:** el magenta `#db0061` es el color de tema de comfama.com y es el único confirmado. El resto de la paleta se derivó de él.
   - Si consiguen el manual de marca, solo hay que cambiar el bloque `@theme` en `src/styles.css`.
   - Tipografía provisional: Inter.
3. **Iconos:** son los trazos de Lucide (licencia ISC) dibujados directamente en `src/ui/icons.js`, sin instalar la librería.
4. **Router por hash propio** (`src/router.js`). Cada ventana es un objeto "vista".
5. **ARL → póliza por evento.** Se presenta como una póliza de corta duración, porque así funciona en Colombia.
   - En la demo el valor es simulado: tasa ARL del nivel × (salario mínimo ÷ 30) × 5 de recargo, con un mínimo de $5.000 por persona y día.
   - Simón debe validar la fórmula.
6. **Factura única (construida en la V2.3).** Se decidió así:
   - Construir la opción A: una pre-factura consolidada en PDF, generada en el navegador y marcada como prototipo.
   - Contarla con la narrativa de la opción B: Comfama o un operador factura una sola vez y reparte a cada artista.
   - Plan B si los jurados preguntan por la parte legal (opción C): un paquete de cuentas de cobro y soportes, porque muchos artistas no están obligados a facturar.
   - Facturación electrónica real por API (Alegra, Siigo) queda solo como hoja de ruta.
7. **Pago dividido:** 50 % de anticipo y 50 % al terminar el evento (`PORCENTAJE_ANTICIPO` en `logic/oportunidades.js`).
8. **Artista de ejemplo:** Alejo Restrepo, pintor y muralista. Se eligió para mostrar la inclusión de las artes plásticas (P4).
9. **Fechas de ejemplo relativas a hoy** (`enDias(n)`), para que la demo no aparezca vencida el día de la presentación.
10. **Botón "Ya tengo cuenta / Ingresar":** hoy lleva a una ventana provisional. El usuario no ha decidido si se simula un ingreso o se quita el botón.

---

## 4. Reglas de trabajo que pidió el usuario (obligatorias)

1. **Trabajar por ciclos, una ventana por ciclo.** Primero se termina esa pieza y luego se encaja en el esquema global.
2. **Releer todo lo anterior antes de cada pieza** y construirla pensando en lo que ya existe y en lo que vendrá. El objetivo es no inventar cosas a mitad del código.
3. **Al terminar cada pieza:** mostrarla (vista previa), explicarla por chat y esperar el visto bueno.
4. **Aunque haya visto bueno, revisar la pieza otra vez** al empezar el ciclo siguiente.
5. **Código sin emojis.** Usar iconos reales o dejar el espacio marcado para que el equipo de diseño lo resuelva.
6. **Comentarios mínimos:**
   - Un título al inicio de cada funcionalidad: `// ==== Nombre ====`.
   - Una explicación corta de cada ventana, de 2 a 4 líneas.
   - Marcas de inicio y fin (`// ==== Fin ... ====`) y separadores `// ---- Parte ----` dentro de los archivos largos.
   - No explicar función por función.
7. **No hacer documentación salvo que se pida.** Este archivo es la excepción, porque se pidió para el traspaso.
8. **Cuidar el gasto de tokens:** respuestas directas y nada de entregables no pedidos.
9. **Diseño:**
   - Minimalista, estético y entendible a la vista.
   - No sobrecargar una ventana. Una ventana por HU y, si la HU tiene mucha información, dividirla en dos o más.
   - Símbolos típicos y reconocibles.
   - **Las heurísticas de Nielsen son el santo grial de la UX.**
10. Las respuestas al usuario van en español.

---

## 5. Heurísticas (códigos usados en las especificaciones)

| Código | Heurística | Cómo se aplica en el prototipo |
|---|---|---|
| H1 | Visibilidad del estado | "Paso X de N", contadores, estados con icono y color, "Cambios guardados", menú activo |
| H2 | Lenguaje del usuario | "¿Cuántas horas ensayas?" en vez de jerga, desglose explicado |
| H3 | Control y libertad | Atrás o volver a cualquier paso, Cancelar, "Deshacer" tras eliminar, "Volver al ejemplo" |
| H4 | Consistencia | Mismos componentes, colores de estado y nombres en todas partes (`data/roles.js`) |
| H5 | Prevención de errores | Validación, límites, avisos ámbar (precio bajo, sin póliza, sobre el presupuesto) |
| H6 | Reconocer antes que recordar | Datos precargados, vista previa "Ver como empresa", secciones del rol visibles |
| H7 | Flexibilidad | Botones −/+, valores sugeridos, filtros, flechas en las pestañas, accesos directos |
| H8 | Minimalismo | Un botón primario por ventana, secciones plegables, una tarea por pantalla |
| H9 | Recuperarse de errores | Mensajes que dicen qué hacer; motivo del rechazo y qué mejorar |
| H10 | Ayuda | Botones ⓘ con explicaciones de una línea; diálogo "¿Cómo funciona?" |

---

## 6. Arquitectura

```
index.html                 Fuentes, CSS y main.js
src/
  styles.css               Tailwind y tokens de color (@theme)
  main.js                  Registra cada vista con su ruta y arranca el router
  router.js                Lee el hash, pinta la vista, cambia el título y enfoca el h1; llama desmontar() al salir
  layout/
    comun.js               Saltar al contenido, diálogo de ayuda, zona de avisos, dialogo() genérico, montarComun()
    public-layout.js       Marco sin rol (inicio, calculadora abierta, provisionales)
    app-layout.js          Marco con rol: encabezado con chip del rol, menú lateral (escritorio) e inferior (celular)
  data/
    roles.js               ROLES (usuario de ejemplo + menú de cada rol), rolDeRuta(), seccionDeRuta()
    catalogos.js           DISCIPLINAS, TIPOS_OFERTA (con unidad de precio), ESTADOS_POSTULACION
    artista-demo.js        Perfil de ejemplo de Alejo
    convocatorias-demo.js  CONVOCATORIAS_DEMO, POSTULACIONES_DEMO (fechas relativas)
  logic/                   Reglas sin interfaz (reutilizables y fáciles de probar)
    parametros.js          Salario mínimo, aportes, niveles de riesgo I-V, actividades, valorPolizaPersonaDia()
    tarifa.js              calcularTarifa(entradas), ENTRADAS_EJEMPLO
    vitrina.js             cargarPerfil(), progresoVitrina(), seccionCompleta(), tipoEnlace(), nuevoId()
    catalogo.js            cargarArtistas(), filtrarArtistas(), precioDesde(), cotización (cargar, guardar, alternar)
    factura.js             calcularItem(), calcularTotales(), crearContratacion(), estadoPago(), bloquesPdfFactura()
    convocatorias.js       convocatoriasDe(), estadoConvocatoria(), publicarConvocatoria(), postulantesDe(), marcarVista(), adjudicar(), rangoReferencia()
    impacto.js             cargarEgresados(), calcularIndicadores(), variacion(), estadoEgresado(), datosEgresado()
    propuesta.js           generarPorPlantilla(), generarPropuesta(), serviciosDisponibles(), iaConectada()
    polizas.js             cargarPolizas(), estadoPoliza(), valorPoliza(), eventosElegidos(), crearPoliza(), polizasDeEmpresa(), bloquesPdfCertificado()
    oportunidades.js       cargarConvocatorias(), cargarPostulaciones(), abiertas(), encajaConPerfil(),
                           avisosPostulacion(), pagosDe(), diasHasta(), hoyIso()
    formato.js             pesos(), miles(), porcentaje(), fecha(), leerNumero()
    almacen.js             leer(clave, porDefecto), guardar(clave, valor) -> true/false, borrar()
  ui/                      Componentes reutilizables (devuelven HTML en texto + función montar)
    icons.js               icono(nombre, clases)
    campos.js              campoNumero, campoPesos, campoTexto (texto/url), montarCampos, validarCampos, ...
    ayuda.js               botonAyuda(id, etiqueta), notaAyuda(id, texto), montarAyudas(raiz)
    pasos.js               indicadorPasos(pasos), actualizarIndicador(raiz, actual, completos)
    pestanas.js            pestanas(grupo, etiqueta, items, activa), montarPestanas(...) -> irA(id), actualizarConteo()
    aviso.js               mostrarAviso({ mensaje, tipo, accion: { texto, alHacer }, duracion })
    perfil-artista.js      detalleArtista(perfil, { acciones, accionOferta }), textoPrecio(), selloVerificado(), iniciales()
    pdf.js                 crearPdf(bloques) -> Blob, descargarArchivo(blob, nombre)
    convocatoria.js        tarjetaConvocatoria(c, { perfil, postulado, vistaPrevia })
    subnav.js              subnavHerramientas(rutaActual)
  views/
    inicio.js              V0
    calculadora.js         V4.1 (vistaCalculadora pública y vistaHerramientasArtista dentro del rol)
    vitrina.js             V3.1
    oportunidades.js       V3.2
    proximamente.js        Provisional para rutas sin ventana (en el marco del rol si la ruta lo tiene)
api/propuesta.js           Función serverless de Vercel para la propuesta con IA
herramientas/              Scripts de vista previa y pruebas (ver sección 10)
```

### Contrato de una vista

```js
export const vistaX = {
  titulo: 'Nombre para la pestaña del navegador',
  render: () => layoutApp('rol', 'ruta-actual', contenidoHtml),   // o layoutPublico(html)
  montar: (raiz) => { montarLayoutApp(raiz); /* eventos de la ventana */ },
  desmontar: () => { /* opcional: desconectar observadores o temporizadores */ },
};
// En main.js:  registrar('ruta-actual', vistaX);
```

### Rutas

| Ruta | Estado |
|---|---|
| `inicio`, `calculadora` | Hechas (marco público) |
| `artista-vitrina`, `artista-oportunidades`, `artista-herramientas` | Hechas |
| `artista-polizas`, `empresa-polizas` | Hechas |
| `artista-propuesta` | Hecha |
| `empresa-catalogo`, `empresa-cotizacion`, `empresa-convocatorias` | Hechas |
| `curador-impacto` | Hecha |
| `curador-seguimiento` | Hecha |
| `ingresar` | Provisional (decisión 10). Cualquier otra ruta desconocida muestra "No encontramos esta página" |

### Firmas útiles

- `campoNumero({ id, etiqueta, valor, min, max, unidad, ayuda, descripcion })`: botones −/+ y validación al escribir.
- `campoPesos({ id, etiqueta, valor, min, max, ayuda, descripcion, sugerencias: [n, ...] })`: separador de miles al salir del campo.
- `campoTexto({ id, etiqueta, valor, min, max, multilinea, tipo: 'texto'|'url', placeholder, ayuda, descripcion, validarAlSalir })`: valida al salir, con contador si es multilínea.
- `mostrarErrorCampo(input, mensaje)`: para validaciones propias, como "el cierre debe ser antes del evento".
- `montarCampos(contenedor, (id, valor, valido) => {})`. `validarCampos(contenedor)` devuelve true/false y enfoca el primer campo con error.
- Diálogos: `dialogo({ id, titulo, contenido, ancho, pie })`. Se abre con un botón `data-abrir-dialogo="id"` o con `showModal()`. Se cierra con cualquier `[data-cerrar-dialogo]`, con Escape o con clic afuera.
- Iconos disponibles: conecta, paleta, edificio, grafica, calculadora, flechaDerecha, flechaIzquierda, ayuda, cerrar, info, mas, menos, check, alerta, reiniciar, tiempo, billetera, personas, escudo, chispas, tienda, apreton, buscar, megafono, recibo, lista, ojo, musica, danza, video, camara, globo, imagen, imagenMas, papelera, lapiz, abajo, verificado, cambiar, ubicacion, calendario, enviar, circuloCheck, circuloX, bombillo, reloj.

---

## 7. Sistema visual

- **Tokens** (clases de Tailwind):

| Uso | Clases |
|---|---|
| Marca | `marca` #db0061, `marca-oscuro` #a8004a, `marca-suave` #fde8f0, `marca-claro` #f5a6c6 |
| Textos y fondos | `tinta` (texto principal), `texto` (secundario), `tenue` (apoyo), `fondo` #f7f6f4, `superficie` blanco, `borde`, `neutro` |
| Estados | `exito` verde, `alerta` ámbar, `error` rojo; siempre con icono y texto, nunca solo color |

- **Patrones de interfaz:**
  - Tarjeta: `rounded-2xl border border-borde bg-superficie p-5 sm:p-6`.
  - Botón primario: `min-h-11 rounded-lg bg-marca px-5 font-semibold text-white hover:bg-marca-oscuro`.
  - Botón secundario: `min-h-11 rounded-lg border border-borde px-4 font-semibold hover:border-marca hover:text-marca`.
  - Chip de opción: radio `peer sr-only` con un span `peer-checked:bg-marca-suave peer-checked:text-marca`.
  - Etiqueta de estado: `rounded-full px-2.5 py-1 text-[13px] font-semibold` con un fondo `/10` del color del estado.
- **Tamaños:** títulos de ventana `text-3xl sm:text-4xl`; cuerpo de 15 a 16 px; nada por debajo de 13 px, salvo las etiquetas del menú inferior (12 px).
- **Accesibilidad:**
  - Áreas táctiles de 44 px o más.
  - Foco visible en magenta.
  - `aria-label` en los botones que solo tienen icono.
  - `aria-current` en el menú activo.
  - Pestañas con `role="tab"`.
  - Se respeta `prefers-reduced-motion`.
- **Celular primero:** en celular el menú pasa a una barra inferior fija. Las ventanas usan `max-w-4xl` o `max-w-6xl` y se prueban a 390 px de ancho.

---

## 8. Estado de las ventanas

### Hechas

| Ventana | Qué hace |
|---|---|
| **V0 Inicio** | Frase de valor, 3 tarjetas de rol (salen de `ROLES`), acceso a la calculadora sin registro y diálogo "¿Cómo funciona?" |
| **Marco de la app** | Encabezado con chip del rol (vuelve al inicio para cambiar de rol), menú lateral e inferior, provisional dentro del rol |
| **V4.1 Calculadora** | 3 pasos (tiempo, gastos, equipo y riesgo) y resultado en vivo con barra y desglose (trabajo, gastos, seguridad social 11,4 %, póliza, margen); aviso si el valor por hora queda bajo el mínimo (~$9.727); guarda la tarifa para la vitrina |
| **V3.1 Mi vitrina** | Progreso con 5 requisitos, secciones plegables (Sobre mí, Portafolio con enlaces y hasta 6 fotos reducidas, Servicios y obras en 5 tipos), deshacer, "Ver como empresa" y aviso de tarifa calculada |
| **V3.2 Oportunidades** | Pestañas Convocatorias (filtro "para mi disciplina", "Encaja con tu perfil", días al cierre), postulación en diálogo con avisos ámbar, Mis postulaciones (estados, avance, motivo y mejora, retirar) y Pagos 50/50 |
| **V2.1 Catálogo** | Búsqueda sin tildes, chips de disciplina, filtros de presupuesto, modalidad y tipo de evento (en celular tras "Más filtros"), tarjetas con "Desde $X" y "Con póliza", panel lateral con `detalleArtista(..., { accionOferta })` y "Agregar a cotización" con deshacer; contador en el menú (`contador()` en `roles.js` + `actualizarContadorMenu()`); la cotización se guarda en `elpauer.cotizacion` con copia de artista y oferta (`logic/catalogo.js`) |
| **V2.3 Cotización y factura** | Pestañas "Cotización actual" y "Facturas". Cada ítem con personas/días (no aplica en venta o alquiler de obra), desglose honorarios + póliza (nivel por disciplina, mural = V) + transporte y montaje (8 % evento, 5 % obra, en `parametros.js`); datos del evento con campo de fecha (tipo `fecha` en `campoTexto`); resumen 50/50; diálogo de confirmación; la contratación se guarda en `elpauer.contrataciones` (`logic/factura.js`) con número `ELP-año-0001`, pre-factura en pantalla y PDF (`ui/pdf.js`, generador propio sin librerías), línea de tiempo y botones de simulación de pagos |
| **V2.2 Convocatorias de empresa** | Pestañas "Mis convocatorias" y "Publicar nueva". Estados abierta, en evaluación (cierre pasado) y adjudicada. Postulados = los de ejemplo (`POSTULANTES_DEMO`) + la postulación real del artista de la vitrina. Al abrir una convocatoria, la postulación del artista pasa a "vista"; al elegir, el elegido queda "elegido" y los demás reciben un motivo de `MOTIVOS_DESCARTE` con su consejo; el elegido se lleva a la cotización. Publicar en 4 pasos con borrador automático (descartar con deshacer), validación de cierre antes del evento, rango de referencia de precios del catálogo y vista previa con la misma tarjeta que ve el artista (`ui/convocatoria.js`). Lógica en `logic/convocatorias.js` |
| **V5.1 y V5.2 Pólizas** | Artista (`artista-polizas`): pestañas "Mis pólizas" (vigente, próxima o vencida según fechas; documentos enmascarados; certificado PDF con código de verificación) y "Solicitar póliza" en 4 pasos: evento (puede elegir uno donde lo eligieron, que llena los datos) y riesgo; personas con documento (tipo `documento` en `campoTexto`) y EPS activa obligatoria; quién paga (`PAGADORES_POLIZA`) con valor en vivo; resumen con "Editar" por sección. Desde Oportunidades, "Póliza del evento" abre la solicitud con el evento o avisa si ya existe. Empresa (`empresa-polizas`): pólizas derivadas de sus facturas + las que los artistas le asignan como cliente. Lógica en `logic/polizas.js`. El certificado usa código de verificación en vez de QR (ver siguientes pasos) |
| **V4.2 Propuesta con IA** | Ruta `artista-propuesta`, con subnavegación "Calculadora / Propuesta con IA" dentro de Herramientas (`ui/subnav.js`). Formulario precargado (cliente, tipo de evento, servicio de la vitrina o tarifa calculada, precio, tono). Borrador editable con "Generando…", hasta 5 versiones, regenerar (otra redacción), versión anterior con deshacer, copiar y PDF. Sin IA conectada usa una plantilla con variantes por tono (`logic/propuesta.js`) y lo dice en pantalla. Con IA: `api/propuesta.js` (función de Vercel) llama al modelo con la clave del servidor; si falla, ofrece reintentar o usar la plantilla |
| **V1.1 Resumen de impacto** | Ruta `curador-impacto`. Filtros de periodo (3, 6 o 12 meses), cohorte y disciplina, recordados. 4 indicadores con ⓘ y variación frente al periodo anterior (en puntos para el % con póliza): artistas activos, contratos cerrados, % con póliza y retorno estimado. Gráfica de barras HTML de contratos por mes con descripción accesible y el mes en curso resaltado. Datos: `data/egresados-demo.js` (22 egresados, historial de 24 meses con semilla fija) + lo que pasa en la demo (facturas y adjudicaciones), calculados en `logic/impacto.js`. "Ver detalle" guarda `elpauer.seguimiento.desde` = `{ enfoque: activo|contratos|poliza|ingresos, meses, cohorte, disciplina }` para la V1.2 |
| **V1.2 Seguimiento** | Ruta `curador-seguimiento`. Tabla de 22 egresados (contratos, con póliza "x de y" en ámbar si es menos de la mitad, ingresos, último contrato, estado). Estados en `ESTADOS_EGRESADO`: "Vendiendo" (contrato en los últimos 90 días), "Sin contratos en 90 días" y "Póliza vencida", con conteo en cada filtro. Búsqueda sin tildes, orden por columna con `aria-sort`, filtros compartidos con la V1.1 (`elpauer.impacto.filtros`), exportar CSV (BOM y `;` para Excel). En celular, tarjetas y filtros detrás de "Más filtros". Llegando desde un indicador: "activos" muestra los mismos que cuenta el indicador (al menos un contrato en el periodo), "póliza" ordena de menor a mayor, "ingresos" ordena por ingresos; con "Volver al resumen" y "Ver todos" |

### Siguientes pasos sugeridos (fuera de las 12 ventanas)

1. **IA real en la propuesta:** desplegar en Vercel con `ANTHROPIC_API_KEY` y `VITE_PROPUESTA_IA=si` (sección 2) y probarla con datos reales.
2. **QR en el certificado de póliza:** hoy lleva un código de verificación. Hace falta una librería de QR o una página de verificación.
3. **Cuentas y backend:** decidir qué hace "Ya tengo cuenta" (decisión 10). Para pasar de demo a producto, reemplazar `localStorage` por una base de datos con usuarios y roles. Toda la lectura y escritura ya pasa por las funciones `cargar...` y `guardar...` de `logic/`, que son el único lugar que habría que cambiar.
4. **Pagos del lado del artista desde las facturas:** hoy la factura de la empresa alimenta el panel del curador, pero no crea pagos en "Oportunidades → Pagos" del artista. Solo las convocatorias adjudicadas lo hacen.
5. **Notificaciones:** avisar al artista cuando lo eligen o cuando su postulación es vista. Hoy se ve al entrar a Oportunidades.
6. **Límite de uso de la IA:** `api/propuesta.js` ya acepta solo tonos conocidos y datos cortos, pero cualquiera con la URL podría llamarla. Antes de abrirlo al público, agregar un límite de solicitudes por usuario.
7. **Pruebas portables:** ajustar las rutas de `herramientas/test-*.mjs` o pasarlas a `@playwright/test` con `npm run dev`.

## 9. Trampas conocidas (lecciones aprendidas)

1. **No usar enlaces `#algo` para moverse dentro de una página.** El router los toma como rutas. Usar botones con `scrollIntoView()` o `focus()`. El "Saltar al contenido" ya está resuelto en `comun.js`.
2. **Los eventos van en elementos de la vista, nunca en `#app` ni en `document`.** `#app` sobrevive entre ventanas y los detectores se acumulan.
3. **Escribir las clases de Tailwind completas y literales.** El escáner no ve clases armadas por partes, como `'bg-' + color`. Las variantes de estado se guardan como texto completo, como en `ESTADOS_POSTULACION`.
4. **Para agregar iconos usar `node herramientas/agregar-icono.mjs nombre '<path .../>'`.** Editar `icons.js` a mano hizo perder una comilla tres veces y dejó la página en blanco. Correr `node --check` sobre los archivos antes de probar.
5. **El atributo `hidden` le gana a `flex`** gracias al preflight de Tailwind v4. Se puede usar `hidden` en elementos con clases de display.
6. **Todo texto escrito por el usuario se pinta con `escapar()`** (en `ui/campos.js`).
7. **Validación:** números y pesos se validan al escribir; los textos, al salir del campo. Los avisos no bloquean; los errores sí.
8. **Avisos con un diálogo modal abierto:** `mostrarAviso()` los pone dentro del `[data-avisos]` del diálogo, porque el resto de la página no recibe clics.
9. **Selects con opciones largas:** ponerles `w-full min-w-0` (y `min-w-0` al contenedor de la grilla), o desbordan la pantalla en celular. `herramientas/test-ancho.mjs` revisa todas las rutas a 390 px.
10. **Fotos:** se reducen a 1000 px en JPEG y se guardan en `localStorage`, que tiene un límite de unos 5 MB. `guardar()` devuelve `false` si no hay espacio, y la vitrina ya maneja ese caso.
11. **Un mismo número, una misma definición:** si un indicador lleva a una lista, la lista debe mostrar exactamente lo que el indicador cuenta. Por eso "Artistas activos" (contrato en el periodo) y el estado "Vendiendo" (contrato en 90 días) tienen nombres distintos.
12. **Filtros en celular:** van detrás de un botón ("Filtros" o "Más filtros") con una insignia que cuenta los filtros activos. Así se hizo en catálogo, impacto y seguimiento.
13. **Pestañas en celular:** si no caben, se desplazan y el borde se desvanece para avisar que hay más (`ui/pestanas.js`). No poner más de tres pestañas por ventana.

---

## 10. Cómo se probó (y cómo seguir probando)

- **Carpeta `herramientas/`:**
  - `build-preview.mjs` compila Tailwind con su API (`compile`) y arma una vista previa estática. Se hizo así porque en el entorno de trabajo no había red para `npm install`.
  - `test-*.mjs` son pruebas de interacción con Playwright, 226 en total: calculadora (15), vitrina (30), oportunidades (24), catálogo (23), cotización y factura (22), convocatorias (28), pólizas (29), propuesta (20), impacto (16) y seguimiento (19). Varias cruzan roles: el artista se postula, la empresa elige, el curador ve el cambio.
  - `test-ancho.mjs` revisa que ninguna de las 13 rutas se desborde a 390 px.
  - `test-accesibilidad.mjs` revisa en las 13 rutas (escritorio y celular): ids repetidos, un solo `h1`, botones y campos sin nombre y objetivos táctiles pequeños. Dos avisos son esperados: el enlace "Saltar al contenido" (oculto hasta usar el teclado) y el campo de archivo de la vitrina (oculto; lo abre su botón).
  - `agregar-icono.mjs` agrega iconos a `icons.js` sin riesgo de romper el archivo.
  - Las rutas internas de los scripts (`/opt/npm-tools/...`, `/home/claude/...`) son del entorno donde se crearon. Hay que ajustarlas, o instalar `playwright` y usar `npm run dev`.
- **Procedimiento en cada ciclo:**
  1. `node --check` a cada archivo.
  2. Pruebas de la ventana nueva y de regresión de las anteriores.
  3. Capturas a 1440 px y 390 px, revisadas a ojo, y `test-ancho.mjs`.
  4. Corregir y publicar.

---

## 11. Pendientes por validar con el equipo

- **Simón:**
  - La fórmula de la póliza simulada.
  - La relación actividad → nivel de riesgo (por ejemplo, mural en altura = V).
  - Las 180 horas al mes (jornada de 42 h) para el valor por hora de referencia.
  - El 11,4 % de seguridad social.
- **Diseño:**
  - Colores secundarios y tipografía oficiales de Comfama.
  - Fotos reales de ejemplo para los artistas del catálogo (hoy muestran el icono de su disciplina).
- **Datos de ejemplo:** los egresados, convocatorias y artistas son inventados. Si el equipo consigue datos reales de cohortes de ELPAUER, solo hay que reemplazar los archivos de `data/`.
- **Decisión 10:** qué hacer con "Ya tengo cuenta".

---

## 12. Instrucción sugerida para quien continúe (persona o IA)

> Lee `TRASPASO.md` completo y luego todo el código en `src/`. Las 12 ventanas están hechas; continúa con el siguiente paso de la sección 8 que pida el equipo, siguiendo las reglas de la sección 4: un ciclo por ventana, reutilizar los componentes de `ui/` y la lógica de `logic/`, aplicar las heurísticas de la sección 5, sin emojis en el código y con comentarios mínimos. Al terminar cada cambio, muéstralo, explícalo y espera el visto bueno antes de seguir; corre todas las pruebas de `herramientas/` para no romper lo que ya funciona. Responde en español.
