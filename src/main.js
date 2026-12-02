// ==== Punto de entrada ====
// Registra cada ventana con su ruta y arranca el router.
// Al construir una ventana nueva se importa aquí y se registra con su nombre de ruta.

import { registrar, iniciarRouter } from './router.js';
import { vistaInicio } from './views/inicio.js';
import { vistaCalculadora, vistaHerramientasArtista } from './views/calculadora.js';
import { vistaVitrina } from './views/vitrina.js';
import { vistaOportunidades } from './views/oportunidades.js';
import { vistaCatalogo } from './views/catalogo.js';
import { vistaCotizacion } from './views/cotizacion.js';
import { vistaConvocatoriasEmpresa } from './views/convocatorias-empresa.js';
import { vistaPolizasArtista, vistaPolizasEmpresa } from './views/polizas.js';
import { vistaPropuesta } from './views/propuesta.js';
import { vistaImpacto } from './views/impacto.js';
import { vistaSeguimiento } from './views/seguimiento.js';

registrar('inicio', vistaInicio);
registrar('calculadora', vistaCalculadora);
registrar('artista-herramientas', vistaHerramientasArtista);
registrar('artista-vitrina', vistaVitrina);
registrar('artista-oportunidades', vistaOportunidades);
registrar('empresa-catalogo', vistaCatalogo);
registrar('empresa-cotizacion', vistaCotizacion);
registrar('empresa-convocatorias', vistaConvocatoriasEmpresa);
registrar('artista-polizas', vistaPolizasArtista);
registrar('empresa-polizas', vistaPolizasEmpresa);
registrar('artista-propuesta', vistaPropuesta);
registrar('curador-impacto', vistaImpacto);
registrar('curador-seguimiento', vistaSeguimiento);

iniciarRouter(document.getElementById('app'));
// ==== Fin punto de entrada ====
