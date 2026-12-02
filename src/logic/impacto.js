// ==== Indicadores de impacto (HU-01) ====
// Junta el historial de ejemplo con lo que ocurre en la demo (facturas confirmadas por
// la empresa y postulaciones donde eligieron al artista) y calcula los indicadores del
// periodo frente al periodo anterior. Lo usan el resumen (V1.1) y el seguimiento (V1.2).

import { egresadosDemo } from '../data/egresados-demo.js';
import { cargarContrataciones } from './factura.js';
import { cargarPostulaciones, diasHasta } from './oportunidades.js';
import { cargarPolizas, estadoPoliza } from './polizas.js';
import { hoyIso } from './formato.js';

export const PERIODOS = [3, 6, 12];
export const COHORTES = ['2023', '2024', '2025'];
export const FILTROS_IMPACTO = { meses: 6, cohorte: '', disciplina: '' };
export const filtrosActivos = (f) => Object.keys(FILTROS_IMPACTO).filter((k) => f[k] !== FILTROS_IMPACTO[k]).length;
const DIAS_INACTIVO = 90;

const mesIso = (iso) => iso.slice(0, 7);
function inicioDeHaceMeses(meses) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - meses + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

export function cargarEgresados() {
  const egresados = egresadosDemo();
  const porId = new Map(egresados.map((e) => [e.id, e]));
  const sumar = (id, contrato) => porId.get(id)?.contratos.push({ ...contrato, enVivo: true });

  cargarContrataciones().forEach((c) => c.items.forEach((i) =>
    sumar(i.artista.id, { fecha: c.fechaEmision, monto: i.valores.honorarios, conPoliza: i.valores.poliza > 0 })));
  cargarPostulaciones()
    .filter((p) => p.estado === 'elegido' && p.fechaEnvio)
    .forEach((p) => sumar('alejo-restrepo', { fecha: p.pagos?.anticipo?.fecha ?? p.fechaEnvio, monto: p.precio, conPoliza: p.conPoliza }));

  const polizas = cargarPolizas();
  porId.get('alejo-restrepo').polizaVencida = polizas.length > 0 && polizas.every((p) => estadoPoliza(p) === 'vencida');
  return egresados;
}

export const filtrarEgresados = (lista, f) =>
  lista.filter((e) => (!f.cohorte || e.cohorte === f.cohorte) && (!f.disciplina || e.disciplina === f.disciplina));

function resumen(egresados, desde, hasta) {
  const contratos = egresados.flatMap((e) => e.contratos.filter((c) => c.fecha >= desde && c.fecha <= hasta).map((c) => ({ ...c, id: e.id })));
  return {
    activos: new Set(contratos.map((c) => c.id)).size,
    contratos: contratos.length,
    pctPoliza: contratos.length ? Math.round((contratos.filter((c) => c.conPoliza).length / contratos.length) * 100) : 0,
    retorno: contratos.reduce((s, c) => s + c.monto, 0),
  };
}

export function calcularIndicadores(todos, f) {
  const egresados = filtrarEgresados(todos, f);
  const hoy = hoyIso();
  const desde = inicioDeHaceMeses(f.meses);
  const desdeAnterior = inicioDeHaceMeses(f.meses * 2);
  const actual = resumen(egresados, desde, hoy);
  const anterior = resumen(egresados, desdeAnterior, desde.replace(/-01$/, '-00'));

  const porMes = [];
  for (let i = f.meses - 1; i >= 0; i--) {
    const mes = mesIso(inicioDeHaceMeses(i + 1));
    porMes.push({ mes, contratos: egresados.reduce((s, e) => s + e.contratos.filter((c) => mesIso(c.fecha) === mes).length, 0) });
  }
  return { total: egresados.length, actual, anterior, porMes };
}

export function variacion(actual, anterior, enPuntos = false) {
  if (enPuntos) return actual - anterior;
  if (!anterior) return actual ? 100 : 0;
  return Math.round(((actual - anterior) / anterior) * 100);
}

// ---- Por egresado (para el seguimiento) ----
export function estadoEgresado(e) {
  const ultimo = e.contratos.map((c) => c.fecha).sort().at(-1);
  if (e.polizaVencida) return 'poliza-vencida';
  if (!ultimo || -diasHasta(ultimo) > DIAS_INACTIVO) return 'inactivo';
  return 'activo';
}

export function datosEgresado(e, meses) {
  const desde = inicioDeHaceMeses(meses);
  const enPeriodo = e.contratos.filter((c) => c.fecha >= desde);
  return {
    contratos: enPeriodo.length,
    ingresos: enPeriodo.reduce((s, c) => s + c.monto, 0),
    conPoliza: enPeriodo.filter((c) => c.conPoliza).length,
    ultimo: e.contratos.map((c) => c.fecha).sort().at(-1) ?? null,
    estado: estadoEgresado(e),
  };
}
export function csvSeguimiento(filas, nombreEstado) {
  const celda = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const encabezado = ['Artista', 'Disciplina', 'Cohorte', 'Contratos', 'Con póliza', 'Ingresos', 'Último contrato', 'Estado', 'En catálogo'];
  const lineas = filas.map((f) => [f.nombre, f.disciplina, f.cohorte, f.contratos, f.conPoliza, f.ingresos, f.ultimo ?? '', nombreEstado(f.estado), f.enCatalogo ? 'Sí' : 'No']);
  return '\ufeff' + [encabezado, ...lineas].map((l) => l.map(celda).join(';')).join('\r\n');
}
// ==== Fin indicadores de impacto ====
