(() => {
  gsap.registerPlugin(ScrollTrigger);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const map = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const $ = s => document.querySelector(s);

  /* ---- Smooth scroll ---- */
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lenis = new Lenis({ lerp: RM ? 1 : 0.085, smoothWheel: !RM });  // a touch more glide; off for reduced motion
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const el = $(id); if (!el) return;
    e.preventDefault(); lenis.scrollTo(el, { duration: 1.6 });
  }));

  /* ---- Elements ---- */
  const nav = $('#nav');
  const hero = $('#hero'), heroVideo = $('.hero__video');
  const numbers = $('#numbers');
  const lineup = $('#lineup'), track = $('#track');
  const cols = [...document.querySelectorAll('.lu-col')], scenes = [...document.querySelectorAll('.lu-scene')];
  const base = $('.lu-base'), sticky = $('.lineup__sticky'), stage = $('.lu-stage'), stageIn = $('.lu-stage__in'), revealImg = $('.lu-reveal__media');
  // one slate family, stepping darker column by column, so neighbours never clash
  const TONES = ['228,230,233', '205,207,210', '244,245,246', '191,193,197', '239,208,200'];   // silver, black, white, black, red paint
  scenes.forEach((l, i) => l.style.setProperty('--tone', TONES[i]));

  /* ---- Stack geometry: hero (top layer) lifts off numbers, numbers lifts off the lineup ----
     lineup height = 1 screen sticky + 1 screen under the numbers + column travel + closing panel */
  let vh = innerHeight, W = innerWidth, desk = true, colW = 0, travel = 0, Lcol = 0, hold = 0, lt = 0;
  function layout() {
    vh = innerHeight; desk = innerWidth > 820;
    W = sticky.clientWidth || innerWidth;               // visible width (no scrollbar), so column windows meet with no gap
    colW = W / 2.5;                                     // about 2.5 columns per screen
    lineup.style.setProperty('--colw', colW + 'px');
    lineup.style.setProperty('--stagew', W + 'px');
    // cars stand on a floor just above the tallest card, so they sit low but never touch it
    const cardH = Math.max(...[...document.querySelectorAll('.lu-card')].map(c => c.offsetHeight));
    lineup.style.setProperty('--floor', (cardH + 16 + vh * 0.025) + 'px');
    travel = W + cols.length * colW;
    Lcol = travel * 0.9;
    hold = vh * 0.6;                                    // time on the launch card before the section releases
    lineup.style.height = desk ? (vh + Lcol + hold) + 'px' : 'auto';
    lt = lineup.offsetTop;
    ScrollTrigger.refresh();
  }
  layout();
  addEventListener('resize', layout);
  addEventListener('load', layout);

  // anchors that live inside the pinned scenes
  const jump = { '#lineup': () => lt, '#updates': () => lt + Lcol + hold * 0.3 };
  document.querySelectorAll('a[href="#lineup"], a[href="#updates"]').forEach(a => a.addEventListener('click', e => {
    if (!desk) return;
    e.preventDefault(); e.stopImmediatePropagation();
    lenis.scrollTo(jump[a.getAttribute('href')](), { duration: 1.6 });
  }, true));

  /* ---- Signature seven-slot mark on every card; the lit slot is the card's index in its set ---- */
  const slots = (el, on) => {
    const s = document.createElement('span'); s.className = 'slots'; s.setAttribute('aria-hidden', 'true');
    for (let k = 0; k < 7; k++) { const i = document.createElement('i'); if (k === on) i.className = 'on'; s.appendChild(i); }
    el.appendChild(s);
  };
  document.querySelectorAll('.ccard').forEach((c, i) => slots(c, i));
  { const o = $('.own__panel--olive'); if (o) { slots(o, 3); o.prepend(o.lastChild); } }
  document.querySelectorAll('.spec-card, .bento__form, .bento__dealer').forEach((c, i) => slots(c, [3, 0, 1][i]));
  slots($('.lu-reveal__card'), 6);                       // the next Lode: the slot still to come

  /* ---- Heading reveal (United Carriers): every heading line sweeps from faint to its colour through a rust glow ---- */
  const glowIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    glowIO.unobserve(e.target);
    e.target.querySelectorAll('.glow').forEach(g => g.classList.add('is-in'));
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.hero__title, .t-h2, .numbers__statement, .spotlight__title, .ride__title, .lu-reveal__card h3, .ccard__title').forEach(h => {
    [...h.childNodes].forEach(n => {
      let span = n;
      if (n.nodeType === 3) { if (!n.textContent.trim()) return; span = document.createElement('span'); n.replaceWith(span); span.appendChild(n); }
      if (span.nodeType !== 1) return;
      const c = getComputedStyle(span).color;                                   // final colour = the colour it already has
      const m = c.match(/[\d.]+/g); const a = m[3] !== undefined ? +m[3] : 1;
      span.style.setProperty('--c-end', c);
      span.style.setProperty('--c-start', `rgba(${m[0]},${m[1]},${m[2]},${(a * 0.16).toFixed(3)})`);
      span.classList.add('glow');
    });
    glowIO.observe(h);
  });

  /* ---- Small screens: menu button opens the drawer ---- */
  const menuBtn = $('.nav__menu');
  const drawer = $('.nav__drawer');
  const setMenu = (open, back) => {
    nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.classList.toggle('menu-open', open);
    open ? lenis.stop() : lenis.start();
    if (open) { nav.classList.remove('is-hidden'); const f = drawer.querySelector('a'); f && setTimeout(() => f.focus({ preventScroll: true }), 60); }
    else if (back) menuBtn.focus({ preventScroll: true });
  };
  menuBtn.setAttribute('aria-controls', 'navDrawer'); drawer.id = 'navDrawer';
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true); });
  drawer.addEventListener('focusout', e => { if (nav.classList.contains('is-open') && !nav.contains(e.relatedTarget)) setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 1180 && nav.classList.contains('is-open')) setMenu(false); });
  document.querySelectorAll('.nav__drawer a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---- Nav: Heart pattern, hides going down, returns going up ---- */
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-top', scroll < 220);
    const down = scroll > lastY;
    if (Math.abs(scroll - lastY) > 4 && !nav.classList.contains('is-open')) nav.classList.toggle('is-hidden', down && scroll > 160);
    lastY = scroll;
  });

  /* ---- Showroom (Forge): a pool of light follows the cursor through the dark room ---- */
  const rv = document.querySelector('.lu-reveal'), spot = document.querySelector('.lu-spot');
  if (rv && spot) {
    const p = { x: .22, y: .58, tx: .22, ty: .58 };             // rests on the left car until the cursor arrives
    spot.classList.add('is-on');
    const media = rv.querySelector('.lu-reveal__media');
    // the photo layer is scaled during the wipe, so measure it rather than the box
    rv.addEventListener('pointermove', e => { const r = media.getBoundingClientRect(); p.tx = (e.clientX - r.left) / r.width; p.ty = (e.clientY - r.top) / r.height; });
    gsap.ticker.add(() => {
      const dx = p.tx - p.x, dy = p.ty - p.y;
      if (Math.abs(dx) + Math.abs(dy) < .0005) return;
      p.x += dx * .3; p.y += dy * .3;
      rv.style.setProperty('--mx', (p.x * 100).toFixed(2) + '%'); rv.style.setProperty('--my', (p.y * 100).toFixed(2) + '%');
    });
  }

  /* ---- Numbers count up once the hero starts lifting ---- */
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    countIO.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('en-US') });
  }), { rootMargin: '0px 0px -15% 0px' });
  document.querySelectorAll('.count').forEach(el => countIO.observe(el));

  /* ---- One frame loop drives every scroll-linked visual ---- */
  gsap.ticker.add(() => {
    const y = lenis.scroll ?? scrollY;

    // Hero: the film eases in slightly; title and card stay put (no fade)
    if (!RM) heroVideo.style.transform = `scale(${1.02 + map(y, 0, vh) * 0.06})`;

    if (!desk) return;

    // Lineup columns: transforms only (GPU-composited), nothing repaints while scrolling.
    // The track moves; each column's scene is moved back by the same amount so the car stays centred on screen.
    // Past Gladiator's right edge the stage box slides left while its content slides right: the showroom wipes in behind.
    const s = y - lt;
    const p = clamp(s / Lcol, 0, 1);
    const x0 = W - p * travel;
    const edge = clamp(x0 + cols.length * colW, 0, W);
    const cut = W - edge;
    stage.style.transform = `translate3d(${-cut}px,0,0)`;
    stageIn.style.transform = `translate3d(${cut}px,0,0)`;
    track.style.transform = `translate3d(${x0}px,0,0)`;
    scenes.forEach((sc, i) => { sc.style.transform = `translate3d(${-(x0 + i * colW)}px,0,0)`; });
    const tx = -cut;
    revealImg.style.transform = `scale(${1.12 + (tx / W) * 0.12})`;
  });

  /* ---- Hero model card: one model at a time, label + name + one button ---- */
  const SLIDES = [
    { label: 'Orders open', model: 'Lode Atlas', img: 'assets/img/hc-1.jpg?v=1', btn: ['Reserve', '#visit'] },
    { label: 'Route Rated®', model: 'Lode Ridge', img: 'assets/img/hc-2.jpg?v=1', btn: ['Ride along', '#visit'] },
    { label: 'Electric day cab', model: 'Lode Vela', img: 'assets/img/hc-3.jpg?v=1', btn: ['Get a quote', '#visit'] }
  ];
  const hc = $('.hcard'), hcBar = $('#hcBar'), hcBtn = $('#hcBtn');
  let si = 0, barTw;
  function showSlide(i) {
    si = (i + SLIDES.length) % SLIDES.length;
    const d = SLIDES[si];
    hc.classList.add('is-swap');
    setTimeout(() => {
      $('#hcLabel').textContent = d.label; $('#hcModel').textContent = d.model; $('#hcImg').src = d.img;
      hcBtn.querySelector('span').textContent = d.btn[0]; hcBtn.setAttribute('href', d.btn[1]);
      hc.classList.remove('is-swap');
    }, 350);
    if (barTw) barTw.kill();
    barTw = gsap.fromTo(hcBar, { scaleX: 0 }, { scaleX: 1, duration: 6, ease: 'none', onComplete: () => showSlide(si + 1) });
  }
  hc.addEventListener('mouseenter', () => barTw && barTw.pause());
  hc.addEventListener('mouseleave', () => barTw && barTw.resume());
  hc.addEventListener('focusin', () => barTw && barTw.pause());
  hc.addEventListener('focusout', () => barTw && barTw.resume());
  if (!RM) barTw = gsap.fromTo(hcBar, { scaleX: 0 }, { scaleX: 1, duration: 6, ease: 'none', onComplete: () => showSlide(1) });   // reduced motion: no auto-advance

  /* ---- Capability carousel: drag, arrows, dots, + detail modal ---- */
  const capVp = $('#capViewport'), capCards = [...document.querySelectorAll('.ccard')], dots = $('#capDots');
  capCards.forEach(() => dots.appendChild(document.createElement('i')));
  const step = () => capCards[0].getBoundingClientRect().width + 8;
  const goTo = i => capVp.scrollTo({ left: clamp(i, 0, capCards.length - 1) * step(), behavior: 'smooth' });
  const cur = () => Math.round(capVp.scrollLeft / step());
  $('#capPrev').onclick = () => goTo(cur() - 1);
  $('#capNext').onclick = () => goTo(cur() + 1);
  const syncDots = () => { const i = cur(); [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i)); };
  capVp.addEventListener('scroll', syncDots, { passive: true }); syncDots();
  capVp.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation(); }, { passive: true });

  let drag = null;
  capVp.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.target.closest('.ccard__plus')) return;
    drag = { x: e.clientX, left: capVp.scrollLeft, lastX: e.clientX, lastT: performance.now(), v: 0, moved: false };
    capVp.setPointerCapture(e.pointerId);
  });
  capVp.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 4) { drag.moved = true; capVp.classList.add('is-drag'); }
    if (!drag.moved) return;
    const now = performance.now();
    drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT);
    drag.lastX = e.clientX; drag.lastT = now;
    capVp.scrollLeft = drag.left - dx;
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) return;
    const fling = clamp(-d.v * 0.9, -1, 1);                     // a quick flick moves one card
    goTo(Math.round(capVp.scrollLeft / step() + fling));
    setTimeout(() => capVp.classList.remove('is-drag'), 650);
  };
  capVp.addEventListener('pointerup', endDrag);
  capVp.addEventListener('pointercancel', endDrag);

  const DETAIL = [
    'Lidar, imaging radar and long-range cameras overlap so that each one covers the others when it struggles: radar through fog and spray, lidar in full dark, cameras for colour and signs.',
    'The Lode Driver predicts what every vehicle around it will do up to a kilometre ahead and plans for the heavy, slow physics of a 40-tonne load: braking early, merging wide, never rushing.',
    'Steering, braking, power and compute each have an independent backup. If anything fails, the truck pulls over to a safe stop on its own and calls the remote assist team.',
    'The Route Rated® badge means the truck passed five tests: night driving, adverse weather, mountain grades, dense traffic and safe stops, in simulation and on closed tracks before public roads.'
  ];
  const modal = $('#capModal');
  capCards.forEach((c, i) => c.querySelector('.ccard__plus').addEventListener('click', () => {
    modal.querySelector('.modal__title').textContent = c.querySelector('.ccard__title').textContent;
    modal.querySelector('.modal__img').src = c.querySelector('img').src;
    modal.querySelector('.modal__text').textContent = DETAIL[i];
    modal.style.visibility = ''; modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); lenis.stop();
    modal.querySelector('.modal__img').alt = c.querySelector('img').alt;
    opener = c.querySelector('.ccard__plus'); modal.querySelector('.modal__close').focus({ preventScroll: true });
  }));
  let opener = null;
  const box = modal.querySelector('.modal__box');
  box.setAttribute('aria-labelledby', 'capModalTitle'); modal.querySelector('.modal__title').id = 'capModalTitle';
  modal.style.visibility = 'hidden';
  modal.addEventListener('transitionend', () => { if (!modal.classList.contains('is-open')) modal.style.visibility = 'hidden'; });
  const close = () => {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); lenis.start();
    if (RM) modal.style.visibility = 'hidden';
    if (opener) opener.focus({ preventScroll: true });
  };
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.modal__close')) close(); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab' && modal.classList.contains('is-open')) { e.preventDefault(); modal.querySelector('.modal__close').focus(); }   // one focusable control: keep focus in the dialog
  });

  /* ---- Spotlight parallax ---- */
  if (!RM) gsap.fromTo('.spotlight__hero img', { yPercent: -12 }, { yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '.spotlight__hero', start: 'top bottom', end: 'bottom top', scrub: true } });

  document.querySelectorAll('video[autoplay]').forEach(v => { v.muted = true; const p = v.play(); if (p) p.catch(() => {}); });
})();
