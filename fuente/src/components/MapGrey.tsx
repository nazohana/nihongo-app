/** El mapa de la Ruta en gris, dibujado con código, para cuando de verdad hay que esperar a los dibujos: montañas nevadas, pinos, hierba y el río, y nada más (pedido por el usuario). Cada forma está una sola vez y se repite; el paisaje entero, cada 1240 x 1100 puntos, sin corte */
const PEAKS = [[1010, 540, 1], [885, 545, .74], [1100, 548, .6], [180, 800, 1.05], [75, 806, .68]]
const PINES = [[350, 330, 1.3], [382, 342, 1.5], [414, 330, 1.2], [900, 330, 1.4], [930, 342, 1.2], [356, 760, 1.4], [390, 772, 1.6], [424, 760, 1.2], [900, 1022, 1.5], [930, 1010, 1.3], [1150, 432, 1.2], [1180, 420, 1.4], [60, 1010, 1.4], [92, 1022, 1.2], [800, 850, 1.3], [834, 862, 1.5], [200, 600, 1.2], [232, 610, 1.4]]
const GRASS = [[90, 240], [300, 420], [470, 640], [760, 330], [960, 900], [700, 900], [350, 880], [1100, 610], [200, 990], [520, 300], [740, 600], [480, 930], [760, 1060]]
const all = (id: string, list: number[][]) => list.map(([x, y, s = 1]) => <use key={`${x}-${y}`} href={`#gris-${id}`} transform={`translate(${x} ${y}) scale(${s})`} />)

export function MapGrey() {
  // Dos anchos del mapa por dibujo, con el camino en medio
  const size = (Math.min(innerWidth, 620) * 2) / 1240
  return (
    <svg className="map-grey" aria-hidden>
      <defs>
        <g id="gris-monte"><path fill="#c0bdb7" d="M-105 0Q-44 -55 -14 -116Q0 -129 14 -116Q44 -55 105 0Q0 12 -105 0z" /><path fill="#e6e3de" d="M-30 -84Q-21 -100 -14 -116Q0 -129 14 -116Q21 -100 30 -84L15 -93L5 -73L-6 -90L-17 -76z" /></g>
        <path id="gris-pino" fill="#bcb9b2" d="M-3 0V-7H3V0zM-14 -6L0 -24L14 -6zM-11 -17L0 -34L11 -17zM-8 -28L0 -45L8 -28z" />
        <path id="gris-hierba" fill="none" stroke="#bcb9b2" strokeWidth="3" strokeLinecap="round" d="M0 0l-6 -9M4 0v-12M8 0l6 -9" />
        <pattern id="gris" width="1240" height="1100" patternUnits="userSpaceOnUse" patternTransform={`translate(${innerWidth / 2 - 620 * size} 0) scale(${size})`}>
          <path fill="#b3b0a9" d="M0 92q155 16 310 0t310 0t310 0t310 0v20h-1240z" />
          <path fill="#c3c0ba" d="M0 104q155 16 310 0t310 0t310 0t310 0v64q-155 14 -310 0t-310 0t-310 0t-310 0z" />
          {all('monte', PEAKS)}{all('pino', PINES)}{all('hierba', GRASS)}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#gris)" />
    </svg>
  )
}
