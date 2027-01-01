import './boost.css'

/** El brillo de la barra de nivel con un X2 o un X3 activo: cruzan lo lleno, uno tras otro, grupos de dos o tres franjas blancas inclinadas, con medio segundo entre uno y el siguiente. El color de la barra, las franjas de cada grupo y la animación están en boost.css. */
export function BoostFx() {
  return <span className="boost-fx" aria-hidden><b /><b /><b /><b /></span>
}
