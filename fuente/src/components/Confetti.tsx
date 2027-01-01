export const Confetti = () => (
  <div className="confetti" aria-hidden>
    {Array.from({ length: 36 }, (_, i) => <i key={i} className={`c${i % 5}`} style={{ left: `${(i * 61) % 100}%`, animationDelay: `${((i * 7) % 36) * -0.12}s`, animationDuration: `${3 + (i % 5) * 0.5}s` }} />)}
  </div>
)
