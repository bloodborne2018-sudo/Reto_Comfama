# ELPAUER Conecta

Plataforma web que conecta a los artistas formados en Comfama con las empresas afiliadas que necesitan talento para sus eventos de bienestar, con tarifa justa, póliza por evento y una sola factura.

Proyecto del **Equipo 7** para el **Reto 4 de Comfama: Ecosistema de impulso para artistas independientes**.

## Contribuidores

| Integrante | Rol en el proyecto | Responsabilidades clave y aporte al producto |
| :--- | :--- | :--- |
| Ronald Sneyder Hernández Gomez | Líder Técnico / Arquitectura de Software & IA | Encargado de la arquitectura web (stack HTML, CSS, JS, Vite/Astro y Tailwind CSS), el prototipado funcional en Streamlit y la integración de lógica e inteligencia artificial para el asistente ELPAUER Manager. |
| María José Laverde Mahecha | Desarrolladora Front-End | Responsable de la implementación de las interfaces web responsivas con Tailwind CSS, la programación de la Calculadora de Tarifas Justas y los flujos interactivos del catálogo B2B y ARL exprés. |
| Juan Pablo Botero Toro | Líder de Diseño UX/UI e Investigación de Usuarios | Encargado del mapeo de empatía (Personas, Customer Journey Maps y Storyboards), la arquitectura de información centrada en los artistas de Comfama y las pruebas de usabilidad de la plataforma. |
| Simón Urrego Montoya | Líder de Estrategia, Negocio y Alianzas B2B | Responsable de la estructuración del Modelo de Negocio Canvas, el análisis normativo (seguridad social, IBC y SIMUS) y la propuesta de articulación comercial con las empresas afiliadas a Comfama. |

## El reto

> ¿Cómo podríamos generar un ecosistema de impulso para artistas independientes (cantantes, bailarines, pintores)?

## El problema

Comfama forma y da visibilidad a muchos artistas: en 2025 llegó a 9 millones de personas en cultura y trabajó con más de 1.000 aliados, con programas como ELPAUER y Niveles de Niveles. El problema aparece **después** de la formación. Cuando termina el ciclo, el artista vuelve solo a un mercado fragmentado. Ese "valle de la muerte" tiene cinco caras:

1. **Egreso sin demanda.** La formación no se traduce en canales comerciales permanentes. En Medellín, 7 de cada 10 músicos independientes necesitan otros oficios para subsistir, y los artistas plásticos acumulan obra frente a galerías que cobran entre el 30 % y el 60 % de comisión.
2. **Un comprador natural desaprovechado.** Comfama tiene 127.000 empleadores afiliados que necesitan bienestar laboral, eventos e intervenciones artísticas, pero no hay un puente ágil entre ese mercado y el talento que la propia Caja forma.
3. **Barreras de formalización.** El artista pierde contratos por no tener facturación electrónica, por no saber fijar una tarifa rentable o por no poder cotizar un mes completo de seguridad social (con el salario mínimo de 2026, $1.750.905, solo salud y pensión suman $499.008 al mes, sin ARL) para un evento de un día. A su vez, las empresas evitan contratar independientes por miedo a la subordinación laboral o a la falta de ARL.
4. **Desigualdad entre disciplinas.** Música y artes escénicas tienen tarimas y festivales; las artes plásticas no tienen formatos corporativos estándar como el alquiler de obra o el muralismo institucional.
5. **Sin seguimiento después de la formación.** El artista vuelve a cargar solo con la gestión comercial, legal y financiera, y se diluye la inversión formativa de Comfama.

## La solución

ELPAUER Conecta es una extensión digital del ecosistema ELPAUER de Comfama: un *marketplace* B2B con herramientas de autogestión y formalización. La plataforma cambia según quién entra:

- **Artista:** muestra su trabajo en una vitrina para empresas, se postula a convocatorias, calcula su tarifa justa, arma propuestas comerciales y se protege con una póliza por evento.
- **Empresa afiliada:** explora un catálogo de artistas verificados por disciplina, publica convocatorias con presupuesto definido, cotiza y contrata todo con una sola factura.
- **Curador Comfama:** mide el impacto de los programas (artistas activos, contratos, cobertura, retorno) y hace seguimiento a cada egresado.

La idea central es **sostenibilidad sobre caridad**: el artista genera ingresos propios a partir de la demanda real de las empresas, en lugar de depender de subsidios.

### Historias de usuario

| HU | Rol | Qué resuelve | Módulo |
| :--- | :--- | :--- | :--- |
| HU-01 | Curador Comfama | Monitorear artistas activos, contratos cerrados y formalización para medir el retorno social y laboral | Panel de impacto y seguimiento de egresados |
| HU-02 | Empresa afiliada | Explorar portafolios verificados y publicar requerimientos con tarifas estándar | Catálogo, cotización y convocatorias |
| HU-03 | Artista egresado | Exhibir servicios u obras sin intermediarios costosos | Vitrina y oportunidades |
| HU-04 | Artista y comunidad | Calcular precios justos y generar propuestas comerciales rápidas | Calculadora de tarifa justa y propuesta con IA (ELPAUER Manager) |
| HU-05 | Artista o empresa | Proteger a cada persona en un evento puntual sin pagar cotizaciones mensuales completas | Pólizas por evento |

### ¿Qué la hace distinta?

- **Oferta curada más demanda cautiva.** Los artistas ya pasaron por la formación de Comfama, lo que da confianza a las áreas de Gestión Humana de las empresas afiliadas.
- **Resuelve el cuello de botella legal.** Cobertura por evento, contrato simple, pago 50 % al confirmar y 50 % al terminar, y factura única para la empresa.
- **Autogestión asistida.** La calculadora evita que el artista regale su trabajo, y el asistente ELPAUER Manager redacta propuestas comerciales.
- **Inclusión multidisciplinar.** Música, danza y artes plásticas en el mismo catálogo.
- **Sin infraestructura nueva.** Aprovecha los parques, salas y sedes que Comfama ya tiene, con un producto digital ligero.

### Mercado objetivo (Medellín y Valle de Aburrá)

1. **Primario:** artistas egresados o en formación de Comfama (oferta).
2. **Secundario:** empresas afiliadas a Comfama, a través de Gestión Humana, Bienestar y Mercadeo (demanda que paga).
3. **Terciario:** artistas independientes externos. Pueden usar desde ya las herramientas abiertas, como la calculadora de tarifas, y más adelante entrar al catálogo por homologación.

## Estado del prototipo

Este repositorio es la versión web del prototipo, que antes se validó en Streamlit. Todos los datos que aparecen (artistas, empresas, contratos, porcentajes y retorno) son **datos de ejemplo**.

- **Stack:** HTML, JavaScript (módulos ES), [Vite](https://vite.dev) y [Tailwind CSS](https://tailwindcss.com) v4. Navegación por hash, sin framework.
- **Propuesta con IA:** por defecto se genera con plantillas. El modo IA usa la función serverless [`api/propuesta.js`](api/propuesta.js) en Vercel y se activa con las variables `ANTHROPIC_API_KEY` y `VITE_PROPUESTA_IA=si`.

### Estructura

```
api/            Función serverless para la propuesta con IA (Vercel)
herramientas/   Scripts de prueba por vista y utilidades
src/
  assets/       Fotos de la portada
  data/         Datos de ejemplo y catálogos
  layout/       Marco público y marco por rol
  logic/        Cálculos y reglas de negocio (tarifa, pólizas, propuesta…)
  ui/           Componentes reutilizables
  views/        Una vista por ventana de la plataforma
  main.js       Registro de rutas
  router.js     Enrutador por hash
TRASPASO.md     Documento de traspaso técnico detallado
```

### Cómo correrlo

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run build    # compila a dist/
```

Para probar la propuesta con IA en local, usa `vercel dev` en lugar de `npm run dev`, porque la función de `api/` solo corre en el entorno de Vercel.

## Referencias principales

- Cambio (2026) y Valora Analitik (2026): cifras de impacto y aliados de Comfama en 2025.
- OCX Project (2026). *¿De qué vive un artista independiente en Medellín?*
- Publimetro (2025): salario mínimo 2026 y aportes de independientes.
- Hidalgo Villota y Meneses Linares (2025). *La calidad del trabajo artístico y cultural en Colombia*. Cuadernos de Economía, 44(96).

La lista completa de referencias está en el documento de la Entrega 2 del Equipo 7.
