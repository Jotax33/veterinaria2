/* Molécula: la caja de las radiografías en la lista de exámenes. */
import { cajaExamenImagen } from './cajaExamenImagen.js';
import { imagenesOrdenadas } from '../service/mascota.js';

export const cajaRadiografia = (m) => cajaExamenImagen({
  titulo: 'Radiografías', nombre: 'radiografía', clase: 'caja-radio', lista: imagenesOrdenadas(m, 'radiografias'),
  attrTomar: 'data-tomar-radio', attrQuitar: 'data-quitar-radio'
});
