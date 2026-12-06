/* Datos del formulario de mascota: estado inicial, validación y conversión a la mascota que se guarda. */
import { aISO, deISO, resultadosATexto, textoAResultados } from './formato.js';
import { pendienteDe } from './mascota.js';

export function estadoVacio() {
  return {
    fecha: aISO(Date.now()), nombre: '', especie: '', sexo: '', raza: '', anios: '', meses: '', peso: '',
    motivoIngreso: '', diagnostico: '', infeccioso: false,
    retrovirales: '', resultados: [],
    estadoExamenes: 'No', fechaExamenes: aISO(Date.now()), examenesPorTomar: '',
    // Ecografía y radiografía del formulario = la que se está AGREGANDO (las ya registradas se ven en el detalle)
    ecografia: '', fechaEcografia: aISO(Date.now()), hallazgosEcografia: '', hayEcoPendiente: false,
    radiografia: '', fechaRadiografia: aISO(Date.now()), hallazgosRadiografia: '', hayRadioPendiente: false,
    enAyuno: false, comentarios: ''
  };
}
export function estadoDesde(m) {
  return {
    fecha: aISO(m.fechaIngreso), nombre: m.nombre, especie: m.especie, sexo: m.sexo ?? '', raza: m.raza ?? '',
    anios: String(Math.floor(m.edad / 12)), meses: String(m.edad % 12),
    peso: m.peso == null ? '' : String(m.peso),
    motivoIngreso: m.motivoIngreso ?? '', diagnostico: m.diagnostico ?? '', infeccioso: !!m.infeccioso,
    retrovirales: m.retrovirales ?? '', resultados: textoAResultados(m.resultadosRetrovirales),
    // Al editar, los exámenes ya registrados se ven en el detalle; aquí se agrega uno nuevo.
    estadoExamenes: 'No', fechaExamenes: aISO(Date.now()), examenesPorTomar: '',
    // Al editar, las ecografías y radiografías ya registradas se ven en el detalle; aquí se agrega una nueva.
    // Solo puede haber una pendiente a la vez: si ya hay una, aquí solo se puede agregar una realizada.
    ecografia: '', hallazgosEcografia: '', fechaEcografia: aISO(Date.now()), hayEcoPendiente: !!pendienteDe(m, 'ecografias'),
    radiografia: '', hallazgosRadiografia: '', fechaRadiografia: aISO(Date.now()), hayRadioPendiente: !!pendienteDe(m, 'radiografias'),
    enAyuno: !!m.enAyuno, comentarios: m.comentarios ?? ''
  };
}
export function validar(s) {
  const anios = s.anios.trim() === '' ? 0 : Number(s.anios);
  const meses = s.meses.trim() === '' ? 0 : Number(s.meses);
  const aniosOk = Number.isInteger(anios) && anios >= 0;
  const mesesOk = Number.isInteger(meses) && meses >= 0 && meses <= 11;
  const pesoTxt = s.peso.trim();
  const pesoOk = pesoTxt === '' || /^\d+([.,]\d+)?$/.test(pesoTxt);
  const examenesFalta = s.estadoExamenes !== 'No' && s.examenesPorTomar.trim() === '';
  const hallazgosFalta = s.ecografia === 'Sí' && s.hallazgosEcografia.trim() === '';
  const hallazgosRadioFalta = s.radiografia === 'Sí' && s.hallazgosRadiografia.trim() === '';
  const fechaEcoFalta = s.ecografia === 'Pendiente' && !s.fechaEcografia;
  const fechaRadioFalta = s.radiografia === 'Pendiente' && !s.fechaRadiografia;
  const ok = s.nombre.trim() !== '' && s.especie !== '' && aniosOk && mesesOk && pesoOk && !examenesFalta && !hallazgosFalta && !hallazgosRadioFalta
    && !fechaEcoFalta && !fechaRadioFalta;
  return { ok, anios, meses, mesesOk, aniosOk, pesoOk, examenesFalta, hallazgosFalta, hallazgosRadioFalta, fechaEcoFalta, fechaRadioFalta };
}
export function aMascota(s, base) {
  const v = validar(s);
  const gato = s.especie === 'Gato';
  const examenes = [...(base.examenes || [])];
  // Ecografía / radiografía nueva (si se eligió Sí o Pendiente): se suma a la lista. Pendiente: la fecha es el día en que se hará.
  const agregar = (lista, estadoNuevo, fechaISO, hallazgos) => {
    if (estadoNuevo === 'Sí') return [...lista, { fecha: Date.now(), estado: 'Sí', hallazgos: hallazgos.trim() }];
    if (estadoNuevo === 'Pendiente' && !lista.some((x) => x.estado === 'Pendiente')) return [...lista, { fecha: deISO(fechaISO), estado: 'Pendiente', hallazgos: '' }];
    return lista;
  };
  if (s.estadoExamenes !== 'No') {
    examenes.push({ fecha: deISO(s.fechaExamenes || aISO(Date.now())), estado: s.estadoExamenes, detalle: s.examenesPorTomar.trim() });
  }
  return {
    ...base,
    nombre: s.nombre.trim(),
    especie: s.especie,
    sexo: s.sexo || null,
    raza: s.raza.trim() || null,
    edad: v.anios * 12 + v.meses,
    peso: s.peso.trim() === '' ? null : Number(s.peso.trim().replace(',', '.')),
    motivoIngreso: s.motivoIngreso.trim(),
    diagnostico: s.diagnostico.trim(),
    infeccioso: s.infeccioso,
    retrovirales: gato ? (s.retrovirales || null) : null,
    resultadosRetrovirales: gato && s.retrovirales === 'Sí' ? resultadosATexto(s.resultados) : '',
    examenes,
    clinicos: base.clinicos || [],
    ecografias: agregar(base.ecografias || [], s.ecografia, s.fechaEcografia, s.hallazgosEcografia),
    radiografias: agregar(base.radiografias || [], s.radiografia, s.fechaRadiografia, s.hallazgosRadiografia),
    enAyuno: s.enAyuno,
    comentarios: s.comentarios.trim(),
    fechaIngreso: deISO(s.fecha || aISO(Date.now()))
  };
}
