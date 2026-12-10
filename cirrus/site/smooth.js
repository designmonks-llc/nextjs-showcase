/* Smooth scrolling (Lenis) tied to GSAP's ticker, and loops that pause when their section is off screen. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || /shot=1/.test(location.search);
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    window.lenis = lenis;
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: -16 });
    });
  }
  // pause CSS loops in sections that are not visible, so the page only paints what you see
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-off', !e.isIntersecting)), { rootMargin: '200px 0px' });
  document.querySelectorAll('main > section, footer').forEach(s => io.observe(s));
})();
// round 51 icon review: ?ic=a|b|c swaps every 3D icon for that option
(() => { const v = new URLSearchParams(location.search).get('ic'); if (!v) return;
  document.querySelectorAll('img[src*="obj/i3-"]').forEach(i => { i.src = i.getAttribute('src').replace(/obj\/i3-([a-z]+)\.webp.*$/, `obj/r51/${v}/i3-$1.webp`); }); })();
