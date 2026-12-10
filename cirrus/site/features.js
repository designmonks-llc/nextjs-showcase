/* Features: every card runs its own small loop while it is on screen. */
(() => {
  const shot = /shot=1/.test(location.search); if (shot) document.documentElement.classList.add('shot');
  const reduce = shot || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const seen = (el, cb, leave) => new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? cb() : leave && leave()), { threshold: .35 }).observe(el);

  // ---------- AI analyst: type the question, think, type the answer ----------
  const chat = document.getElementById('aiChat');
  if (chat) {
    const QA = [
      { q: 'Why did MRR dip in March?', steps: ['Reading 214 Stripe invoices', 'Comparing March with February'], a: 'MRR fell <b>$12.4K</b>. Most of it was failed cards on annual renewals.', src: 'From 214 Stripe invoices', t: '1.8s' },
      { q: 'Which plan grew fastest this quarter?', steps: ['Grouping 1,380 Paddle invoices by plan', 'Splitting new from expansion'], a: 'Growth annual added <b>$18,240</b>, mostly seat upgrades from teams over 20 people.', src: 'From 1,380 Paddle invoices', t: '2.1s' },
      { q: 'Who might cancel next month?', steps: ['Scoring usage for 412 accounts', 'Checking cards that expire soon'], a: '<b>12 accounts</b> went quiet and have a card expiring. Together they pay $9.6K a month.', src: 'From usage and billing', t: '2.4s' },
    ];
    const qEl = document.getElementById('aiQ'), qP = qEl.querySelector('p'), aEl = document.getElementById('aiA');
    const inp = document.getElementById('aiIn'), state = document.getElementById('aiState'), think = document.getElementById('aiThink');
    const text = document.getElementById('aiText'), src = document.getElementById('aiSrc'), srcT = src.querySelector('em');
    let running = false, visible = false, k = 0;
    const typeInto = async (el, s, ms) => { el.textContent = ''; for (const ch of s) { if (!visible) return; el.textContent += ch; await wait(ms); } };
    const typeHTML = async (el, html, ms) => { // word by word, keeps <b> intact
      const parts = html.split(/(\s+)/); el.innerHTML = '';
      for (let i = 1; i <= parts.length; i++) { if (!visible) return; el.innerHTML = parts.slice(0, i).join(''); await wait(ms); }
    };
    const run = async () => {
      if (running) return; running = true;
      while (visible) {
        const c = QA[k % QA.length]; k++;
        qEl.classList.remove('on'); aEl.classList.remove('on', 'think'); src.classList.remove('on'); text.innerHTML = '';
        inp.classList.remove('ai-ph'); await typeInto(inp, c.q, 45); await wait(350);
        qP.textContent = c.q; qEl.classList.add('on'); inp.textContent = 'Ask about your revenue'; inp.classList.add('ai-ph'); await wait(500);
        think.classList.remove('off'); think.querySelectorAll('li').forEach((li, i) => { li.textContent = c.steps[i]; li.className = ''; });
        state.textContent = 'Thinking'; aEl.classList.add('on', 'think'); await wait(500);
        for (const li of think.querySelectorAll('li')) { li.classList.add('on'); await wait(800); li.classList.add('done'); }
        await wait(300);
        aEl.classList.remove('think'); think.classList.add('off'); state.textContent = 'Answered in ' + c.t;
        await typeHTML(text, c.a, 70); srcT.textContent = c.src; src.classList.add('on');
        await wait(4200);
      }
      running = false;
    };
    if (reduce) { const c = QA[0]; qP.textContent = c.q; qEl.classList.add('on'); aEl.classList.add('on'); think.classList.add('off'); state.textContent = 'Answered in ' + c.t; text.innerHTML = c.a; srcT.textContent = c.src; src.classList.add('on'); }
    else seen(chat, () => { visible = true; run(); }, () => { visible = false; });
  }

  // ---------- Sources: Paddle finishes its backfill, Chargebee connects, then reset ----------
  const pad = document.getElementById('cnPaddle'), cb = document.getElementById('cnCb');
  if (pad && cb && !reduce) {
    const bar = pad.querySelector('.pg>i'), pct = pad.querySelector('em'), sub = pad.querySelector('small'), btn = cb.querySelector('.cn-btn'), count = document.getElementById('cnCount');
    let on = false, busy = false;
    const loop = async () => {
      if (busy) return; busy = true;
      while (on) {
        pad.querySelector('.pg').style.display = ''; sub.textContent = 'Backfilling since March 2021'; pct.className = 'run'; btn.textContent = 'Connect'; btn.classList.remove('busy'); count.textContent = '3 of 40 connected';
        for (let p = 64; p <= 100 && on; p += 2) { bar.style.setProperty('--p', p + '%'); pct.textContent = p + '%'; await wait(90); }
        pad.querySelector('.pg').style.display = 'none'; sub.textContent = '1,380 invoices synced'; pct.className = 'ok'; pct.textContent = 'Live';
        await wait(900); btn.textContent = 'Connecting'; btn.classList.add('busy'); await wait(1400);
        btn.textContent = 'Live'; btn.classList.remove('busy'); count.textContent = '4 of 40 connected';
        await wait(3200); bar.style.setProperty('--p', '64%');
      }
      busy = false;
    };
    seen(pad.closest('.fx'), () => { on = true; loop(); }, () => { on = false; });
  }

  // ---------- Recovery: retrying, then recovered ----------
  const note = document.getElementById('rcNote');
  if (note && !reduce) {
    const day = note.querySelector('em .t1'); let on = false, busy = false;
    const loop = async () => {
      if (busy) return; busy = true;
      while (on) {
        note.classList.remove('ok');
        for (const d of [1, 3, 7]) { if (!on) break; day.textContent = 'Day ' + d; await wait(1000); }
        note.classList.add('ok'); await wait(3600);
      }
      busy = false;
    };
    seen(note.closest('.fx'), () => { on = true; loop(); }, () => { on = false; });
  } else if (note) note.classList.add('ok');

  // ---------- At risk (round 52): a live alert that changes every few seconds while the fan sweeps behind it ----------
  const risk = document.querySelector('.f-risk');
  if (risk && risk.querySelector('.rk-alert')) {
    const card = risk.querySelector('.rk-alert'), when = card.querySelector('.rk-top small'), tt = card.querySelector('.rk-t'), dd = card.querySelector('.rk-d');
    const AL = [['Monday, 9:12 am', 'Fieldnote removed 12 seats', 'Health dropped from 64 to 41'],
                ['Tuesday, 2:40 pm', 'Loops stopped logging in', 'No activity since Oct 28, $1,840 MRR'],
                ['Thursday, 11:05 am', 'Northwind card failed twice', 'Renews May 14, retry set for Friday']];
    let k = 0, t = null;
    const next = () => {
      card.classList.add('out');
      setTimeout(() => { k = (k + 1) % AL.length; [when.textContent, tt.textContent, dd.textContent] = AL[k]; card.classList.remove('out'); card.classList.add('in'); requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('in'))); }, 380);
    };
    seen(risk, () => { if (!reduce && !t) t = setInterval(next, 4200); }, () => { clearInterval(t); t = null; });
  }

  // ---------- Growth: bars grow from the line, churn hangs below it, the total counts up ----------
  const grow = document.querySelector('.f-grow'), num = document.getElementById('grNum');
  if (grow) {
    const bars = [...grow.querySelectorAll('.gr-dv div')];
    const VAL = ['+$10,420', '+$13,180', '+$11,640', '+$15,910', '+$18,240'], pill = grow.querySelector('.gr-pill');
    let k = bars.length - 1, loopT = null;
    const light = i => { bars.forEach((d, j) => d.classList.toggle('on', j === i)); num.textContent = VAL[i]; };
    bars.forEach((d, i) => { const [n, e, c] = d.querySelectorAll('i'); n.style.transitionDelay = i * .08 + 's'; e.style.transitionDelay = i * .08 + .35 + 's'; c.style.transitionDelay = i * .08 + .6 + 's'; });
    seen(grow, () => {
      grow.classList.add('in');
      if (reduce) return;
      const t0 = performance.now(), D = 1400;
      const tick = now => { const p = Math.min(1, (now - t0) / D), v = 18240 * (1 - Math.pow(1 - p, 3)); num.textContent = '+$' + Math.round(v).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      if (!reduce && !loopT) loopT = setInterval(() => { k = (k + 1) % bars.length; light(k); }, 2200);
    }, () => { grow.classList.remove('in'); clearInterval(loopT); loopT = null; });
  }

  // ---------- Insights: the back panel runs from the first step down to the button ----------
  const story = document.querySelector('.deep .story'), first = document.querySelector('.d-steps li'), cta = document.querySelector('.d-copy .btn');
  if (story && first && cta) {
    const fit = () => { const s = story.getBoundingClientRect(); story.style.setProperty('--bk-top', Math.round(first.getBoundingClientRect().top - s.top) + 'px'); const h2 = document.querySelector('.d-copy h2'); if (h2) story.style.setProperty('--h2-top', Math.round(h2.getBoundingClientRect().top - s.top + 8) + 'px'); story.style.setProperty('--bk-bot', Math.max(0, Math.round(s.bottom - cta.getBoundingClientRect().bottom)) + 'px'); };
    addEventListener('load', fit); addEventListener('resize', fit); setTimeout(fit, 600);
  }
})();
