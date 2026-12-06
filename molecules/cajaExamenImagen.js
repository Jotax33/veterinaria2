/* Molécula: la caja de ecografías o radiografías, una fila por cada una (fecha, estado y botones).
   Las pendientes tienen el botón "Marcar como tomada". Solo se dibuja si hay al menos una. */
import { aISO, formatearFecha } from '../service/formato.js';
import { etiqueta } from '../atoms/etiqueta.js';
import { boton } from '../atoms/boton.js';

export function cajaExamenImagen({ titulo, nombre, clase, lista, attrTomar, attrQuitar }) {
  if (lista.length === 0) return '';
  const filas = lista.map((x, i) => {
    const pendiente = x.estado === 'Pendiente';
    return `<li class="fila-ex">
      <time datetime="${aISO(x.fecha)}">${pendiente ? 'Se hará el ' : ''}${formatearFecha(x.fecha)}</time>
      <span class="det">${etiqueta(pendiente ? 'pendiente' : 'tomado', pendiente ? 'Pendiente' : 'Tomada')}${titulo.slice(0, -1)} ${pendiente ? 'por realizar' : 'realizada'}</span>
      <span class="acc-ex">
        ${pendiente ? boton({ clase: 'ok', texto: 'Marcar como tomada', attrs: `${attrTomar}="${i}" aria-label="Marcar ${nombre} como tomada"` }) : ''}
        ${boton({ clase: 'peligro', texto: 'Quitar', attrs: `${attrQuitar}="${i}" aria-label="Quitar ${nombre}"` })}
      </span>
    </li>`;
  }).join('');
  return `<section class="caja ${clase}"><h2 class="caja-t">${titulo}</h2><ul class="lista-ex">${filas}</ul></section>`;
}
