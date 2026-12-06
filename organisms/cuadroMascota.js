/* Organismo: el cuadro azul con todos los datos de la mascota y el botón Editar. */
import { esc, formatearEdad, formatearFecha, textoPeso } from '../service/formato.js';
import { dato } from '../atoms/dato.js';
import { estanciasDe, imagenesOrdenadas } from '../service/mascota.js';

// "Hospitalización 2 (actual): 19/11/2026 – en curso"
const textoEstancia = (h) => `${formatearFecha(h.ingreso)} – ${h.alta ? formatearFecha(h.alta) + (h.situacion ? ' (' + h.situacion + ')' : '') : 'en curso'}`;

// Pendiente: se muestra el día en que se hará, ej. "Pendiente (para el 22/11/2026)"; realizada: el día en que se hizo
const textoImagen = (x) => (x.estado === 'Pendiente' ? `Pendiente (para el ${formatearFecha(x.fecha)})` : `Sí (${formatearFecha(x.fecha)})`);

// Una línea por cada ecografía o radiografía (numeradas si hay más de una), con lo que se vio en las realizadas
const datosImagen = (m, campo, nombre, hallazgos) => {
  const lista = imagenesOrdenadas(m, campo);
  if (lista.length === 0) return dato(nombre, 'Sin registrar');
  return lista.map((x, i) => {
    const n = lista.length > 1 ? ` ${i + 1}` : '';
    return dato(nombre + n, textoImagen(x)) + (x.estado === 'Sí' && x.hallazgos ? dato(`Hallazgos de ${hallazgos}${n}`, x.hallazgos) : '');
  }).join('');
};

export const cuadroMascota = (m) => `
    <section class="cuadro">
      <header class="cuadro-cab"><h1>${esc(m.nombre)}</h1><button id="btn-editar">Editar</button></header>
      <dl class="datos">
        ${dato('Estado', m.estado === 'alta' ? 'Alta' + (m.fechaAlta ? ' (' + formatearFecha(m.fechaAlta) + ')' : '') : 'Hospitalizado')}
        ${m.situacion ? dato('Estado del paciente', m.situacion) : ''}
        ${dato('Fecha de ingreso', formatearFecha(m.fechaIngreso))}
        ${m.fechaReingreso ? dato('Último reingreso', formatearFecha(m.fechaReingreso)) : ''}
        ${m.hospitalizaciones?.length ? estanciasDe(m).map((h, i) => dato(`Hospitalización ${i + 1}${h.actual ? ' (actual)' : ''}`, textoEstancia(h))).join('') : ''}
        ${dato('Especie', m.especie)}
        ${dato('Sexo', m.sexo ?? 'Sin registrar')}
        ${dato('Raza', m.raza ?? 'Sin raza')}
        ${dato('Edad', formatearEdad(m.edad))}
        ${dato('Peso', m.peso != null ? textoPeso(m.peso) : 'Sin registrar')}
        ${m.motivoIngreso ? dato('Motivo de ingreso', m.motivoIngreso) : ''}
        ${dato('Diagnóstico', m.diagnostico || 'Sin diagnóstico')}
        ${dato('Infeccioso', m.infeccioso ? 'Sí' : 'No')}
        ${m.especie === 'Gato' ? dato('Retrovirales', m.retrovirales ?? 'Sin registrar') : ''}
        ${m.especie === 'Gato' && m.retrovirales === 'Sí' && m.resultadosRetrovirales ? dato('Resultados retrovirales', m.resultadosRetrovirales) : ''}
        ${datosImagen(m, 'ecografias', 'Ecografía', 'la ecografía')}
        ${datosImagen(m, 'radiografias', 'Radiografía', 'la radiografía')}
        ${dato('En ayuno', m.enAyuno ? 'Sí' : 'No')}
        ${m.comentarios ? dato('Comentarios', m.comentarios) : ''}
      </dl>
    </section>`;
