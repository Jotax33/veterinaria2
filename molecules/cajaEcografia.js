/* Molécula: la caja de las ecografías en la lista de exámenes. */
import { cajaExamenImagen } from './cajaExamenImagen.js';
import { imagenesOrdenadas } from '../service/mascota.js';

export const cajaEcografia = (m) => cajaExamenImagen({
  titulo: 'Ecografías', nombre: 'ecografía', clase: 'caja-eco', lista: imagenesOrdenadas(m, 'ecografias'),
  attrTomar: 'data-tomar-eco', attrQuitar: 'data-quitar-eco'
});
