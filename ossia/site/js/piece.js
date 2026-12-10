// OSSIA — a single piece: every size in stock on a slow carousel, a finish, the bag, the details
import { findPiece, related, pieceUrl, euro } from './catalog.js?v=4';
import { createShowcase, renderStills } from './jewels3d.js?v=30';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const id = new URLSearchParams(location.search).get('id');
const p = findPiece(id);

if (!p) {
  $('.pd__name').textContent = 'Piece not found';
  $('.pd__long').textContent = 'This piece may have been moved. Every piece is on the home page.';
  ['.pd__show', '.pd__finish', '.pd__actions', '.pd__promise', '.pd__details'].forEach((s) => { $(s).hidden = true; });
} else {
  piece(p);
}

function piece(p) {
  document.title = `${p.name} — Ossia`;
  const back = { Stories: 'story', Everyday: 'everyday', Collection: 'top' }[p.from];
  $('.pd__from').textContent = p.from;
  $('.pd__from').href = `index.html#${back}`;
  $('.pd__n').textContent = `${String(p.n).padStart(2, '0')} / ${String(p.of).padStart(2, '0')}`;
  $('.pd__name').textContent = p.name;
  $('.pd__mat').textContent = p.mat;
  $('.pd__long').textContent = `${p.desc} ${p.long}`;
  $('.pd__specs').innerHTML = p.specs.map(([k, v]) => `<div><dt class="mono">${k}</dt><dd>${v}</dd></div>`).join('');

  const opts = p.palette.options.map(([key, label, swatch, add, short = label]) => ({ key, label, swatch, add, short }));
  const startAdd = opts.find((o) => o.key === p.colour)?.add || 0;
  const priceOf = (o) => p.base + o.add - startAdd;
  const state = { colour: p.colour, size: Math.max(0, p.sizes.findIndex((z) => z.key === 'M')) };

  // the stage: each size in stock stands on the page; the one in front is the one chosen
  const show = createShowcase($('.pd__canvas'), {
    type: p.type, finish: p.finish, family: p.family, colour: p.colour,
    sizes: p.sizes.map((z) => z.ratio), start: state.size, onFront: (i) => mark(i),
  });
  $('.pd__canvas').setAttribute('aria-label', `${p.name}, in every size in stock. Drag, or use the arrow keys, to bring another to the front.`);

  // sizes beneath it — only the ones in stock
  const row = $('.pd__sizerow');
  row.innerHTML = p.sizes.map((z, i) => `<button type="button" role="radio" class="pd__size mono" aria-checked="false" data-i="${i}">${z.key === 'O' ? z.label : z.key} · ${z.dim}</button>`).join('');
  row.addEventListener('click', (e) => { const b = e.target.closest('.pd__size'); if (b) choose(+b.dataset.i); });
  row.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    choose((state.size + d + p.sizes.length) % p.sizes.length);
    $$('.pd__size')[state.size].focus();
  });
  if (p.soldOut.length) {
    const out = $('.pd__soldout');
    out.hidden = false;
    out.innerHTML = `${p.soldOut.map((z) => `${z.key} · ${z.dim}`).join(', ')} sold out — <a class="link" href="#">Notify me</a>`;
    $('a', out).addEventListener('click', (e) => { e.preventDefault(); note(`We will write when ${p.soldOut[0].label.toLowerCase()} is back.`); });
  }
  function choose(i) { show.select(i); mark(i); }
  function mark(i) {
    state.size = i;
    $$('.pd__size').forEach((b, k) => { b.setAttribute('aria-checked', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
  }

  // finish: three or four colours of the same piece; it recolours as you choose
  // (a chosen box fills with its colour, so dark colours take light type)
  const light = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 140; };
  $('.pd__paltitle').textContent = p.palette.title;
  const sw = $('.pd__swatches');
  sw.setAttribute('aria-label', p.palette.title);
  sw.innerHTML = opts.map((o) => `<button type="button" role="radio" class="pd__swatch mono${light(o.swatch) ? '' : ' is-dark'}" aria-checked="false" data-key="${o.key}" aria-label="${o.label}" style="--c:${o.swatch}"><i></i>${o.short}</button>`).join('');
  sw.addEventListener('click', (e) => { const b = e.target.closest('.pd__swatch'); if (b) setColour(b.dataset.key); });
  sw.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const k = (opts.findIndex((o) => o.key === state.colour) + d + opts.length) % opts.length;
    setColour(opts[k].key);
    $$('.pd__swatch')[k].focus();
  });
  function setColour(key) {
    state.colour = key;
    show.recolour(key);
    const o = opts.find((x) => x.key === key);
    $$('.pd__swatch').forEach((b) => { const on = b.dataset.key === key; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    $('.pd__finishname').textContent = o.label;
    $('.pd__price').textContent = euro(priceOf(o));
    $('.pd__addlabel').textContent = `Add to bag — ${euro(priceOf(o))}`;
  }

  let noteTimer;
  function note(text) { $('.pd__note').textContent = text; clearTimeout(noteTimer); noteTimer = setTimeout(() => { $('.pd__note').textContent = ''; }, 4000); }
  $('.pd__add').addEventListener('click', () => {
    const o = opts.find((x) => x.key === state.colour), z = p.sizes[state.size];
    note(`${p.name}, ${o.label.toLowerCase()}, ${z.key === 'O' ? 'one size' : `size ${z.key} (${z.dim})`}, is in your bag.`);
    toBag(o.swatch);
  });

  // into the bag: a ring in the chosen metal lifts off the piece and arcs up to the bag, which counts it in
  const add = $('.pd__add'), bag = $('.nav__bag'), count = $('.nav__count');
  let inBag = 0, addedTimer;
  function toBag(colour) {
    add.classList.add('is-added');
    clearTimeout(addedTimer);
    addedTimer = setTimeout(() => add.classList.remove('is-added'), 1800);
    const arrive = () => {
      inBag += 1;
      count.textContent = inBag;
      bag.setAttribute('aria-label', `Bag, ${inBag} ${inBag === 1 ? 'piece' : 'pieces'}`);
      count.animate([{ scale: 1 }, { scale: 1.45, background: 'var(--black)', color: 'var(--paper)' }, { scale: 1 }], { duration: 520, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      $('i', bag).animate([{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '9deg' }, { rotate: '0deg' }], { duration: 480, easing: 'ease-out' });
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { arrive(); return; }
    const c = $('.pd__canvas').getBoundingClientRect(), b = count.getBoundingClientRect();
    const x0 = c.left + c.width * 0.5, y0 = c.top + c.height * 0.52, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - 140, S = 120;
    const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ring.innerHTML = '<use href="#o"/>';
    ring.setAttribute('class', 'fly-ring');
    ring.style.cssText = `width:${S}px;height:${S}px;color:${colour}`;
    document.body.append(ring);
    // a quadratic arc, sampled, so the flight curves instead of cutting the corner
    const frames = Array.from({ length: 25 }, (_, i) => {
      const u = i / 24, a = (1 - u) * (1 - u), m = 2 * (1 - u) * u, e = u * u;
      const x = a * x0 + m * cx + e * x1, y = a * y0 + m * cy + e * y1;
      return { transform: `translate(${x - S / 2}px, ${y - S / 2}px) scale(${1 - 0.86 * u}) rotate(${u * 200}deg)`, opacity: u < 0.1 ? u * 10 : u > 0.9 ? (1 - u) * 10 : 1 };
    });
    ring.animate(frames, { duration: 950, easing: 'cubic-bezier(.55, 0, .25, 1)', fill: 'forwards' });
    setTimeout(() => { ring.remove(); arrive(); }, 950);
  }

  mark(state.size);
  setColour(state.colour);
}

// more pieces: photographs as they are, 3D pieces as studio stills
const more = related(id || 'catena', 4);
$('.pd-related__list').innerHTML = more.map((m) => `
  <li><a href="${pieceUrl(m.id)}" class="pd-related__item">
    <div class="pd-related__img${m.kind === '3d' ? ' is-still' : ''}"><img ${m.kind === 'photo' ? `src="${m.img}" style="object-position:${m.pos || '50% 50%'}"` : `data-still="${m.id}"`} alt="" /></div>
    <div class="pd-related__meta"><p class="pd-related__name">${m.name}</p><p class="mono">${m.price}</p></div>
  </a></li>`).join('');
const stills = more.filter((m) => m.kind === '3d');
if (stills.length) {
  renderStills(stills.map((m) => ({ key: m.id, type: m.type, finish: m.finish, hero: true, rot: [-0.5, 0.4, 0.2] })), 480)
    .then((s) => $$('[data-still]').forEach((img) => { img.src = s[img.dataset.still]; }))
    .catch((err) => console.warn('stills failed', err));
}
