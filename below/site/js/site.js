/* Everything after the dive: menu, reader, places, events, fees, booking, contact. */
(() => {
  const B = window.BELOW, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const items = Object.fromEntries([...B.courses.map(c => ({ ...c, kind: 'courses' })), ...B.events.map(c => ({ ...c, kind: 'events' }))].map(c => [c.id, c]));
  const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const fmt = (d, o) => d.toLocaleDateString('en-GB', o);
  const dm = d => fmt(d, { day: 'numeric', month: 'short' });
  const span = s => s.end > s.start ? `${s.start.getMonth() === s.end.getMonth() ? s.start.getDate() : dm(s.start)} to ${dm(s.end)}` : dm(s.start);
  const days = n => n === 1 ? '1 day' : n + ' days';
  const money = n => '$' + n.toLocaleString('en-US');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const sessions = B.sessions.map(([id, place, date, times, left], i) => { const item = items[id], start = day(date); return { i, item, placeId: place, place: B.places[place], start, end: add(start, item.days - 1), times, left }; }).filter(s => s.start > today).sort((a, b) => a.start - b.start);
  B.upcoming = sessions; B.fmt = { dm, money };                  // the globe uses these

  /* menu */
  const nav = $('#nav'), mb = $('#menuBtn');
  const menu = o => { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; };
  mb.addEventListener('click', () => menu(!nav.classList.contains('open')));
  $('#links').addEventListener('click', () => menu(false));
  addEventListener('keydown', e => e.key === 'Escape' && menu(false));
  const zones = $$('[data-nav]'), links = $$('#links a');
  let queued = false;
  function onScroll() {
    queued = false;
    const z = zones.filter(s => s.getBoundingClientRect().top <= 56).pop() || zones[0];
    nav.classList.toggle('dark', z.dataset.nav === 'dark');
    links.forEach(a => a.classList.toggle('here', a.hash === '#' + (z.dataset.link || z.id)));
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true }); addEventListener('resize', onScroll); onScroll();
  $('#toTop').addEventListener('click', () => scrollTo({ top: 0 }));

  /* the four tips that float in the water along her swim open here */
  const reader = $('#reader');
  $('#levels').addEventListener('click', e => { const b = e.target.closest('[data-lesson]'); if (!b) return; const l = B.lessons[b.dataset.lesson]; $('.reader-in').innerHTML = `<img src="img/${b.dataset.lesson}.jpg" alt=""><div><h2>${l.title}</h2>${l.text.map(t => `<p>${t}</p>`).join('')}<button class="btn dark" data-close>Close</button></div>`; reader.showModal(); });
  reader.addEventListener('click', e => { if (e.target === reader || e.target.closest('[data-close]')) reader.close(); });

  /* events */
  const evs = sessions.filter(s => s.item.kind === 'events'), moon = evs.find(s => s.item.id === 'moon');
  if (moon) { $('#evWhen').innerHTML = [[fmt(moon.start, { weekday: 'long', day: 'numeric', month: 'long' }), moon.start.getFullYear()], [moon.times[0], 'meet at'], [moon.place.name, moon.place.country], [money(moon.item.price), 'per diver']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join(''); $('#evBook').addEventListener('click', () => book(moon)); } else $('#evBook').hidden = true;
  /* booking */
  let month, sel = null, time = 0, people = 1, done = null, form = { name: '', email: '' };
  const first = d => new Date(d.getFullYear(), d.getMonth(), 1), same = (a, b) => +first(a) === +first(b);
  /* one month. a dot marks the day a dive starts, the picked dive is filled in. the ticket says the rest */
  function cal() {
    const lead = (month.getDay() + 6) % 7, days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), n = Math.ceil((lead + days) / 7) * 7; let h = '';
    for (let k = 0; k < n; k++) { const t = add(month, k - lead), d = t.getDate(); if (!same(t, month)) { h += '<span></span>'; continue; }
      const on = sessions.filter(s => t >= s.start && t <= s.end), s = on.find(x => +x.start === +t) || on.find(x => x === sel) || on[0], mine = on.includes(sel);
      h += s ? `<button type="button" class="${+s.start === +t ? 'dot' : ''}${mine ? ' sel' : ''}${mine && +sel.start === +t ? ' start' : ''}${mine && +sel.end === +t ? ' end' : ''}" data-session="${s.i}" aria-label="${d} ${fmt(month, { month: 'long' })}, ${s.item.name}, ${s.place.name}"${mine ? ' aria-pressed="true"' : ''}><b>${d}</b></button>` : `<span>${d}</span>`; }
    $('#calD').innerHTML = h; $('#calM').textContent = fmt(month, { month: 'long' });
    $('#calP').disabled = !sessions.length || month <= first(sessions[0].start); $('#calN').disabled = !sessions.length || month >= first(sessions[sessions.length - 1].start);
  }
  // a barcode drawn from the number of the dive. it is only a picture
  const bars = n => { let y = 0, h = '', r = n * 7919 + 13; while (y < 296) { r = (r * 1103515245 + 12345) % 2147483648; const a = 2 + r % 5, b = 2 + (r >> 8) % 4; h += `<rect y="${y}" width="56" height="${Math.min(a, 300 - y)}"/>`; y += a + b; } return `<svg class="bp-bars" viewBox="0 0 56 300" preserveAspectRatio="none" fill="currentColor">${h}</svg>`; };
  const again = () => { done = null; $('#footPass').hidden = true; ticket(); goBook(); };
  function ticket() {
    const T = $('#tkMain');
    if (done) { T.className = 'tk-done'; T.innerHTML = `<h3 tabindex="-1">Your pass is packed.</h3><p>${done.s.item.name} in ${done.s.place.name}, ${span(done.s)} at ${done.time}. You will find it in the bag at the bottom of the page.</p><div class="btns"><button type="button" class="btn dark" id="again">Book another</button></div>`; $('#again').onclick = again; return; }
    T.className = '';
    if (!sel) { T.innerHTML = '<div class="tk-done"><h3>Choose a date to fill in your pass.</h3></div>'; return; }
    const s = sel; people = Math.min(people, s.left);
    T.innerHTML = `<div class="bp-main">
        <p class="bp-tab"><svg viewBox="0 0 32 20" width="32" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M2 6c3.500-4 7-4 10.500 0s7 4 10.500 0 5-3.600 7-2.400M2 15c3.500-4 7-4 10.500 0s7 4 10.500 0 5-3.600 7-2.400"/></svg>Dive pass</p>
        <strong class="bp-dest">${s.place.name}</strong>
        <p class="bp-sum"><b>${s.item.name}</b>${span(s)}${s.times.length > 1 ? '' : ` at ${s.times[0]}`}</p>
        ${s.times.length > 1 ? `<div class="times" role="group" aria-label="Start time">${s.times.map((t, i) => `<button type="button" class="${i === time ? 'sel' : ''}" aria-pressed="${i === time}" data-time="${i}">${t}</button>`).join('')}</div>` : ''}
        <div class="bp-two"><label class="bp-f"><span>Name</span><input name="name" autocomplete="name" value="${esc(form.name)}"></label><label class="bp-f"><span>Email</span><input name="email" type="email" autocomplete="email" value="${esc(form.email)}"></label></div>
        <p class="err" role="alert"></p>
        <div class="tk-pay"><div class="num">${money(s.item.price * people)}</div><div class="count" role="group" aria-label="Divers"><button type="button" class="round" data-n="-1" aria-label="One diver less" ${people < 2 ? 'disabled' : ''}>−</button><span aria-live="polite">${people}<small>${people === 1 ? 'diver' : 'divers'}</small></span><button type="button" class="round" data-n="1" aria-label="One diver more" ${people >= s.left ? 'disabled' : ''}>+</button></div><button class="btn tag big">Hold my place</button></div>
      </div>
      <div class="bp-stub" aria-hidden="true">${bars(s.i)}</div>`;
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function choose(s) { sel = s; time = 0; done = null; if (s) { month = first(s.start); } cal(); ticket(); }
  const goBook = () => $('#book').scrollIntoView();
  function book(s) { choose(s); goBook(); }
  const step = k => { month = new Date(month.getFullYear(), month.getMonth() + k, 1); cal(); }; $('#calP').onclick = () => step(-1); $('#calN').onclick = () => step(1);
  const byId = i => sessions.find(s => s.i === +i);
  $('.cal-side').addEventListener('click', e => { const b = e.target.closest('[data-session]'); if (!b) return; const m = month, s = byId(b.dataset.session); choose(s); if (!same(s.start, m)) { month = m; cal(); } const f = $(`#calD [data-session="${s.i}"]`); if (f) f.focus({ preventScroll: true }); });
  $('#ticket').addEventListener('input', e => { if (e.target.name) form[e.target.name] = e.target.value; });
  $('#ticket').addEventListener('click', e => { const t = e.target.closest('[data-time]'), n = e.target.closest('[data-n]'); if (t) { time = +t.dataset.time; ticket(); } if (n) { people = clamp(people + +n.dataset.n, 1, sel.left); ticket(); } });
  const bad = (n, m) => !n.trim() ? 'Please add your name.' : !/^\S+@\S+\.\S+$/.test(m.trim()) ? 'Please check your email address.' : '';
  $('#ticket').addEventListener('submit', e => { e.preventDefault(); if (!sel || done) return; const er = bad(form.name, form.email); if (er) { $('#ticket .err').textContent = er; $(`#ticket [name=${form.name.trim() ? 'email' : 'name'}]`).focus(); return; }
    done = { s: sel, time: sel.times[time], people, name: form.name.trim(), email: form.email.trim(), ref: 'BLW ' + (1000 + Math.floor(Math.random() * 9000)) };
    $('#fpText').innerHTML = `<h2>See you in ${done.s.place.name}, ${esc(done.name.split(' ')[0])}.</h2><p>${done.s.item.name}, ${span(done.s)} at ${done.time}. Your place is held for 48 hours. We will write to ${esc(done.email)} with the health form and the deposit link.</p><div class="num">${done.ref}</div><div class="btns"><button type="button" class="btn tag" id="ics">Add to calendar</button><button type="button" class="btn line" id="again2">Book another</button></div>`; $('#ics').onclick = ics; $('#again2').onclick = again;
    document.activeElement && document.activeElement.blur(); $('#ticket').setAttribute('inert', ''); window.packPass($('#ticket')).then(() => { $('#ticket').removeAttribute('inert'); ticket(); }); });
  function ics() { const s = done.s, p = n => String(n).padStart(2, '0'), d = (x, t) => `${x.getFullYear()}${p(x.getMonth() + 1)}${p(x.getDate())}T${t.replace(':', '')}00`, endH = p(Math.min(23, +done.time.slice(0, 2) + 4)) + done.time.slice(2), z = s.place.zone;
    const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Below//EN', 'BEGIN:VEVENT', `UID:${done.ref.replace(' ', '')}@below.example`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;TZID=${z}:${d(s.start, done.time)}`, `DTEND;TZID=${z}:${d(s.start, endH)}`, ...(s.item.days > 1 ? [`RRULE:FREQ=DAILY;COUNT=${s.item.days}`] : []), `SUMMARY:${s.item.name}`, `LOCATION:${s.place.meet.replace(/,/g, '\\,')}\\, ${s.place.country}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = 'below-dive.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  document.addEventListener('click', e => { const c = e.target.closest('[data-book]'), s = e.target.closest('#globe [data-session]'), p = e.target.closest('[data-place-dates]');
    if (c) { const x = sessions.find(s => s.item.id === c.dataset.book); if (x) book(x); else goBook(); }
    if (s) book(byId(s.dataset.session));
    if (p) { const x = sessions.find(s => s.placeId === p.dataset.placeDates); if (x) book(x); else goBook(); } });
  month = first(sessions[0] ? sessions[0].start : today); choose(sessions.find(s => s.item.id === 'beginner') || sessions[0] || null);

  B.bookPlace = () => sel && sel.placeId;

  /* contact */
  $('#faq').innerHTML = B.faq.map(([q, a], i) => `<details name="faq"${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');

})();
