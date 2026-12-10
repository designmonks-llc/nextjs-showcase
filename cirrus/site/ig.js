/* Integrations strip: the focus walks the connected sources; the model's nodes light up in turn. */
(() => {
  const grid = document.getElementById('igGrid'); if (!grid) return;
  const focus = document.getElementById('igFocus'), tag = document.querySelector('#igTag span');
  const src = [...grid.querySelectorAll('.ig-s')].sort((a, b) => a.dataset.s - b.dataset.s);
  const info = ['Stripe, 2,140 invoices', 'Paddle, 1,380 invoices', 'Chargebee, 612 plans', 'Recurly, 96 dunning events', 'HubSpot, 4,210 contacts', 'QuickBooks, ledger matched'];
  const nodes = [...document.querySelectorAll('.ig-node')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, n = 0;
  const show = () => {
    src.forEach((c, k) => c.classList.toggle('on', k === i));
    focus.style.transform = `translate(${src[i].offsetLeft}px, ${src[i].offsetTop}px)`;
    tag.style.opacity = 0; setTimeout(() => { tag.textContent = info[i]; tag.style.opacity = 1; }, 220);
    nodes.forEach((d, k) => d.classList.toggle('on', k === n));
  };
  show();
  if (reduce) return;
  setInterval(() => { i = (i + 1) % src.length; n = (n + 1) % nodes.length; show(); }, 2400);
})();
