// Entradas al bajar: cada bloque se anima una sola vez.
// Sin JavaScript o con movimiento reducido, todo está visible desde el inicio.
export function initReveal() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      e.target.classList.replace('is-waiting', 'is-in');
    }
  }, { threshold: 0.15 });
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return; // ya está en pantalla
    el.classList.add('is-waiting');
    io.observe(el);
  });
}
