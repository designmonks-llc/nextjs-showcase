// OSSIA — scroll choreography, hero product card, selected pieces, story close-ups, everyday cords
import { createHero, DECK, renderTurntables } from './jewels3d.js?v=14';
import { HERO, CHAPTERS, EVERYDAY, pieceUrl } from './catalog.js?v=4';

const { gsap, ScrollTrigger, Lenis } = window;
gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------ smooth scroll ------------------------------ */
const lenis = new Lenis({ lerp: reduced ? 1 : 0.09, smoothWheel: !reduced });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const el = id === '#top' ? 0 : $(id);
  if (el === null) return;
  e.preventDefault();
  lenis.scrollTo(el, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
}));

/* ------------------------------ text splitting ------------------------------ */
const splits = $$('.split').map((el) => {
  el.innerHTML = el.textContent.trim().split(/\s+/)
    .map((w) => `<span class="split-word"><span>${w}</span></span>`).join(' ');
  return el;
});
$$('.reveal').forEach((el) => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
});

/* ------------------------------ menu ------------------------------ */
const nav = $('.nav'), menu = $('#menu'), menuBtn = $('.nav__menu');
function setMenu(open) {
  nav.classList.toggle('is-open', open); menu.classList.toggle('is-open', open);
  menu.setAttribute('aria-hidden', String(!open)); menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  open ? lenis.stop() : lenis.start();
  // keyboard: the closed overlay is out of the tab order; opening moves focus in, closing hands it back
  menu.inert = !open;
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (open) { const first = menu.querySelector('a'); if (first) setTimeout(() => first.focus({ preventScroll: true }), 50); }
  else if (menu.contains(document.activeElement)) menuBtn.focus({ preventScroll: true });
}
menu.inert = true;
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
$$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMenu(false); closeCard(); } });
// touch screens have no click: name the gesture they do have
if (matchMedia('(hover: none)').matches) { const c = $('.hero__corner'); if (c) c.textContent = 'Drag to turn · Tap a piece'; }

/* ------------------------------ footer: Milano clock, letter sign-up ------------------------------ */
function initFooter() {
  const time = $('.footer__time'), open = $('.footer__open');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false });
  const tick = () => {
    const parts = Object.fromEntries(fmt.formatToParts(new Date()).map((p) => [p.type, p.value]));
    time.textContent = `${parts.hour}:${parts.minute}`;
    const isOpen = !['Sun', 'Mon'].includes(parts.weekday) && +parts.hour >= 11 && +parts.hour < 19;
    open.textContent = isOpen ? 'Open now' : 'Closed · Tue — Sat, 11 — 19';
    open.classList.toggle('is-open', isOpen);
  };
  tick(); setInterval(tick, 30000);

  // the O lights up as the cursor nears it: metal bands turn with the pointer's angle, a hot spot follows it, the ring leans in
  const word = $('.footer__word'), ringEl = $('.footer__ring');
  if (!reduced && matchMedia('(hover: hover)').matches) {
    let ang = 0; // unwrapped, so the bands never spin the long way round
    const set = (vars, d = 0.7) => gsap.to(ringEl, { ...vars, duration: d, ease: 'power3.out', overwrite: 'auto' });
    word.addEventListener('pointermove', (e) => {
      const r = ringEl.getBoundingClientRect(), R = r.width / 2;
      const dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R), d = Math.hypot(dx, dy) / R;
      ang += ((((Math.atan2(dy, dx) * 180) / Math.PI + 90 - ang) % 360) + 540) % 360 - 180;
      set({
        '--lit': gsap.utils.clamp(0, 1, 1.9 - d * 0.75),
        '--mx': `${((e.clientX - r.left) / r.width) * 100}%`, '--my': `${((e.clientY - r.top) / r.height) * 100}%`,
        '--a': `${ang}deg`,
        '--rx': `${gsap.utils.clamp(-14, 14, (-dy / R) * 10)}deg`, '--ry': `${gsap.utils.clamp(-14, 14, (dx / R) * 10)}deg`,
      });
    });
    word.addEventListener('pointerleave', () => set({ '--lit': 0, '--rx': '0deg', '--ry': '0deg' }, 1.2));

    /* echoes: copies of the ring chase the cursor, each one following the one before, so a quick move
       leaves a fading trail that gathers back into one ring when the pointer rests or leaves */
    const ghosts = $$('.footer__ghost', word), pts = ghosts.map(() => ({ x: 0, y: 0 }));
    let gx = 0, gy = 0, active = false, movedAt = 0;
    word.addEventListener('pointermove', (e) => {
      const r = ringEl.getBoundingClientRect();
      gx = e.clientX - (r.left + r.width / 2); gy = e.clientY - (r.top + r.height / 2); active = true; movedAt = performance.now();
    });
    word.addEventListener('pointerleave', () => { gx = gy = 0; active = false; });
    gsap.ticker.add((time, dms) => {
      const k = 1 - Math.exp(-dms / 70), R = ringEl.offsetWidth / 2 || 1;
      // once the pointer rests, the trail is drawn home into the ring
      if (performance.now() - movedAt > 140) { const f = Math.exp(-dms / 160); gx *= f; gy *= f; }
      let moving = active;
      pts.forEach((p, i) => {
        const lead = i ? pts[i - 1] : { x: gx, y: gy };
        p.x += (lead.x - p.x) * k; p.y += (lead.y - p.y) * k;
        if (Math.abs(p.x) + Math.abs(p.y) > 0.5) moving = true;
      });
      if (!moving) return;
      const head = pts[0];
      pts.forEach((p, i) => {
        // each echo shows only as far as it has strayed from the ring it came from, and fainter down the trail
        const away = Math.min(1, Math.hypot(p.x, p.y) / (R * 0.35));
        const gap = Math.min(1, Math.hypot(p.x - head.x, p.y - head.y) / (R * 0.15) + (i === 0 ? 1 : 0));
        ghosts[i].style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
        ghosts[i].style.opacity = (away * gap * (1 - i / ghosts.length) * 0.85).toFixed(3);
      });
    });
  }

  const form = $('.footer__form'), note = $('.footer__note', form), input = $('input', form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    note.textContent = input.checkValidity() ? 'Thank you — the next letter is on its way.' : 'Please check the email address.';
    if (input.checkValidity()) form.reset();
  });
}

/* ------------------------------ 3 · index rows ------------------------------ */
const INDEX = [
  { name: 'Onice bangle', mat: 'Black onyx · Sterling', price: '€ 740', src: 'assets/img/products/ix-onyx.jpg' },
  { name: 'Porcellana band', mat: 'White porcelain · Sterling', price: '€ 420', src: 'assets/img/products/ix-porcellana.jpg' },
  { name: 'Catena cuff', mat: '925 sterling', price: '€ 680', src: 'assets/img/products/ix-catena.jpg' },
  { name: 'Cielo bangle', mat: 'Sky enamel · Sterling', price: '€ 520', src: 'assets/img/products/ix-cielo.jpg' },
  { name: 'Lapis bangle', mat: 'Lapis lazuli', price: '€ 860', src: 'assets/img/products/ix-lapis.jpg' },
  { name: 'Perle cuff', mat: 'Freshwater pearls · Sterling', price: '€ 980', src: 'assets/img/products/ix-perle.jpg' },
  { name: 'Cristallo bangle', mat: 'Rock crystal', price: '€ 690', src: 'assets/img/products/ix-cristallo.jpg' },
];
const ixImg = (it) => `<div class="ix__img"><img src="${it.src}" alt="${it.name}, ${it.mat}" /></div>`;
$('.index__track--plain').innerHTML = INDEX.map((it) => `<figure class="ix">${ixImg(it)}</figure>`).join('');
$('.index__track--rich').innerHTML = INDEX.map((it, i) => `
  <article class="ix ixr">
    <header class="ixr__top mono"><span class="chip chip--sm">${String(i + 1).padStart(2, '0')}</span><span>${it.price}</span></header>
    ${ixImg(it)}
    <footer class="ixr__bottom"><h3 class="ixr__name">${it.name}</h3><p class="mono ixr__mat">${it.mat}</p></footer>
  </article>`).join('');
$('.index__thumbs').innerHTML = INDEX.map((it, i) => `<button type="button" aria-label="Show ${String(i + 1).padStart(2, '0')} ${it.name}">
  <img src="${it.src}" alt="" /></button>`).join('');
$('.index__num').textContent = String(INDEX.length).padStart(2, '0');

/* ------------------------------ hero: product card ------------------------------ */
const productKey = ([type, finish]) => (HERO[`${type}-${finish}`] ? `${type}-${finish}` : type);
const productFor = (d) => HERO[productKey(d)];
const heroEl = $('.hero'), pcard = $('.pcard');
let cardIndex = -1;
function fillCard(i) {
  const p = productFor(DECK[i]);
  $('.pcard__idx', pcard).textContent = `N°${String(i + 1).padStart(2, '0')}`;
  $('.pcard__name', pcard).textContent = p.name;
  $('.pcard__mat', pcard).textContent = p.mat;
  $('.pcard__desc', pcard).textContent = p.desc;
  $('.pcard__price', pcard).textContent = p.price;
  $('.pcard__cta', pcard).setAttribute('aria-label', `Checkout ${p.name}, ${p.price}`);
  $('.pcard__details', pcard).href = pieceUrl(productKey(DECK[i]));
  $('.pcard__details', pcard).setAttribute('aria-label', `Details of ${p.name}`);
  const img = $('.pcard__thumb img', pcard);
  img.src = `assets/img/products/${productKey(DECK[i])}.jpg`;
  img.alt = p.name;
}
function openCard(i) {
  if (i === cardIndex) return;
  const wasOpen = cardIndex >= 0;
  cardIndex = i;
  hero?.select(i);
  pcard.setAttribute('aria-hidden', 'false');
  if (!wasOpen) { fillCard(i); heroEl.classList.add('has-card'); return; }
  pcard.classList.add('is-swapping'); // fade the contents, swap, fade back in
  setTimeout(() => { fillCard(i); pcard.classList.remove('is-swapping'); }, 300);
}
function closeCard() {
  if (cardIndex < 0) return;
  cardIndex = -1; hero?.select(-1); heroEl.classList.remove('has-card'); pcard.setAttribute('aria-hidden', 'true');
}
$('.pcard__close').addEventListener('click', closeCard);
$('.pcard__thumb').addEventListener('click', () => { location.href = $('.pcard__details').href; });

/* ------------------------------ hero 3D ------------------------------ */
let hero = null;
try { hero = createHero($('.hero__canvas'), { onSelect: openCard }); } catch (err) { console.warn('WebGL unavailable', err); }
// warm the card photographs so a click never waits on one
DECK.forEach((d) => { new Image().src = `assets/img/products/${productKey(d)}.jpg`; });

/* ------------------------------ load-in ------------------------------ */
document.fonts.ready.then(() => {
  initScroll();
  const tl = gsap.timeline({ delay: 0.15 });
  tl.from('.hero__logo > *', { yPercent: 105, duration: 1.4, ease: 'expo.out' })
    .from('.hero__label, .hero__list a', { y: 24, opacity: 0, duration: 1.1, stagger: 0.06, ease: 'expo.out' }, 0.5)
    .from('.nav, .hero__side', { opacity: 0, duration: 1 }, 0.8)
    // the hint fades by CSS transition, so read-back would catch it mid-fade: name the end, then hand it back to the stylesheet
    .fromTo('.hero__corner', { opacity: 0 }, { opacity: 0.6, duration: 1, clearProps: 'opacity' }, 0.8)
    .from('.stone', { opacity: 0, scale: 0.94, duration: 2.2, stagger: 0.18, ease: 'power2.out' }, 0.7);
  if (hero) tl.add(hero.intro(gsap), 0.1);
  driftStones();
});

/* the stones hang in the air: each wanders to a new nearby point on its own clock, never in step with the others */
function driftStones() {
  if (reduced) return;
  [['.stone--left img', 18, 4], ['.stone--fold img', 14, 3], ['.stone--shard img', 14, 9], ['.stone--pebble img', 12, 8]].forEach(([sel, amp, turn]) => {
    gsap.to(sel, {
      x: `random(${-amp}, ${amp})`, y: `random(${-amp * 1.4}, ${amp * 1.4})`, rotation: `random(${-turn}, ${turn})`, scale: 'random(0.97, 1.04)',
      duration: 'random(2.8, 4.6)', ease: 'sine.inOut', repeat: -1, repeatRefresh: true,
    });
  });
}

/* ------------------------------ scroll choreography ------------------------------ */
function initScroll() {
  // hero: deck tilts away and rises, wordmark drifts
  ScrollTrigger.create({
    trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true,
    onUpdate: (st) => hero && hero.setScroll(st.progress),
  });
  gsap.to('.hero__logo', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  // the nearer the stone, the faster it leaves: depth from parallax
  [['.stone--left', -220], ['.stone--fold', -170], ['.stone--shard', -110], ['.stone--pebble', -50]].forEach(([sel, y]) => gsap.to(sel, {
    y, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  }));
  ScrollTrigger.create({ trigger: '.hero', start: 'bottom top+=60', end: 'max', toggleClass: { targets: '.nav', className: 'is-scrolled' } });

  // headings rise word by word; lead paragraph inks in as it scrolls
  splits.forEach((el) => gsap.from($$('.split-word > span', el), {
    yPercent: 105, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' },
  }));
  $$('.reveal').forEach((el) => gsap.to($$('.w', el), {
    opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 55%', scrub: 0.5 },
  }));

  initIntroPlate();
  initIndex();
  initStory();
  initEveryday();

  initFooter();
  gsap.from('.footer__word > *', {
    yPercent: 60, opacity: 0, duration: 1.4, stagger: 0.07, ease: 'expo.out',
    scrollTrigger: { trigger: '.footer__word', start: 'top 95%' },
  });
}

/* ------------------------------ 3 · selected pieces: endless gapless row, dragged, magnetic centre ------------------------------ */
function initIndex() {
  const pin = $('.index__pin'), n = INDEX.length, GROW = 0.2;
  // two passes of the list so the loop never shows its seam
  const tPlain = $('.index__track--plain'), tRich = $('.index__track--rich');
  tPlain.innerHTML += tPlain.innerHTML; tRich.innerHTML += tRich.innerHTML;
  const plain = $$('.ix', tPlain), rich = $$('.ix', tRich), thumbs = $$('.index__thumbs button'), m = plain.length;
  let p = 0, active = -1, drawn = NaN, settle = null;
  const mod = (a, b) => ((a % b) + b) % b;

  function layout() {
    const W = plain[0].offsetWidth;
    // each copy sits at the slot nearest the current position: k ≡ i (mod m)
    const slots = plain.map((_, i) => i + m * Math.round((p - i) / m)).map((k, i) => ({ i, k })).sort((a, b) => a.k - b.k);
    const sc = slots.map(({ k }) => 1 + GROW * Math.max(0, 1 - Math.abs(k - p)));
    // pieces touch edge to edge: each centre sits after the full (scaled) widths before it
    const c = []; let edge = 0;
    sc.forEach((s) => { c.push(edge + (W * s) / 2); edge += W * s; });
    const f = slots.findIndex(({ k }) => k === Math.floor(p)), anchor = c[f] + (c[f + 1] - c[f]) * (p - Math.floor(p));
    slots.forEach(({ i }, j) => {
      const tf = `translate3d(${c[j] - anchor - W / 2}px,0,0) scale(${sc[j]})`;
      plain[i].style.transform = tf; rich[i].style.transform = tf;
    });
    const a = mod(Math.round(p), n);
    if (a !== active) {
      active = a;
      $('.index__count b').textContent = String(a + 1).padStart(2, '0');
      thumbs.forEach((t, k) => { t.classList.toggle('is-active', k === a); t.setAttribute('aria-current', k === a ? 'true' : 'false'); });
    }
  }
  gsap.ticker.add(() => { if (!(Math.abs(p - drawn) < 1e-4)) { drawn = p; layout(); } }); // NaN forces a redraw
  window.addEventListener('resize', () => { drawn = NaN; });

  // a strong magnet: while dragging the row resists between pieces; on release it is pulled onto the nearest one
  const magnet = (x) => { const i = Math.floor(x), t = x - i - 0.5; return i + 0.5 + Math.sign(t) * 0.5 * Math.pow(Math.abs(2 * t), 3.2); };
  const goTo = (to, dur = 0.9) => { settle?.kill(); settle = gsap.to({ v: p }, { v: to, duration: dur, ease: 'expo.out', onUpdate() { p = this.targets()[0].v; } }); };
  let drag = null;
  pin.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    settle?.kill();
    drag = { x: e.clientX, from: p, raw: p, last: e.clientX, lt: performance.now(), v: 0 };
    pin.classList.add('is-drag');
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const W = plain[0].offsetWidth, now = performance.now();
    drag.raw = drag.from - (e.clientX - drag.x) / W;
    drag.v = gsap.utils.interpolate(drag.v, (-(e.clientX - drag.last) / W) / Math.max(0.008, (now - drag.lt) / 1000), 0.35);
    drag.last = e.clientX; drag.lt = now;
    p = magnet(drag.raw);
  });
  const endDrag = () => {
    if (!drag) return;
    const throwTo = drag.raw + gsap.utils.clamp(-2, 2, drag.v * 0.18); // a flick carries on to the next piece or two
    drag = null; pin.classList.remove('is-drag');
    goTo(Math.round(throwTo));
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  // thumbnails: the shortest way round to that piece
  thumbs.forEach((t, i) => t.addEventListener('click', () => {
    const r = Math.round(p), d = mod(i - mod(r, n) + n / 2, n) - n / 2;
    goTo(r + Math.round(d), 1.2);
  }));
  pin.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') goTo(Math.round(p) + 1);
    if (e.key === 'ArrowLeft') goTo(Math.round(p) - 1);
  });
  pin.tabIndex = 0;
}

/* ------------------------------ 4 · story: six dark close-ups, one chapter each ------------------------------ */

function swapText(sel, text) {
  const box = $(sel).closest('.swap'), kids = [...box.children], old = kids.pop();
  // drop anything still leaving from an earlier swap so lines never pile up
  kids.forEach((k) => { gsap.killTweensOf(k); k.remove(); });
  if (old.textContent === text) return;
  const nu = old.cloneNode(); nu.removeAttribute('style'); nu.textContent = text; box.append(nu);
  gsap.fromTo(nu, { yPercent: 105 }, { yPercent: 0, duration: 0.8, ease: 'expo.out' });
  gsap.to(old, { yPercent: -105, duration: 0.8, ease: 'expo.out', overwrite: true, onComplete: () => old.remove() });
}

function initStory() {
  const slides = $$('.story__slide'), thumbs = $$('.card__thumb img'), n = slides.length, card = $('.story .card');
  card.href = pieceUrl(CHAPTERS[0].id);
  card.style.setProperty('--p', 1 / n);
  followCard(card);
  gsap.set(thumbs.slice(1), { clipPath: 'inset(100% 0 0 0)' });
  // each still is wiped up over the last as the pinned section scrolls; the photographs themselves stay still
  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: '.story', start: 'top top', end: '+=' + (n - 1) * 75 + '%', pin: true, scrub: 0.8,
      onUpdate: (st) => setChapter(Math.min(n - 1, Math.floor(st.progress * (n - 1) + 0.5))),
    },
  });
  for (let i = 1; i < n; i++) {
    const at = i - 0.75;
    tl.to(slides[i], { clipPath: 'inset(0% 0 0 0)', duration: 1 }, at)
      .fromTo($('img', slides[i]), { scale: 1.12 }, { scale: 1, duration: 1 }, at)
      .to(thumbs[i], { clipPath: 'inset(0% 0 0 0)', duration: 0.8 }, at + 0.15);
  }
  tl.to({}, { duration: 0.25 });

  let current = 0;
  function setChapter(i) {
    if (i === current) return;
    current = i;
    const c = CHAPTERS[i];
    $('.card__idx').textContent = String(i + 1).padStart(2, '0');
    card.style.setProperty('--p', (i + 1) / n);
    swapText('.card__price', c.price);
    card.href = pieceUrl(c.id);
    card.setAttribute('aria-label', `${c.name} — view details`);
    swapText('.card__title', c.title);
    swapText('.card__desc', c.desc);
    swapText('.card__cat', c.cat);
    swapText('.card__date', c.date);
  }
}

// the card floats after the cursor: it leans toward the pointer, lags behind it and tilts with its speed
function followCard(card) {
  if (reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const sec = $('.story');
  let x = 0, y = 0, tx = 0, ty = 0, vx = 0, inside = false;
  sec.addEventListener('pointermove', (e) => {
    inside = true;
    const r = card.getBoundingClientRect();
    // the card's resting centre, without the offset it currently carries
    const rx = r.left + r.width / 2 - x, ry = r.top + r.height / 2 - y;
    const maxX = (innerWidth - r.width) / 2 - 16, maxY = ry - r.height / 2 - 80;
    tx = gsap.utils.clamp(-maxX, maxX, (e.clientX - rx) * 0.55);
    ty = gsap.utils.clamp(-maxY, 24, (e.clientY - ry) * 0.55);
  });
  sec.addEventListener('pointerleave', () => { inside = false; tx = ty = 0; });
  gsap.ticker.add((time, dms) => {
    const k = 1 - Math.exp(-dms / 140), px = x;
    x += (tx - x) * k; y += (ty - y) * k;
    vx += ((x - px) - vx) * 0.2;
    if (!inside && Math.abs(x) + Math.abs(y) < 0.1) return;
    card.style.setProperty('--fx', `${x.toFixed(1)}px`);
    card.style.setProperty('--fy', `${y.toFixed(1)}px`);
    card.style.setProperty('--fr', `${gsap.utils.clamp(-2.5, 2.5, vx * 0.2).toFixed(2)}deg`);
  });
}

/* ------------------------------ 5 · everyday: pieces on three sprung cords, turned by dragging ------------------------------ */

function initEveryday() {
  const sec = $('.everyday'), list = $('.everyday__pieces'), svg = $('.everyday__cords');
  const ROWS = 3, LEN = 44;
  // the three cords, then each piece's own thread with the knot that ties it on
  svg.innerHTML = '<path></path>'.repeat(ROWS) + '<path class="everyday__thread"></path><circle class="everyday__knot" r="3.5"></circle>'.repeat(EVERYDAY.length);
  const paths = $$('path', svg), threads = $$('.everyday__thread', svg), knots = $$('.everyday__knot', svg);
  list.innerHTML = EVERYDAY.map(({ name, mat, price }) => `
    <li class="piece">
      <canvas class="piece__view" width="300" height="300" tabindex="0" aria-label="${name}, ${mat}, ${price}. Drag or use the arrow keys to turn, Enter for details."></canvas>
      <div class="piece__meta"><p class="piece__name">${name}</p><p class="mono piece__price">${price}</p><p class="mono piece__mat">${mat}</p></div>
    </li>`).join('');
  const items = $$('.piece', list);

  /* -- the cords: a damped string of point masses with fixed ends; nodes move only vertically and the
        nodes carrying pieces are heavier. Each piece hangs from its node on its own thread: a short chain
        of light points (Verlet) that will not stretch but can go slack, so it bends, droops and trails
        behind as the cord bounces, and a heavy point at its foot that is the piece itself. -- */
  const N = 61, K = 1100, DAMP = 3.6, PIECE_MASS = 3.5;
  const ropes = Array.from({ length: ROWS }, (_, r) => ({
    y: 0, path: paths[r], d: new Float32Array(N), v: new Float32Array(N), f: new Float32Array(N), m: new Float32Array(N).fill(1), hang: [],
  }));
  const SEG = 8, G = 2400;
  EVERYDAY.forEach(({ cord }, i) => ropes[cord].hang.push({
    el: items[i], thread: threads[i], knot: knots[i], i, pts: null, th: 0, kick: 0, hook: 0.115,
  }));
  let W = 0, sag = 0, dx = 0, visible = false;
  function measure() {
    W = sec.clientWidth; dx = (W + 40) / (N - 1);
    sag = gsap.utils.clamp(24, 56, W * 0.035);
    // rows are spaced by the pieces' own height, so the grid stays even at any width
    // the first cord hangs a fixed breath below the section's label row, so the rhythm holds at any height
    const head = $('.everyday__head'), headBottom = head.offsetTop + head.offsetHeight;
    const ps = items[0].offsetWidth, gap = ps + LEN + 84 + sag, top = headBottom + (W < 760 ? 48 : 64);
    ropes.forEach((rope, r) => { rope.y = top + r * gap; });
    sec.style.height = `${top + ROWS * gap + 40}px`;
    const slots = W < 760 ? [0.14, 0.38, 0.62, 0.86] : [0.2, 0.4, 0.6, 0.8]; // an even 4 × 3 grid
    ropes.forEach((rope) => {
      rope.m.fill(1);
      rope.hang.forEach((h, k) => { h.node = Math.round(((slots[k] * W + 20) / dx)); rope.m[h.node] = PIECE_MASS; h.pts = null; }); // threads re-hang plumb at the new size
    });
    ScrollTrigger.refresh();
  }
  const xAt = (i) => i * dx - 20;
  const rest = (i) => { const u = gsap.utils.clamp(0, 1, xAt(i) / W); return sag * 4 * u * (1 - u); };
  const yAt = (rope, i) => rope.y + rest(i) + rope.d[i];
  measure();
  window.addEventListener('resize', measure);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(sec);

  // a soft press rather than a blow: a downward pull that builds and fades over ~0.15 s, spread over a few nodes
  function press(rope, h, strength, dir) {
    for (let k = -3; k <= 3; k++) rope.f[h.node + k] += 9000 * strength * Math.exp(-(k * k) / 3);
    h.kick += 34 * strength * dir; // and a nudge on the piece, the way the pointer came in (px/s)
  }

  // one step of a thread: the top follows the cord, every point falls and coasts, then the segments are pulled
  // back to length — only ever shortened, never pushed apart, so a thread that is not under load simply goes slack
  const segLen = LEN / SEG;
  function threadStep(hg, x0, y0, h, air) {
    const p = hg.pts, last = p.length - 1;
    p[0].x = x0; p[0].y = y0;
    for (let k = 1; k <= last; k++) {
      const q = p[k], keep = k === last ? 0.993 : 0.985; // the piece keeps its swing longer than the light thread
      let vx = (q.x - q.px) * keep, vy = (q.y - q.py) * keep;
      if (k === last) { vx += hg.kick * h + air * h * h; hg.kick = 0; } // kick is a velocity, air a gentle force
      q.px = q.x; q.py = q.y;
      q.x += vx; q.y += vy + G * h * h;
    }
    for (let it = 0; it < 12; it++) {
      for (let k = 1; k <= last; k++) {
        const a = p[k - 1], b = p[k], ddx = b.x - a.x, ddy = b.y - a.y, d = Math.hypot(ddx, ddy) || 1e-6;
        if (d <= segLen) continue;
        const wa = k === 1 ? 0 : 1, wb = k === last ? 0.06 : 1, c = (d - segLen) / d / (wa + wb);
        a.x += ddx * c * wa; a.y += ddy * c * wa; b.x -= ddx * c * wb; b.y -= ddy * c * wb;
      }
      // a thread has a little stiffness: it bends in curves, not sharp kinks
      for (let k = 1; k < last; k++) {
        const a = p[k - 1], b = p[k], c2 = p[k + 1], mx = (a.x + c2.x) / 2, my = (a.y + c2.y) / 2;
        b.x += (mx - b.x) * 0.08; b.y += (my - b.y) * 0.08;
      }
    }
  }
  ropes.forEach((rope) => rope.hang.forEach((h) => {
    h.el.addEventListener('pointerenter', (e) => press(rope, h, 1, Math.sign(e.movementX) || 1));
    $('.piece__view', h.el).addEventListener('focus', () => press(rope, h, 0.6, 1));
  }));

  let t = 0;
  gsap.ticker.add((time, dms) => {
    if (!visible || !W) return;
    const dt = Math.min(dms, 50) / 1000, steps = Math.ceil(dt / (1 / 240)), h = dt / steps;
    t += dt;
    for (const rope of ropes) {
      const { d, v, f, m } = rope;
      for (let s = 0; s < steps; s++) {
        for (let i = 1; i < N - 1; i++) {
          // a breath of air keeps the cord from ever being quite still
          const air = Math.sin(t * 0.8 + i * 0.12 + rope.y * 0.01) * 1.4;
          v[i] += ((K * (d[i - 1] + d[i + 1] - 2 * d[i]) + air + f[i]) / m[i] - DAMP * v[i]) * h;
        }
        for (let i = 1; i < N - 1; i++) d[i] += v[i] * h;
      }
      const fade = Math.exp(-dt * 16);
      for (let i = 0; i < N; i++) f[i] *= fade;

      let path = '';
      for (let i = 0; i < N; i++) path += `${i ? 'L' : 'M'}${xAt(i).toFixed(1)} ${yAt(rope, i).toFixed(1)}`;
      rope.path.setAttribute('d', path);
      for (const hg of rope.hang) {
        const n = hg.node, x0 = xAt(n), y0 = yAt(rope, n);
        if (!hg.pts) hg.pts = Array.from({ length: SEG + 1 }, (_, k) => ({ x: x0, y: y0 + k * segLen, px: x0, py: y0 + k * segLen }));
        // a breath of air rocks the piece a very little (a weight on a thread hangs plumb, whatever the cord's slope)
        const air = Math.sin(t * 0.7 + hg.i * 1.9) * 14;
        for (let s = 0; s < steps; s++) threadStep(hg, x0, y0, h, air);
        // draw the thread through its points as a smooth curve, and tie the knot on the cord
        const p = hg.pts, last = p[p.length - 1], prev = p[p.length - 2];
        let dPath = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
        for (let k = 1; k < p.length - 1; k++) {
          const mx = (p[k].x + p[k + 1].x) / 2, my = (p[k].y + p[k + 1].y) / 2;
          dPath += `Q${p[k].x.toFixed(1)} ${p[k].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
        }
        dPath += `L${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
        hg.thread.setAttribute('d', dPath);
        hg.knot.setAttribute('cx', x0.toFixed(1)); hg.knot.setAttribute('cy', y0.toFixed(1));
        // the piece hangs from the thread's foot, turned the way the last stretch of thread pulls it
        const want = Math.atan2(-(last.x - prev.x), last.y - prev.y);
        hg.th += (want - hg.th) * Math.min(1, dt * 14);
        const ps = hg.el.offsetWidth, hookPx = hg.hook * ps;
        hg.el.style.transformOrigin = `50% ${hookPx.toFixed(1)}px`;
        hg.el.style.transform = `translate3d(${(last.x - ps / 2).toFixed(1)}px, ${(last.y - hookPx).toFixed(1)}px, 0) rotate(${(hg.th * 57.3).toFixed(2)}deg)`;
      }
    }
  });

  /* -- a small "details" label trails the cursor over a piece; a click (not a drag) opens the piece -- */
  const cta = $('.everyday__cta');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let cx = 0, cy = 0, tx = 0, ty = 0, over = null, hide = 0;
  items.forEach((item, i) => {
    const view = $('.piece__view', item), url = pieceUrl(EVERYDAY[i].id);
    let down = null;
    view.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    view.addEventListener('click', (e) => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && performance.now() - down.t < 400) location.href = url;
      down = null;
    });
    view.addEventListener('keydown', (e) => { if (e.key === 'Enter') location.href = url; });
    if (!fine) return;
    // moving from one piece to the next keeps the label up, so it glides across instead of blinking out
    item.addEventListener('pointerenter', (e) => {
      clearTimeout(hide);
      if (!cta.classList.contains('is-on')) { cx = tx = e.clientX; cy = ty = e.clientY; }
      over = item; cta.classList.add('is-on');
    });
    item.addEventListener('pointerleave', () => {
      if (over !== item) return;
      over = null; hide = setTimeout(() => cta.classList.remove('is-on'), 260);
    });
  });
  if (fine) {
    window.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; });
    gsap.ticker.add((time, dms) => {
      if (!over && !cta.classList.contains('is-on')) return;
      const k = 1 - Math.exp(-dms / 130);
      cx += (tx - cx) * k; cy += (ty - cy) * k;
      cta.style.transform = `translate3d(${cx + 14}px, ${cy + 14}px, 0)`;
    });
  }

  // render the turntables only when the section is about to be seen
  let started = false;
  new IntersectionObserver(([en], io) => {
    if (!en.isIntersecting || started) return;
    started = true; io.disconnect();
    renderTurntables(EVERYDAY.map(({ type, finish }) => ({ type, finish })), { size: 300, frames: 36 })
      .then((sheets) => sheets.forEach((sh, i) => mount(items[i], sh)))
      .catch((err) => console.warn('turntables failed', err));
  }, { rootMargin: '600px 0px' }).observe(list);

  function mount(item, { sheet, size, frames, cols }) {
    const view = $('.piece__view', item), ctx = view.getContext('2d');
    // where the thread ties on: the first solid pixel down the middle of the piece (its top stays put as it turns)
    const hg = ropes.flatMap((r) => r.hang).find((x) => x.el === item);
    if (hg) {
      const px = sheet.getContext('2d').getImageData(0, 0, size, size).data;
      let top = -1;
      for (let y = 0; y < size * 0.5 && top < 0; y++) {
        for (let x = Math.floor(size * 0.47); x <= Math.ceil(size * 0.53); x++) if (px[(y * size + x) * 4 + 3] > 90) { top = y; break; }
      }
      if (top >= 0) hg.hook = (top + 1.5) / size;
    }
    let frame = -1, spin = 0, vel = 0, drag = null;
    const draw = (f) => {
      if (f === frame) return;
      frame = f;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(sheet, (f % cols) * size, Math.floor(f / cols) * size, size, size, 0, 0, size, size);
    };
    draw(0); item.classList.add('is-ready');
    // a drag across the piece's own width turns it about half way; let go and it coasts to a stop
    const perPx = () => frames / (view.clientWidth * 2);
    view.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX, t: performance.now() }; vel = 0;
      try { view.setPointerCapture(e.pointerId); } catch {}
      item.classList.add('is-drag');
    });
    view.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const now = performance.now(), d = (e.clientX - drag.x) * perPx();
      spin += d; vel = gsap.utils.interpolate(vel, d / Math.max(0.008, (now - drag.t) / 1000), 0.4);
      drag.x = e.clientX; drag.t = now;
    });
    const up = () => { if (!drag) return; if (performance.now() - drag.t > 90) vel = 0; drag = null; item.classList.remove('is-drag'); };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { vel += frames * 0.6; e.preventDefault(); }
      if (e.key === 'ArrowLeft') { vel -= frames * 0.6; e.preventDefault(); }
    });
    gsap.ticker.add((time, dms) => {
      const dt = dms / 1000;
      if (!drag && Math.abs(vel) > 0.05) { spin += vel * dt; vel *= Math.exp(-dt * 2.6); }
      draw(((Math.round(spin) % frames) + frames) % frames);
    });
  }
}

// the intro drawing: the ring is drawn as it comes into view, then measured — the diameter line opens from the
// centre, the pins set, the wall is marked and the figure counts up; a point of light keeps travelling the rim
function initIntroPlate() {
  const plate = $('.intro__plate');
  if (!plate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const count = $('.intro__count', plate), n = { v: 0 };
  count.textContent = '0';
  // the measuring marks start folded away; GSAP sets their origins in the drawing's own space
  gsap.set('.intro__dim--d', { scaleX: 0, transformOrigin: '50% 50%' });
  gsap.set('.intro__dim--w', { scaleY: 0, transformOrigin: '50% 0%' });
  gsap.set('.intro__pin', { scale: 0, transformOrigin: '50% 50%' });
  gsap.timeline({ scrollTrigger: { trigger: plate, start: 'top 75%' }, onComplete: () => plate.classList.add('is-drawn') })
    .to('.intro__ring--out', { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' })
    .to('.intro__depth', { opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power2.out' }, 0.9)
    .to('.intro__ring--in', { opacity: 0.5, duration: 0.8 }, 0.9)
    .to('.intro__dim--d', { scaleX: 1, duration: 0.9, ease: 'expo.out' }, 1.2)
    .to('.intro__pin', { scale: 1, duration: 0.5, stagger: 0.08, ease: 'back.out(3)' }, 1.5)
    .to(n, { v: 62, duration: 1.1, ease: 'power3.out', onUpdate: () => { count.textContent = Math.round(n.v); } }, 1.4)
    .to('.intro__dim--w', { scaleY: 1, duration: 0.6, ease: 'expo.out' }, 1.7)
    .to('.intro__tag', { opacity: 1, duration: 0.7, stagger: 0.12 }, 1.5)
    .from('.intro__tag', { y: 8, duration: 0.7, stagger: 0.12, ease: 'expo.out', clearProps: 'transform' }, 1.5);

  // the back edge slides against the face as the cursor moves, so the ring seems to turn in space
  if (!matchMedia('(hover: hover)').matches) return;
  const back = $$('.intro__backrim, .intro__backhole', plate);
  const sx = gsap.quickTo(back, 'x', { duration: 1.1, ease: 'power3.out' });
  const sy = gsap.quickTo(back, 'y', { duration: 1.1, ease: 'power3.out' });
  $('.intro').addEventListener('pointermove', (e) => {
    const r = plate.getBoundingClientRect(), clamp = gsap.utils.clamp(-1, 1);
    sx(-clamp((e.clientX - r.left - r.width / 2) / r.width) * 8);
    sy(-clamp((e.clientY - r.top - r.height / 2) / r.height) * 8);
  });
}
