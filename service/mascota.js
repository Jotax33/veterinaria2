/* Modelo de la mascota: cómo se normaliza, cómo se identifica y cómo se ordenan sus listas. */
import { estado } from './estado.js';
import { formatearFecha, sinAcentos } from './formato.js';

/* Ecografías y radiografías: cada mascota tiene una LISTA de cada una, { fecha, estado: 'Sí' | 'Pendiente', hallazgos }.
   Puede haber varias realizadas, pero solo UNA pendiente a la vez. */
export const CAMPOS_IMAGEN = {
  ecografias: { viejos: ['ecografia', 'fechaEcografia', 'hallazgosEcografia'] },
  radiografias: { viejos: ['radiografia', 'fechaRadiografia', 'hallazgosRadiografia'] }
};

/** Las fichas antiguas guardaban una sola ecografía/radiografía en tres campos sueltos; se pasan a un elemento de la lista. */
function imagenesDesdeAntiguo(m, [vEstado, vFecha, vHallazgos]) {
  const e = m[vEstado];
  if (e === 'Sí') return [{ fecha: m[vFecha] ?? m.fechaIngreso, estado: 'Sí', hallazgos: m[vHallazgos] ?? '' }];
  if (e === 'Pendiente') return [{ fecha: m[vFecha] ?? m.fechaIngreso, estado: 'Pendiente', hallazgos: '' }];
  return [];
}

/** Deja solo la primera pendiente (la más próxima) y conserva todas las realizadas. */
export function unaPendiente(lista) {
  const pendientes = lista.filter((x) => x.estado === 'Pendiente').sort((a, b) => a.fecha - b.fecha);
  return lista.filter((x) => x.estado !== 'Pendiente' || x === pendientes[0]);
}

/**
 * Deja cada mascota con la forma actual. Las mascotas guardadas con versiones anteriores
 * (que tenían un solo "estado de exámenes" sin fecha) se convierten en un registro de exámenes
 * con la fecha de ingreso, así no se pierde nada.
 */
export function normalizarMascota(m) {
  if (!Array.isArray(m.examenes)) {
    const estado = m.estadoExamenes;
    const detalle = (m.examenesPorTomar || '').trim();
    m.examenes = estado && estado !== 'No' && detalle
      ? [{ fecha: m.fechaIngreso, estado, detalle }] : [];
  }
  delete m.estadoExamenes;
  delete m.examenesPorTomar;
  for (const [campo, { viejos }] of Object.entries(CAMPOS_IMAGEN)) {
    if (!Array.isArray(m[campo])) {
      m[campo] = imagenesDesdeAntiguo(m, viejos);
      // Marca (que no se guarda ni se copia) para saber que en la nube esta mascota todavía tiene el formato antiguo
      if (!m._legado) Object.defineProperty(m, '_legado', { value: {}, enumerable: false, writable: true, configurable: true });
      m._legado[campo] = true;
    }
    viejos.forEach((k) => delete m[k]);
  }
  if (!Array.isArray(m.clinicos)) m.clinicos = [];
  if (!Array.isArray(m.hematocritos)) m.hematocritos = [];
  if (!Array.isArray(m.hospitalizaciones)) m.hospitalizaciones = [];
  if (!Array.isArray(m.medicamentos)) m.medicamentos = [];
  if (!Array.isArray(m.comentariosMedico)) m.comentariosMedico = [];
  m.clinicos.forEach((c) => { if (c.creado == null) c.creado = c.fecha; });
  if (m.peso === undefined) m.peso = null;
  // Última vez que se editó la FICHA (no cuenta agregar clínicos ni exámenes). Sirve para saber qué datos son más nuevos al importar.
  if (m.fichaModificada === undefined) m.fichaModificada = m.fechaModificacion ?? m.fechaIngreso;
  return m;
}

/** Identifica a una mascota: mismo nombre + misma especie + mismo día de ingreso. */
export const claveMascota = (m) => `${sinAcentos(m.nombre)}|${sinAcentos(m.especie)}|${formatearFecha(m.fechaIngreso)}`;
export const claveImagen = (x) => `${x.estado}|${formatearFecha(x.fecha)}|${sinAcentos(x.hallazgos)}`;
export const claveExamen = (e) => `${e.estado}|${formatearFecha(e.fecha)}|${sinAcentos(e.detalle)}`;

export const clinicosOrdenados = (m) => [...m.clinicos].sort((a, b) => a.fecha - b.fecha);
export const examenesOrdenados = (m) => [...m.examenes].sort((a, b) => a.fecha - b.fecha);
/** Lista de 'ecografias' o 'radiografias' de la más antigua a la más nueva (el número de cada una es su posición aquí). */
export const imagenesOrdenadas = (m, campo) => [...m[campo]].sort((a, b) => a.fecha - b.fecha);
export const pendienteDe = (m, campo) => m[campo].find((x) => x.estado === 'Pendiente') ?? null;

/**
 * Historial de hospitalizaciones, de la más antigua a la actual.
 * `m.hospitalizaciones` guarda solo las estancias YA terminadas (ingreso, alta, situación); la actual sale de la ficha:
 * empieza en `fechaReingreso` (o en `fechaIngreso` si nunca reingresó) y termina en `fechaAlta` si el paciente está de alta.
 */
export const estanciasDe = (m) => [
  ...[...(m.hospitalizaciones ?? [])].sort((a, b) => a.ingreso - b.ingreso).map((h) => ({ ...h, actual: false })),
  { ingreso: m.fechaReingreso ?? m.fechaIngreso, alta: m.fechaAlta ?? null, situacion: m.situacion ?? null, actual: true }
];

export const mascotasActivas = () => estado.mascotas.filter((m) => m.estado !== 'alta');
export const buscarMascota = (id) => estado.mascotas.find((m) => m.id === id);
