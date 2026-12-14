/* Cirrus landing — hero */
(() => {
  // ---------- static grain tile ----------
  const g = document.createElement('canvas'); g.width = g.height = 180;
  const gx = g.getContext('2d'), id = gx.createImageData(180, 180);
  for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  gx.putImageData(id, 0, 0);
  document.documentElement.style.setProperty('--grain', `url(${g.toDataURL()})`);

  if (window.lucide) lucide.createIcons();
  // background options for review: ?bg=aurora | clouds | cliffs
  { const bg = new URLSearchParams(location.search).get('bg'); if (bg) { document.querySelector('.hero').classList.add('ink-bg'); const im = document.querySelector('.sky img'); im.src = `img/sky-green-${bg}.jpg`; im.style.objectPosition = { aurora: '50% 78%', clouds: '50% 70%', cliffs: '50% 60%', 'gold-dusk': '50% 78%', 'gold-aurora': '50% 78%', 'ember-dusk': '50% 78%' }[bg] || ''; } }
  gsap.registerPlugin(ScrollTrigger);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- dashboard scale ----------
  const stage = document.querySelector('.stage');
  const fitDash = () => document.documentElement.style.setProperty('--ds', stage.clientWidth / 1200);
  fitDash(); addEventListener('resize', fitDash);

  // ---------- board: one tile per account, the tabs change the lens ----------
  const board = document.getElementById('dash');
  // [name, plan]  then per lens: [value, status, tone]  tone: a = warm, s = calm, e = needs a look
  const ACC = [
    ['Halcyon', 'Scale'], ['Tidewater', 'Growth'], ['Penrose Labs', 'Growth'], ['Kestrel', 'Starter'],
    ['Copperleaf', 'Scale'], ['Mosaic HQ', 'Growth'], ['Fernway', 'Starter'], ['Orbitly', 'Growth'],
    ['Sable & Co', 'Scale'], ['Brightline', 'Starter'], ['Northwind', 'Growth'], ['Lumen', 'Starter'],
    ['Fieldnote', 'Growth'], ['Quarry', 'Scale'],
  ];
  const LENS = {
    mrr: [['$4,980', 'Expanding', 'a'], ['$1,240', 'Steady', 's'], ['$1,180', 'Added seats', 'a'], ['$49', 'Steady', 's'], ['$3,720', 'Steady', 's'], ['$990', 'Downgraded', 'e'], ['$79', 'Trial ended', 'a'],
          ['$1,320', 'Steady', 's'], ['$5,410', 'Expanding', 'a'], ['$49', 'Cancelled', 'e'], ['$1,240', 'Steady', 's'], ['$129', 'Paused', 'e'], ['$860', 'Steady', 's'], ['$4,100', 'Annual', 's']],
    churn: [['3%', 'Healthy', 's'], ['8%', 'Healthy', 's'], ['11%', 'Healthy', 's'], ['46%', 'Quiet 21 days', 'a'], ['5%', 'Healthy', 's'], ['71%', 'Cancelling', 'e'], ['18%', 'New', 's'],
            ['9%', 'Healthy', 's'], ['2%', 'Healthy', 's'], ['100%', 'Gone, price', 'e'], ['14%', 'Healthy', 's'], ['63%', 'Seats unused', 'e'], ['38%', 'Usage down', 'a'], ['4%', 'Healthy', 's']],
    cohorts: [['131%', 'Jan 2025', 'a'], ['104%', 'Mar 2025', 's'], ['118%', 'Jun 2025', 'a'], ['100%', 'Aug 2025', 's'], ['109%', 'Jan 2025', 's'], ['82%', 'Feb 2026', 'e'], ['100%', 'Oct 2026', 's'],
              ['107%', 'Apr 2025', 's'], ['142%', 'Nov 2024', 'a'], ['0%', 'May 2026', 'e'], ['101%', 'Sep 2025', 's'], ['76%', 'Jul 2026', 'e'], ['96%', 'Dec 2025', 's'], ['121%', 'Mar 2024', 'a']],
    billing: [['Paid', 'Nov 1', 's'], ['Paid', 'Nov 3', 's'], ['Paid', 'Nov 4', 's'], ['Retrying', 'Card expired', 'a'], ['Paid', 'Invoice, net 30', 's'], ['Paid', 'Nov 9', 's'], ['Paid', 'Nov 12', 's'],
              ['Failed', 'See card', 'e'], ['Paid', 'Wire', 's'], ['Refunded', '$49', 'a'], ['Paid', 'Nov 14', 's'], ['Retrying', 'Bank decline', 'a'], ['Paid', 'Nov 15', 's'], ['Paid', 'Annual', 's']],
    forecast: [['$5,600', 'Likely upgrade', 'a'], ['$1,240', 'Steady', 's'], ['$1,480', 'Likely upgrade', 'a'], ['$0', 'May leave', 'e'], ['$3,720', 'Renews Feb', 's'], ['$490', 'Downgrade risk', 'e'], ['$129', 'Converting', 'a'],
               ['$1,320', 'Steady', 's'], ['$6,200', 'Renews Jan', 'a'], ['$0', 'Gone', 'e'], ['$1,240', 'Steady', 's'], ['$0', 'May leave', 'e'], ['$860', 'Steady', 's'], ['$4,100', 'Renews Mar', 's']],
  };
  // the grid: 6 x 4. h = hub (2 x 2), a = account, d = dashed open slot, x = quiet empty, y = sync tile
  const MAP = window.BOARD_MAP || ['x', 'a', 'a', 'd', 'a', 'y',
               'a', 'a', 'h', 'h', 'a', 'a',
               'a', 'a', 'h', 'h', 'a', 'x',
               'x', 'a', 'a', 'a', 'a', 'x'];
  const hub = board.querySelector('.hub');
  const tiles = [];
  MAP.forEach((k, i) => {
    if (k === 'h') return;
    const c = document.createElement('div'); c.style.gridArea = `${Math.floor(i / 6) + 1} / ${i % 6 + 1}`;
    if (k === 'a') {
      const n = tiles.length, acc = ACC[n];
      c.className = 'cell acct';
      c.innerHTML = `<div class="a-top"><span class="a-name">${acc[0]}</span><b class="a-val"></b></div>
        <span class="a-cap"></span><dl><div><dt>Plan</dt><dd>${acc[1]}</dd></div><div><dt class="a-lb">Status</dt><dd class="a-st"></dd></div></dl><i class="a-glow"></i>`;
      tiles.push(c);
    } else if (k === 'd') {
      c.className = 'cell open'; c.innerHTML = '<span class="o-plus"><i data-lucide="plus"></i></span><span>Connect Recurly</span>';
    } else if (k === 'y') {
      c.className = 'cell sync';
      c.innerHTML = `<span class="y-head">Sources</span><ul><li><i style="--c:#8B85FF"></i>Stripe<em>1 min</em></li><li><i style="--c:#4FB4A3"></i>Paddle<em>1 min</em></li><li><i style="--c:#E8A04A"></i>Chargebee<em>4 min</em></li></ul>`;
    } else c.className = 'cell';
    board.insertBefore(c, hub);
  });
  if (window.lucide) lucide.createIcons();

  // what the number on a tile means, and what the second line is, for each tab
  const CAP = { mrr: ['MRR', 'Movement'], churn: ['Churn risk', 'Signal'], cohorts: ['Net retention', 'Cohort'], billing: ['Last invoice', 'Detail'], forecast: ['MRR in 6 months', 'Outlook'] };
  const setTiles = (key, first) => {
    LENS[key].forEach((v, i) => {
      if (!tiles[i]) return;
      const c = tiles[i], apply = () => { c.querySelector('.a-val').textContent = v[0]; c.querySelector('.a-st').textContent = v[1]; c.querySelector('.a-cap').textContent = CAP[key][0]; c.querySelector('.a-lb').textContent = CAP[key][1]; c.dataset.t = v[2]; };
      if (first) return apply();
      gsap.to(c, { '--fade': 0, duration: .22, delay: (i % 6) * .03 + Math.floor(i / 6) * .02, onComplete: () => { apply(); gsap.to(c, { '--fade': 1, duration: .35 }); } });
    });
  };

  // hub: one number, a fine bar strip, three plain columns
  const HUB = {
    mrr: { title: 'Monthly recurring revenue', pill: 'Nov 2026', big: '$482,310', delta: '+$29.8K on October', series: [292, 301, 318, 322, 347, 360, 371, 392, 405, 431, 452, 482],
      br: [['New', '$38.2K', 'a'], ['Expansion', '$21.6K', 's'], ['Churned', '−$12.4K', 'e']] },
    churn: { title: 'Net revenue churn', pill: 'Nov 2026', big: '1.8%', delta: 'down from 2.0% in October', series: [3.9, 3.7, 3.8, 3.3, 3.1, 2.9, 2.8, 2.5, 2.4, 2.1, 2.0, 1.8],
      br: [['Cancelled', '1.1%', 'e'], ['Failed card', '0.5%', 'a'], ['Downgrades', '0.2%', 's']] },
    cohorts: { title: 'Net retention, Jan 2026 cohort', pill: '11 months', big: '112%', delta: '214 accounts still paying', series: [100, 98, 99, 101, 103, 102, 104, 106, 107, 109, 110, 112],
      br: [['Scale', '124%', 'a'], ['Growth', '113%', 's'], ['Starter', '94%', 'e']] },
    billing: { title: 'Collected this month', pill: 'Nov 1 to 16', big: '$469,830', delta: '97.4% of what we billed', series: [281, 290, 309, 315, 335, 350, 362, 380, 396, 419, 440, 470],
      br: [['Recovered', '$12.4K', 's'], ['Retrying', '$3.1K', 'a'], ['Lost', '$1.2K', 'e']] },
    forecast: { title: 'Projected MRR, May 2027', pill: '6 months out', big: '$611,000', delta: 'if churn holds at 1.8%', series: [347, 360, 371, 392, 405, 431, 452, 482, 503, 528, 556, 583], proj: 7,
      br: [['Pipeline', '+$64K', 'a'], ['Expansion', '+$41K', 's'], ['Churn', '−$22K', 'e']] },
  };
  const NB = 52, bars = document.getElementById('hBars');
  bars.innerHTML = Array.from({ length: NB }, () => '<i></i>').join('');
  const barEls = [...bars.children];
  const wob = Array.from({ length: NB }, (_, i) => Math.sin(i * 2.7) * .5 + Math.sin(i * 1.3 + 1) * .5);
  const setHub = (key, first) => {
    const h = HUB[key], s = h.series, lo = Math.min(...s), hi = Math.max(...s);
    $('hTitle').textContent = h.title; $('hPill').textContent = h.pill; $('hBig').textContent = h.big; $('hDelta').textContent = h.delta;
    document.getElementById('hBreak').innerHTML = h.br.map(b => `<div data-t="${b[2]}"><span>${b[0]}</span><b>${b[1]}</b></div>`).join('');
    const projFrom = h.proj ? Math.round(NB * h.proj / 12) : NB;
    barEls.forEach((el, i) => {
      const f = i / (NB - 1) * 11, k = Math.min(10, Math.floor(f)), v = s[k] + (s[k + 1] - s[k]) * (f - k);
      const n = .18 + .72 * (v - lo) / (hi - lo || 1) + wob[i] * .06;
      el.className = i === NB - 1 ? 'last' : i >= projFrom ? 'proj' : '';
      gsap.to(el, { scaleY: Math.max(.08, Math.min(1, n)), duration: first ? 0 : .9, delay: first ? 0 : i * .008, ease: 'power3.inOut' });
    });
    if (!first) gsap.fromTo(['#hBig', '#hDelta', '#hBreak > div'], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .5, stagger: .04, ease: 'power2.out' });
  };
  const $ = s => document.getElementById(s);
  const show = (key, first) => { setHub(key, first); setTiles(key, first); };
  show('mrr', true);

  // ---------- tabs: auto-cycle with a progress bar, click to choose ----------
  const btns = [...document.querySelectorAll('.tabs button')];
  btns.forEach(b => { const s = document.createElement('span'); s.className = 'bar'; b.appendChild(s); });
  let idx = 0, prog;
  const go = (i, user) => {
    btns.forEach(b => { b.classList.remove('on'); b.setAttribute('aria-selected', 'false'); }); btns[i].classList.add('on'); btns[i].setAttribute('aria-selected', 'true'); idx = i;
    if (prog) prog.kill(); gsap.set('.tabs .bar', { scaleX: 0 });
    show(btns[i].dataset.tab);
    if (RM) return; // reduced motion: no auto-advance, the chosen tab stays
    prog = gsap.fromTo(btns[i].querySelector('.bar'), { scaleX: 0 }, { scaleX: 1, duration: user ? 9 : 6, ease: 'none', onComplete: () => go((idx + 1) % btns.length) });
  };
  btns.forEach((b, i) => b.addEventListener('click', () => go(i, true)));

  // ---------- intro ----------
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.sky img', { scale: 1.12, duration: 2.4, ease: 'power2.out' }, 0)
    .from('.nav__block', { opacity: 0, y: -12, duration: 1, stagger: .06 }, .2)
    .from('.display .ln>span', { yPercent: 105, duration: 1.1, stagger: .12 }, .25)
    .from('.rise', { opacity: 0, y: 14, duration: .9, stagger: .08 }, .7)
    .from('.stage', { opacity: 0, y: 70, duration: 1.4, ease: 'power3.out' }, .75)
    .from('.board .cell, .hub', { opacity: 0, duration: .9, stagger: { each: .03, from: 'random' } }, .9)
    .from('.scene .tabs', { opacity: 0, duration: .9 }, 1.3)
    .add(() => go(0), 1.6);

  // the sky drifts very slowly
  if (!RM) gsap.to('.sky img', { xPercent: -1.5, duration: 40, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  // ---------- scroll: dashboard flattens, sky parallax, nav fills ----------
  const tilt = document.querySelector('.tilt'), tabs = document.querySelector('.scene .tabs'), scene = document.querySelector('[data-scene]');
  const TILT = window.TILT_CFG || { rx: 58, ts: .86, ty: -64 };
  let sceneTL;
  const buildScene = () => {
    if (sceneTL) { sceneTL.scrollTrigger.kill(); sceneTL.kill(); }
    // measure where the tilted board ends, so the tabs can start just under it
    gsap.set(tilt, { '--rx': '0deg', '--ts': 1, '--ty': '0px' }); gsap.set(tabs, { '--tabY': '0px' });
    // variant B: the field is tall while tilted and shortens to fit one screen (tabs + board) once flat
    let flatH = 0;
    if (TILT.bh) {
      gsap.set(board, { height: TILT.bh });
      const ds = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ds')) || 1;
      flatH = Math.round(Math.min(TILT.bh, Math.max(420, (innerHeight - 92 - tabs.offsetHeight - 16 - 6) / ds)));
      document.querySelector('.hero').style.setProperty('--bhf', flatH);
    }
    gsap.set(tilt, { '--rx': TILT.rx + 'deg', '--ts': TILT.ts, '--ty': TILT.ty + 'px' });
    const bottom = board.getBoundingClientRect().bottom, tTop = tabs.getBoundingClientRect().top;
    const tabY0 = bottom - (+gsap.getProperty('.stage', 'y') || 0) - tTop + 22;
    gsap.set(tabs, { '--tabY': tabY0 + 'px' });
    gsap.set(board, { '--mf': TILT.bh ? 1 : .35 });
    const end = () => Math.max(200, scene.getBoundingClientRect().top + scrollY - 92);
    sceneTL = gsap.timeline({ scrollTrigger: { start: 0, end, scrub: .7, invalidateOnRefresh: true } })
      .to(tilt, { '--rx': '0deg', '--ts': 1, '--ty': '0px', ease: 'power1.inOut', duration: 1 }, 0)
      .to(board, { '--mf': 1, ease: 'none', duration: .8 }, .2)
      .fromTo(tabs, { opacity: 1 }, { opacity: 0, ease: 'none', duration: .1, immediateRender: false }, 0)
      .to(tabs, { '--tabY': '0px', ease: 'none', duration: .5 }, .1)
      .to(tabs, { opacity: 1, ease: 'none', duration: .2 }, .7)
      .to('.hero-copy', { opacity: 0, y: -40, ease: 'power1.in', duration: .7 }, .1);
    if (flatH) sceneTL.to(board, { height: flatH, ease: 'power1.inOut', duration: 1 }, 0);
  };
  buildScene();
  let rT; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { buildScene(); ScrollTrigger.refresh(); }, 200); });
  if (!RM && !document.querySelector('.hero.ink-bg')) gsap.to('.sky', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  // nav hides while scrolling down, comes back on scroll up (Morrow behaviour)
  { const nav = document.querySelector('[data-nav]'); let last = 0;
    addEventListener('scroll', () => { const y = scrollY, d = y - last;
      if (y < 120) nav.classList.remove('is-hidden'); else if (d > .5) nav.classList.add('is-hidden'); else if (d < -.5) nav.classList.remove('is-hidden');
      last = y; }, { passive: true }); }
  // ---------- problem: headline, objects drop onto the floor one by one, links pop, cost counts, answer card rises ----------
  // the three objects fall into place one after another, tied to the scroll (no other reveals on the page)
  gsap.timeline({ scrollTrigger: { trigger: '.p-art', start: 'top 92%', end: 'top 48%', scrub: .8 } })
    .fromTo('.pa img', { y: -170, opacity: 0, rotate: -6 }, { y: 0, opacity: 1, rotate: 0, ease: 'power2.out', duration: 1, stagger: .45 });


  // ---------- features: cards rise, ribbons draw in ----------
  // the 3D pieces settle in, the core floats, chart bars grow
  ScrollTrigger.create({ trigger: '.fx-grid', start: 'top 75%', once: true, onEnter: () => {
    document.querySelector('.fx-chart')?.classList.add('in');
  } });
  const skyTw = RM ? { play() {}, pause() {} } : gsap.fromTo('.ai-sky', { scale: 1.16, xPercent: 0, yPercent: 0 }, { scale: 1.24, xPercent: -7, yPercent: -3, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  if (document.querySelector('.ai-sky')) ScrollTrigger.create({ trigger: '.ai-sky', start: 'top bottom', end: 'bottom top', onToggle: st => st.isActive ? skyTw.play() : skyTw.pause() });

  // ---------- deep-dive: pinned, four steps swap the product view; mountains drift slower ----------
  const heat = document.getElementById('heat');
  if (heat) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    let h = '<div></div>' + ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'].map(m => `<div>${m}</div>`).join('');
    months.forEach((m, r) => {
      h += `<div>${m}</div>`;
      for (let c = 0; c < 6; c++) {
        if (c > 5 - r) { h += '<div></div>'; continue; }
        const v = 100 + c * (2 + r * .6) - (r === 2 ? c * 3 : 0), a = Math.min(1, .25 + (v - 92) / 22);
        h += `<div class="c" style="background:rgba(226,85,58,${a.toFixed(2)});transition-delay:${(r * 6 + c) * 18}ms">${Math.round(v)}%</div>`;
      }
    });
    heat.innerHTML = h;
  }
  const STORY = [
    { title: 'Where MRR leaked', sub: 'From 2,140 invoices', foot: 'View 38 accounts', flag: '38 accounts leaking revenue',
      bars: [['Failed cards', 38, '#E2553A', '$38K'], ['Downgrades', 24, '#F2B36B', '$24K'], ['Discounts', 15, '#7FA6C9', '$15K'], ['Refunds', 9, '#6B7686', '$9K']],
      m1: ['Mar 12, 9:15', 'Failed cards cost us $12.4K in March. Can we turn on smart retries?'], m2: ['Mar 12, 9:21', 'Done. Retries now run on day 1, 3 and 7, and the card owner gets an email.'] },
    { title: 'Churn reasons', sub: 'From 606 cancellations', foot: 'View 150 accounts', flag: '150 accounts cite price',
      bars: [['Too expensive', 150, '#E2553A', '150'], ['Missing features', 80, '#F2B36B', '80'], ['Hard to use', 75, '#7FA6C9', '75'], ['Competitor', 20, '#6B7686', '20']],
      m1: ['Apr 3, 10:02', 'Pricing is the top reason again. Can we test a lower seat tier for Growth?'], m2: ['Apr 3, 10:09', 'Worth a try. Those 150 accounts were worth $41K a month.'] },
    { title: 'Ready to upgrade', sub: 'From product usage, last 30 days', foot: 'View 64 accounts', flag: '64 accounts at their limit',
      bars: [['Seats maxed', 64, '#7CC8A0', '64'], ['API limit hit', 41, '#F2B36B', '41'], ['Added teammates', 33, '#7FA6C9', '33'], ['Viewed pricing', 18, '#6B7686', '18']],
      m1: ['Apr 18, 2:40', '64 accounts are at their seat limit. Should sales reach out this week?'], m2: ['Apr 18, 2:44', 'Yes, start with the 12 on annual plans. They upgrade fastest.'] },
    { pill: 'Next 90 days', title: 'Next quarter MRR', sub: 'Projected for Jun to Aug', foot: 'Open the forecast', flag: '$508K to $566K, 80% likely',
      bars: [['Committed', 412, '#E2553A', '$412K'], ['Likely', 96, '#F2B36B', '$96K'], ['Possible', 58, '#7FA6C9', '$58K'], ['At risk', 22, '#6B7686', '$22K']],
      m1: ['May 2, 4:30', 'The board wants a range, not a single number. What can we promise?'], m2: ['May 2, 4:36', '$508K to $566K at 80% confidence. I will send them this view.'] },
  ];
  const scBars = document.getElementById('scBars');
  const renderStory = (i, first) => {
    const s = STORY[i]; if (!scBars) return;
    const max = Math.max(...s.bars.map(b => b[1]));
    document.getElementById('scTitle').textContent = s.title;
    document.getElementById('sfText').textContent = s.flag;
    scBars.innerHTML = s.bars.map(b => `<div class="scb"><span>${b[0]}</span><div class="tr"><i style="--c:${b[2]};--w:${(b[1] / max * .82).toFixed(3)}"></i><em>${b[3]}</em></div></div>`).join('');
    document.getElementById('scSub').textContent = s.sub; document.querySelector('.sc-pill').lastChild.textContent = s.pill || 'Last 90 days'; document.getElementById('scFoot').textContent = s.foot;
    document.getElementById('m1t').textContent = s.m1[0]; document.getElementById('m1').textContent = s.m1[1];
    document.getElementById('m2t').textContent = s.m2[0]; document.getElementById('m2').textContent = s.m2[1];
    if (!first) {
      gsap.fromTo('.scb i', { scaleX: 0 }, { scaleX: 1, duration: .8, stagger: .06, ease: 'power3.out' });
      gsap.fromTo(['#scTitle', '#scSub', '.st-flag', '.msg'], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .5, stagger: .06, ease: 'power2.out' });
    }
  };
  const sb = document.getElementById('sbChart');
  if (sb) sb.innerHTML = Array.from({ length: 28 }, (_, k) => { const h = 12 + Math.abs(Math.sin(k * 1.7) * 46) + (k % 7 === 3 ? 30 : 0); const c = ['#E2553A', '#F2B36B', '#7FA6C9', '#8B85FF'][k % 4]; return `<i style="height:${h.toFixed(0)}px;--c:${c}"></i>`; }).join('');
  renderStory(0, true);
  const steps = [...document.querySelectorAll('.d-steps li')], panes = [...document.querySelectorAll('.pane')];
  let cur = 0;
  const setStep = (i) => { if (i === cur) return; cur = i; steps.forEach((s, k) => s.classList.toggle('on', k === i)); panes.forEach((p, k) => p.classList.toggle('on', k === i)); renderStory(i); };
  // round 43: the insights board replaced the pinned steps, so no pin here any more

  // ---------- customers: cards slide in, arrows + drag scroll the track ----------
  const track = document.getElementById('track');
  if (track) {
  document.querySelectorAll('.arw').forEach(b => b.addEventListener('click', () => track.scrollBy({ left: +b.dataset.d * 396, behavior: 'smooth' })));
  let dx = null, sl0 = 0;
  track.addEventListener('pointerdown', e => { dx = e.clientX; sl0 = track.scrollLeft; track.style.scrollSnapType = 'none'; track.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (dx !== null) track.scrollLeft = sl0 - (e.clientX - dx); });
  addEventListener('pointerup', () => { if (dx === null) return; dx = null; track.style.scrollSnapType = ''; track.style.cursor = ''; });

  }
  // ---------- pricing: toggle knob slides, prices roll ----------
  const bill = document.getElementById('bill');
  if (bill) {
    const knob = bill.querySelector('.knob'), bs = [...bill.querySelectorAll('button')];
    const place = (b) => { knob.style.width = b.offsetWidth + 'px'; knob.style.transform = `translateX(${b.offsetLeft - 4}px)`; };
    place(bs[0]);
    bs.forEach(b => b.addEventListener('click', () => {
      bs.forEach(x => x.classList.toggle('on', x === b)); place(b);
      document.querySelectorAll('.price b[data-m]').forEach(el => {
        const to = +el.dataset[b.dataset.m === 'y' ? 'y' : 'm'], o = { v: +el.textContent.replace(/\D/g, '') || 0 };
        gsap.to(o, { v: to, duration: .6, ease: 'power2.out', onUpdate: () => el.textContent = '$' + Math.round(o.v) });
        gsap.fromTo(el, { y: -6, opacity: .4 }, { y: 0, opacity: 1, duration: .5 });
      });
    }));
  }

  // ---------- final CTA: sky parallax, copy + book rise, wordmark lifts ----------
  if (!RM) gsap.fromTo('.fsky img', { yPercent: -8, scale: 1.08 }, { yPercent: 6, scale: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  // books: click a spine to open it, the label follows
  const shelf = document.getElementById('shelf');
  if (shelf) {
    const bks = [...shelf.querySelectorAll('.bk')], bt = document.getElementById('bkT'), bd = document.getElementById('bkD');
    bks.forEach(b => b.addEventListener('click', () => { bks.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); bt.textContent = b.dataset.t; bd.textContent = b.dataset.d; }));
  }
  // wordmark: sized to fill the footer width exactly
  const wm = document.querySelector('.f23 .wordmark');
  if (wm) {
    const fit = () => { wm.style.fontSize = '100px'; const r = wm.clientWidth / wm.scrollWidth; const s = document.createElement('span'); s.textContent = wm.textContent; s.style.cssText = 'display:inline-block;font:inherit;letter-spacing:inherit'; wm.textContent = ''; wm.appendChild(s); const w = s.getBoundingClientRect().width; wm.textContent = s.textContent; wm.style.fontSize = (100 * wm.clientWidth / w) + 'px'; };
    fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit);
  }

  // ---------- small screens: the cloud sits between the stacked CTA and the footer ----------
  { const f = document.querySelector('.f23'), fin = f && f.querySelector('.f-in');
    const place = () => { if (!fin) return; if (innerWidth <= 980) f.style.setProperty('--cl-top', Math.round(fin.offsetTop + fin.offsetHeight - 40) + 'px'); else f.style.removeProperty('--cl-top'); };
    place(); addEventListener('resize', place); addEventListener('load', place); }

  // ---------- mobile menu: button toggles the links, Esc / link click closes, page scroll locked while open ----------
  { const nav = document.querySelector('[data-nav]'), btn = nav && nav.querySelector('.nav__menu'), links = document.getElementById('navLinks');
    if (btn && links) {
      const set = open => { nav.classList.toggle('menu-open', open); btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); document.documentElement.classList.toggle('menu-lock', open);
        if (window.lenis) open ? lenis.stop() : lenis.start(); if (open) { nav.classList.remove('is-hidden'); links.querySelector('a').focus(); } };
      btn.addEventListener('click', () => set(!nav.classList.contains('menu-open')));
      links.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('menu-open')) { set(false); btn.focus(); } });
      addEventListener('resize', () => { if (innerWidth > 820 && nav.classList.contains('menu-open')) set(false); });
    } }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
