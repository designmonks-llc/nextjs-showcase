/* Where two parts of the page meet, the new one comes in with a moving waterline instead of a straight cut. */
(() => {
  const list = [...document.querySelectorAll('#places')], still = matchMedia('(prefers-reduced-motion: reduce)').matches; let t0 = 0, time = 0;
  const cut = el => { const H = innerHeight, a = H * .034; let p = ''; for (let i = 0; i <= 28; i++) { const x = i / 28; p += `${(x * 100).toFixed(2)}% ${(a + Math.sin(x * 7.5 + time * 1.1) * a * .55 + Math.sin(x * 16 - time * 1.5) * a * .24).toFixed(1)}px,`; } el.style.clipPath = `polygon(${p}100% 100%,0 100%)`; };
  list.forEach(cut); (function run(t) { requestAnimationFrame(run); const dt = Math.min(.05, (t - t0) / 1000 || 0); t0 = t; if (still) return; time += dt; for (const el of list) { const y = el.getBoundingClientRect().top; if (y < innerHeight && y > -innerHeight * .1) cut(el); } })(0);
  // the entrance: once the first picture is there, everything settles into place
  const go = () => document.documentElement.classList.remove('intro'); if (document.readyState === 'complete') setTimeout(go, 80); else addEventListener('load', () => setTimeout(go, 80)); setTimeout(go, 2600);
})();
