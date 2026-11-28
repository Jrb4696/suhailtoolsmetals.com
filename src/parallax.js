// Pointer parallax (the client's request): every photograph drifts a little against the mouse, as if it sat a
// layer behind its frame. This only follows the pointer into two numbers on <html>, --px and --py, each -1 to 1
// from the window's centre and eased toward it; page.css ("pointer parallax") turns them into a small shift of
// each photograph inside its frame. Only for a mouse (not touch), never with reduced motion; without it the
// photographs stand still exactly as before.
export function startParallax() {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || still.matches) return;

  const root = document.documentElement;
  root.classList.add('px-on');
  let tx = 0; let ty = 0;   // where the pointer is
  let x = 0; let y = 0;     // where the photographs are, easing after it
  let raf = 0;

  const step = () => {
    x += (tx - x) * 0.08;
    y += (ty - y) * 0.08;
    root.style.setProperty('--px', x.toFixed(4));
    root.style.setProperty('--py', y.toFixed(4));
    raf = Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(step) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
    kick();
  }, { passive: true });
  // the pointer leaves the window: everything drifts back to rest
  document.documentElement.addEventListener('mouseleave', () => { tx = 0; ty = 0; kick(); });
}
