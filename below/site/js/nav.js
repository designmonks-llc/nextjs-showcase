/* The bar at the top. At the start, on the way up and under the mouse it shows the links. On the way down it folds to the essentials:
   how deep, where, and book. The ring round the wave shows how far down the page you are. Pointing at a link opens a small preview. */
(() => {
  const B = window.BELOW, $ = s => document.querySelector(s), nav = $('#nav'), bar = $('#bar'), links = $('#links'), glide = links.querySelector('.glide'), ring = $('#navRing'), peek = $('#peek'), big = $('#nowBig'), sub = $('#nowSub'), nowBox = $('#navNow');
  const wide = matchMedia('(min-width:941px)'), mouse = matchMedia('(hover:hover)'), LEN = ring.getTotalLength(); ring.style.strokeDasharray = LEN;

  /* fold and unfold. both parts have a measured width, so the bar always closes tightly round what it shows */
  const parts = [...bar.querySelectorAll('.fold')], fit = () => { if (!wide.matches) { parts.forEach(p => { p.style.width = ''; }); return; } const s = nav.classList.contains('slim'); parts.forEach(p => { p.style.width = (p.classList.contains('f-now') === s ? Math.ceil(p.firstElementChild.offsetWidth / 6) * 6 : 0) + 'px'; }); };
  let y0 = scrollY, up = 0, inside = false, slim = null;
  function fold() {
    const y = scrollY, d = y - y0; y0 = y; up = d < 0 ? up - d : d > 0 ? 0 : up; if (Math.abs(d) > innerHeight * 1.5) up = 0;
    const s = !(y < innerHeight * .35 || up > 140 || inside); if (s !== slim) { slim = s; nav.classList.toggle('slim', s); fit(); if (s) hush(); setTimeout(place, 40); setTimeout(place, 620); }
    const max = document.documentElement.scrollHeight - innerHeight; ring.style.strokeDashoffset = LEN * (1 - (max > 0 ? Math.min(1, y / max) : 0));
  }
  addEventListener('scroll', fold, { passive: true }); let leave; bar.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(leave); inside = true; fold(); }); nav.addEventListener('pointerleave', () => { leave = setTimeout(() => { inside = false; fold(); hush(); }, 260); });
  bar.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { inside = true; fold(); } }); bar.addEventListener('focusout', e => { if (!bar.contains(e.relatedTarget)) { inside = false; fold(); hush(); } });

  /* the soft plate behind the open section */
  function place() { const a = links.querySelector('.here'); if (!a || !wide.matches) { glide.style.opacity = 0; return; } glide.style.opacity = 1; glide.style.width = a.offsetWidth + 'px'; glide.style.transform = `translateX(${a.offsetLeft}px)`; }
  new MutationObserver(place).observe(links, { subtree: true, attributes: true, attributeFilter: ['class'] }); addEventListener('resize', () => { fit(); place(); }); document.fonts.ready.then(() => { fit(); place(); });

  /* previews */
  const next = (B.onGlobe || B.upcoming || [])[0], { dm, money } = B.fmt, kit = Math.round([...new Set(B.gear.map(g => g.kind))].reduce((a, k) => a + B.gear.find(g => g.kind === k).price, 0) * .9);
  const SHOW = { next: next && ['air-' + next.placeId, next.item.name, `${dm(next.start)}, ${next.place.name}`], gear: ['bay/mask-black', `Full kit ${money(kit)}`, 'Six pieces, off the shelf on our yacht'], places: ['dahab', 'Five places', 'Sail the map from Gozo to Moalboal'], contact: ['past-04', 'Say hello', document.querySelector('.foot-ask a').textContent] };
  for (const k in SHOW) if (!SHOW[k]) delete SHOW[k]; const keys = Object.keys(SHOW); peek.innerHTML = keys.map(k => `<div class="pk" data-k="${k}"><img alt=""><div><b>${SHOW[k][1]}</b><span>${SHOW[k][2]}</span></div></div>`).join(''); const panes = [...peek.children]; let shut, filled = false;
  const fill = () => { if (filled) return; filled = true; panes.forEach(p => { const s = SHOW[p.dataset.k][0]; p.querySelector('img').src = `img/${s}.${s.startsWith('bay') ? 'webp' : 'jpg'}`; }); };
  function hush() { peek.classList.remove('on'); }
  links.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (!a || e.pointerType !== 'mouse' || !wide.matches || !mouse.matches || nav.classList.contains('slim')) return; clearTimeout(shut); fill(); const k = a.hash.slice(1), was = peek.classList.contains('on'), r = a.getBoundingClientRect(), w = peek.offsetWidth, x = Math.max(16, Math.min(innerWidth - w - 16, r.left + r.width / 2 - w / 2)); if (!was) peek.style.transition = 'none'; peek.style.left = x + 'px'; if (!was) { peek.offsetWidth; peek.style.transition = ''; } panes.forEach(p => p.classList.toggle('on', p.dataset.k === k)); peek.classList.toggle('on', keys.includes(k)); });
  links.addEventListener('pointerleave', () => { shut = setTimeout(hush, 140); }); links.addEventListener('click', () => { hush(); inside = false; });

  /* what the folded bar says: a big word and a small one for every part of the page */
  const zones = [...document.querySelectorAll('main > section, .cave > section, .cave > .foot')], LV = B.levels, at = id => B.places[id] || { name: '', country: '' }; let spot = 'maldives', a0 = '', b0 = '', n = 0;
  const SAY = {
    dive: () => { const d = window.dive.depth, i = LV.reduce((q, l, i) => d >= l.depth - .6 ? i : q, -1); return [Math.round(d) + ' m', d < 1 ? 'Surface' : i < 0 ? 'Going down' : LV[i].where]; },
    globe: () => { spot = window.globe && window.globe.place && window.globe.place() || spot; return [at(spot).name, 'Next dives']; },
    boat: () => ['On board', 'Gear'], places: () => { const p = $('.place.on'); if (p) spot = p.dataset.place; return p ? [at(spot).name, at(spot).country] : ['The map', 'Five places']; },
    events: () => ['Full moon', 'Night dive'], questions: () => ['Questions', 'Before you dive'], book: () => ['Your day', 'Dive pass'], contact: () => ['Hello', 'Write to us']
  };
  (function tick() { requestAnimationFrame(tick); if (n++ % 6) return; const z = zones.filter(q => q.getBoundingClientRect().top < innerHeight * (q.id === 'events' ? -.3 : .45)).pop() || zones[0], [a, b] = (SAY[z.id] || SAY.dive)(); if (a === a0 && b === b0) return; if (a !== a0) { a0 = a; big.textContent = a; } if (b !== b0) { b0 = b; sub.textContent = b; sub.classList.remove('in'); sub.offsetWidth; sub.classList.add('in'); } if (slim) fit(); })();
  fold(); place();
})();
