/** Aviso de deslizar de los reels: dos flechas encima del texto que suben en bucle; la de abajo ocupa el sitio de la de arriba, que se desvanece y vuelve a salir debajo */
export const SwipeUp = ({ className, children }: { className: string; children: string }) => (
  <p className={`swipe-up ${className}`}>
    <svg viewBox="0 0 24 20" aria-hidden><path d="M4 9l8-6 8 6" /><path d="M4 9l8-6 8 6" /></svg>
    {children}
  </p>
)
