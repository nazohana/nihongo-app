import './boost.css'

/** El brillo de la barra de nivel con un X2 o un X3 activo: cada 10 segundos cruzan lo lleno dos franjas blancas inclinadas, como las del aro de la Ruta. El color de la barra y la animación están en boost.css. */
export function BoostFx() {
  return <span className="boost-fx" aria-hidden><b /></span>
}
