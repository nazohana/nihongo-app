import './boost.css'

/**
 * Lo que se ve en la barra de nivel con un X2 o un X3 activo. Va dentro de lo lleno, que sigue en su verde plano.
 * Cada 10 segundos lo cruzan a la vez dos franjas blancas inclinadas, como las del aro de la Ruta, y unas líneas cinéticas. Al llegar al final dejan ahí un bloque del color de la bebida, que se apaga poco a poco hasta la vuelta siguiente.
 * Todo son animaciones de boost.css; con «reducir movimiento» solo queda el bloque, quieto.
 */
export function BoostFx() {
  return (
    <span className="boost-fx" aria-hidden>
      <span className="boost-run"><i /><i /><i /><i /><b /></span>
      <span className="boost-cap" />
    </span>
  )
}
