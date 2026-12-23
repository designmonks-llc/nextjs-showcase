/* The globe: an Earth hanging in the sea. Scroll turns it from one hosted dive to the next and the words ride round with it.
   Only the next dive at each place is shown, five at most. Pins open a card with the dive and who leads it.
   It starts as the ball of photos we just left (eyes.js), and at the end the waterline comes down over it (voyage.js). */
(() => {
  const $ = s => document.querySelector(s), B = window.BELOW, sec = $('#globe'); if (!sec || !B.upcoming) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, RAD = Math.PI / 180, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t * t * (3 - 2 * t), soft = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (a, b, t) => a + (b - a) * t;
  const { money, dm } = B.fmt, stops = B.upcoming.filter(s => s.item.kind === 'events').filter((s, i, a) => a.findIndex(q => q.placeId === s.placeId) === i).slice(0, 5); B.onGlobe = stops; if (!stops.length) { sec.hidden = true; return; }
  const E = window.eyes, stage = sec.querySelector('.g-stage'), canvas = $('#earth'), fx = $('#gfx'), x2 = fx.getContext('2d');

  /* ---- the route: always west, so the globe never turns back ---- */
  const HOLD = .3, marks = []; let at = .95, lon = stops[0].place.at[1];
  stops.forEach((s, i) => {
    if (i) { const west = ((stops[i - 1].place.at[1] - s.place.at[1]) % 360 + 360) % 360; lon -= west; at += .52 + west / 420; }
    marks.push({ in: at, out: at += HOLD, lon, lat: s.place.at[0] });
  });
  const IN = B.zoomOut, END = at + .15, LENGTH = END + .05;          // END: the last dive leaves. LENGTH: the wave sets off
  sec.style.height = (IN + LENGTH + 2.5) * 100 + 'vh'; $('#next').style.top = (IN + .05) * 100 + 'vh';     // the yacht section lies on top of the last screens

  /* ---- words, dates, pins ---- */
  const words = $('#gWords'), title = $('#gTitle'), small = $('#gSmall'), steps = $('#gSteps'), pinsBox = $('#gPins'); let now = -2;
  words.innerHTML = stops.map((s, i) => `<div class="gw">${i === 0 ? '<span class="ltag">Next dive</span>' : ''}<div class="num">${dm(s.start)}</div><h3>${s.item.name}</h3><p>${s.place.name}, ${s.times.join(' or ')}, ${money(s.item.price)}</p><button class="btn tag" data-session="${s.i}">Book this dive</button></div>`).join('');
  const cards = [...words.children];
  steps.innerHTML = stops.map((s, i) => `<button data-stop="${i}" aria-label="${s.item.name}, ${dm(s.start)}"><i></i>${dm(s.start)}</button>`).join('');
  const byPlace = {}; stops.forEach(s => (byPlace[s.placeId] = byPlace[s.placeId] || []).push(s));
  const maps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  pinsBox.innerHTML = Object.entries(byPlace).map(([id, [s]]) => { const L = (B.leaders || {})[id]; return `<div class="pin${id === 'gozo' ? ' flip' : ''}" data-pin="${id}"><button class="pin-b" aria-expanded="false" aria-label="${s.place.name}, ${s.item.name}"><i></i><span>${s.place.name}</span></button>
    <div class="pin-card fcard"><img class="fc-pic" src="img/air-${id}.jpg" alt="${s.place.name} from the air" loading="lazy"><span class="fc-date">${s.place.name}, ${s.place.country}</span><a class="fc-map" href="${maps(s.place.meet + ', ' + s.place.country)}" target="_blank" rel="noopener">Map</a>
      <div class="fc-in">${L ? `<div class="pc-who"><img src="img/lead-${id}.jpg" alt="" loading="lazy"><p><b>${L.name}</b>${L.role}, ${L.years} years</p></div>` : ''}
        <h3>${s.item.name}</h3><p class="pc-when">${dm(s.start)}, ${s.times.join(' or ')} at ${s.place.meet.split(',')[0]}</p>
        <dl><div><dt>depth</dt><dd>${s.item.depth} m</dd></div><div><dt>length</dt><dd>${s.item.time}</dd></div><div><dt>places left</dt><dd>${s.left}</dd></div></dl>
        <div class="pc-buy"><b>${money(s.item.price)}</b><button class="btn tag" data-session="${s.i}" aria-label="Book ${s.item.name}, ${dm(s.start)}">Book</button></div></div></div></div>`; }).join('');
  const pins = [...pinsBox.children].map(el => ({ el, id: el.dataset.pin, at: B.places[el.dataset.pin].at, b: el.querySelector('.pin-b'), card: el.querySelector('.pin-card') }));
  function tell(i) {
    if (i === now) return; now = i;
    [...steps.children].forEach((b, k) => { b.classList.toggle('now', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    pins.forEach(p => p.el.classList.toggle('on', !!stops[i] && p.id === stops[i].placeId)); if (!stops[i]) return;
    const b = steps.children[i]; steps.scrollTo({ left: b.offsetLeft - steps.clientWidth / 2 + b.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' });
  }
  // words sit on the surface of the globe: turn is how far round they have gone, in degrees
  function ride(n, turn, grow) {
    const a = clamp(turn, -90, 90), x = Math.sin(a * RAD) * view.r * .92, o = 1 - ease(seg(Math.abs(a), 16, 58)); n.style.visibility = o > .01 ? 'visible' : 'hidden'; if (o <= .01) return;
    n.style.opacity = o; n.style.transform = `translate(-50%,${grow}) translateX(${x.toFixed(1)}px) perspective(900px) rotateY(${(a * .8).toFixed(1)}deg) scale(${(.86 + .14 * Math.cos(a * RAD)).toFixed(3)})`; n.style.pointerEvents = o > .6 ? '' : 'none';
  }
  const top = () => sec.getBoundingClientRect().top + scrollY, goTo = i => scrollTo({ top: top() + (IN + marks[i].in + HOLD * .5) * H, behavior: still ? 'auto' : 'smooth' });
  steps.addEventListener('click', e => { const b = e.target.closest('[data-stop]'); if (b) goTo(+b.dataset.stop); });
  // hover on a computer, tap on a phone
  const open = p => { sec.classList.toggle('card-open', !!p && innerWidth >= 760); pins.forEach(q => { const on = q === p; q.el.classList.toggle('open', on); q.b.setAttribute('aria-expanded', on); }); };
  pins.forEach(p => {
    let t; p.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(t); open(p); } });
    p.el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') t = setTimeout(() => p.el.classList.contains('open') && !p.el.matches(':hover') && open(null), 180); });
    p.b.addEventListener('click', () => { if (W < 760) goTo(stops.findIndex(s => s.placeId === p.id)); else open(p); });
  });
  stage.addEventListener('pointerdown', e => { if (!e.target.closest('.pin')) open(null); });
  addEventListener('keydown', e => { if (e.key === 'Escape') open(null); });

  /* ---- drawing ---- */
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true }); let W = 1, H = 1, D = 1, ready = false;
  const view = { cx: 0, cy: 0, r: 1, lon: 0, lat: 0 };
  const compile = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(k); gl.shaderSource(o, '#version 300 es\nprecision highp float;' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  let ball, buf; const tex = {};
  if (gl) {
    ball = compile('in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', `
      uniform vec2 C;uniform float R,HH,DD,T,O;uniform vec2 V;uniform sampler2D E,K;out vec4 o;
      const float PI=3.14159265;
      vec2 wrap(vec2 d){d.x-=floor(d.x+.5);return d;}
      void main(){
        vec2 p=vec2(gl_FragCoord.x,HH*DD-gl_FragCoord.y)/DD, d=(p-C)/R; d.y=-d.y; float r=length(d), aa=1.2/R;
        float halo=exp(-max(r-1.,0.)*9.)*(.26+.34*smoothstep(-.6,1.,d.y));
        vec3 glow=vec3(.42,.83,.9);
        float q=min(r,.9995); vec2 e=r>0.?d/r*q:d; vec3 n=vec3(e,sqrt(1.-q*q));
        float cl=cos(V.y), sl=sin(V.y); vec3 g=vec3(n.x,n.y*cl+n.z*sl,n.z*cl-n.y*sl);
        vec2 uv=vec2((V.x+atan(g.x,g.z))/(2.*PI)+.5,.5-asin(clamp(g.y,-1.,1.))/PI);
        vec2 gx=wrap(dFdx(uv)), gy=wrap(dFdy(uv));
        vec3 c=textureGrad(E,uv,gx,gy).rgb;
        float lum=dot(c,vec3(.3,.59,.11)), sea=smoothstep(.02,.16,c.b-max(c.r,c.g)*.92);
        c=mix(pow(c,vec3(.9))*1.02, mix(vec3(.015,.11,.25),vec3(.12,.62,.74),smoothstep(.03,.34,lum))*1.1, sea);
        vec2 cu=vec2(uv.x+T*.0016,uv.y); float cloud=textureGrad(K,cu,gx,gy).r, sh=textureGrad(K,cu+vec2(.004,-.005),gx,gy).r;
        vec3 L=normalize(vec3(-.38,.78,.62)); float nl=dot(n,L), day=smoothstep(-.32,.92,nl);
        c*=1.-sh*.3; c=mix(c,vec3(.93,.98,1.),cloud*.5);
        float web=pow(.5+.5*sin(n.x*15.+sin(n.y*12.+T*.8)*2.+T*.6),5.)*smoothstep(.1,.9,n.y);
        vec3 col=c*(.1+.98*day)+vec3(.3,.75,.82)*web*.1*day;
        vec3 hv=normalize(L+vec3(0,0,1)); col+=vec3(.6,.9,.95)*pow(max(dot(n,hv),0.),42.)*.34*sea*(1.-cloud);
        col=mix(col,vec3(.015,.1,.21),(1.-day)*.72);
        float rim=pow(1.-n.z,3.); col+=glow*rim*(.14+.75*day);
        float a=1.-smoothstep(1.-aa,1.+aa,r);
        o=vec4(mix(glow*halo,col,a),mix(halo*.85,1.,a))*O;
      }`);
    buf = gl.createBuffer(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  const picture = (src, pre, wrap) => { const i = new Image(); i.src = src; return i.decode().then(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; }); };
  // the Earth photo is heavy, so it is fetched only when the visitor gets close
  function load() { if (!gl || load.done) return; load.done = true; const s = document.createElement('script'); s.src = 'js/earth.js?v=40'; s.onload = async () => { tex.earth = await picture(window.BELOW_EARTH, false, true); tex.clouds = await picture(window.BELOW_CLOUDS, false, true); ready = true; sec.classList.add('ready'); }; document.head.append(s); }

  function attr(p, name, size, stride, off) { const l = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); }
  function draw(alpha, time) {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.useProgram(ball.p); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.DYNAMIC_DRAW); attr(ball.p, 'a', 2, 2, 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.earth); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.clouds); gl.uniform1i(ball.u.E, 0); gl.uniform1i(ball.u.K, 1);
    gl.uniform2f(ball.u.C, view.cx, view.cy); gl.uniform1f(ball.u.R, view.r); gl.uniform1f(ball.u.HH, H); gl.uniform1f(ball.u.DD, D); gl.uniform1f(ball.u.T, time); gl.uniform1f(ball.u.O, alpha); gl.uniform2f(ball.u.V, view.lon * RAD, view.lat * RAD); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const bubbles = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), z: .25 + Math.random() ** 2, s: Math.random() * 6.3 }));
  const shoals = Array.from({ length: 5 }, (_, k) => ({ x: Math.random(), y: .2 + Math.random() * .65, z: .5 + Math.random() * .6, n: Array.from({ length: 9 }, () => [(Math.random() - .5) * .16, (Math.random() - .5) * .1, .7 + Math.random() * .6, Math.random() * 6]) }));
  function water(dt, vel, time) {
    x2.clearRect(0, 0, W, H);
    for (const s of shoals) { s.x -= dt * .014 * s.z; if (s.x < -.15) { s.x = 1.15; s.y = .2 + Math.random() * .65; } s.y -= vel * dt * .12 * s.z; if (s.y < -.1) s.y = 1.05; if (s.y > 1.1) s.y = -.05;
      for (const [dx, dy, q, f] of s.n) { const L = 13 * s.z * q, x = (s.x + dx) * W, y = (s.y + dy) * H + Math.sin(time * .8 + f) * 4, w = Math.sin(time * 7 + f) * L * .16; x2.globalAlpha = .34 * s.z; x2.fillStyle = '#a9d8de'; x2.beginPath(); x2.moveTo(x - L, y); x2.quadraticCurveTo(x, y - L * .34, x + L * .7, y + w * .4); x2.lineTo(x + L * 1.15, y - L * .24 + w); x2.lineTo(x + L * 1.15, y + L * .24 + w); x2.lineTo(x + L * .7, y + w * .4); x2.quadraticCurveTo(x, y + L * .34, x - L, y); x2.fill(); } }
    x2.globalAlpha = 1;
    for (const b of bubbles) { b.y -= dt * b.z * (.03 + Math.abs(vel) * .22); if (b.y < -.12) { b.y = 1.1; b.x = Math.random(); }
      const R = (W < 760 ? 18 : 34) * b.z, x = (b.x + Math.sin(time * .5 + b.s) * .008) * W, y = b.y * H, w = 1 + Math.sin(time * 1.7 + b.s) * .04, up = 1 - b.y, g = x2.createRadialGradient(x - R * .3, y - R * .35, R * .1, x, y, R);
      g.addColorStop(0, `rgba(190,240,245,${.1 + up * .16})`); g.addColorStop(.75, `rgba(60,160,195,${.07 + up * .1})`); g.addColorStop(1, `rgba(200,245,250,${.3 + up * .3})`); x2.fillStyle = g; x2.beginPath(); x2.ellipse(x, y, R * w, R / w, 0, 0, 7); x2.fill(); x2.fillStyle = `rgba(255,255,255,${.3 + up * .4})`; x2.beginPath(); x2.ellipse(x - R * .38, y - R * .42, R * .15, R * .08, -.7, 0, 7); x2.fill(); }
  }

  /* ---- every frame ---- */
  let v = -1, was = -1, last = 0, time = 0, seen = false;
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!still) time += dt;
    const box = sec.getBoundingClientRect(), line = window.ship && box.top <= 0 ? window.ship.line : -1; if (box.top < H * 6 && box.bottom > -H * .2) load();
    if (box.top > 2) E && E.home(); if (box.top > 2 || box.bottom < 0 || line > H * 1.2) { if (seen !== null) { stage.style.opacity = 0; stage.style.pointerEvents = 'none'; seen = null; open(null); } return; } if (seen === null) { stage.style.opacity = 1; stage.style.pointerEvents = ''; seen = false; }
    const target = clamp(-box.top / H - IN, -IN, LENGTH + 1.5); v = still ? target : !seen ? (target < .4 - IN ? -IN : target) : v + (target - v) * Math.min(1, dt * 8); if (!seen) was = v; seen = true; const vel = v - was; was = v;
    const phone = W < 760, enter = ease(seg(v, -.5, 0)), w = v + IN, first = marks[0], out = ease(seg(v, END, END + .4));      // w: screens since the gallery, out: the last dive has left
    // k: 0 the title, 1 to n the dives
    let i = -1; marks.forEach((m, q) => { if (v >= m.in) i = q; }); const m = marks[i], n = marks[i + 1], from = m ? m.out : .2, k = n ? seg(v, from, n.in) : 0, e = ease(k), lon0 = first.lon + 62;
    view.lon = (n ? lerp(m ? m.lon : lon0, n.lon, e) : m.lon) + (1 - soft(seg(w, .3, IN + .1))) * 60 - Math.max(0, v - END) * 22; view.lat = clamp(lerp(m ? m.lat : 20, n ? n.lat : m.lat, e) * .8 - 11, -22, 24);
    const base = phone ? Math.min(W * .46, H * .27) : Math.min(H * .405, W * .3); view.r = base * (.92 + .08 * seg(v, 0, END)); view.cx = W * .5; view.cy = H * (phone ? .46 : .52);
    // we back out of the gallery. the ball of photos shrinks to the size of the globe, and the Earth shows through it
    let solid = 1; if (w < 1.3 && E) { const z = ease(seg(w, 0, 1.2)), to = { cx: view.cx, cy: view.cy, r: view.r }, r = E.leave(stage, title, z, to, ready || w > 1.25 ? 1 - ease(seg(w, .78, 1.22)) : 1, dt, time); view.r = Math.max(view.r, r); view.cx = lerp(W / 2, to.cx, z); view.cy = lerp(H / 2, to.cy, z); solid = ease(seg(w, .45, .7)); } else if (E) E.leave(stage, title, 1, view, 0, dt, time);
    tell(out > .5 ? stops.length : k > .5 && n ? i + 1 : i);
    ride(title, i < 0 ? e * 96 : 90, '-50%'); if (v < 0) title.style.opacity = ease(seg(v, -.42, -.02)); small.style.opacity = ease(i < 0 ? seg(e, .6, 1) : 1) * (1 - out); cards.forEach((c, q) => ride(c, q === i ? (n ? e * 96 : out * 96) : q === i + 1 ? -(1 - e) * 96 : 90, '0'));
    steps.style.opacity = enter * (1 - out); steps.style.pointerEvents = out > .1 ? 'none' : '';
    // the waterline comes down: everything under it sinks with it, slowly at first
    const sink = line > 0 ? line * line / (line + H * .25) : 0; stage.style.transform = sink ? `translate3d(0,${sink.toFixed(1)}px,0)` : '';
    water(dt, vel / dt, time); if (ready) draw(solid, time);
    const cl = Math.cos(view.lat * RAD), sl = Math.sin(view.lat * RAD);
    for (const p of pins) { const la = p.at[0] * RAD, dl = (p.at[1] - view.lon) * RAD, x = Math.cos(la) * Math.sin(dl), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(dl), y = y0 * cl - z0 * sl, z = z0 * cl + y0 * sl, o = ready ? seg(z, .12, .34) * (i < 0 ? seg(e, .5, .9) : 1) * (1 - out) : 0;
      p.el.style.transform = `translate3d(${(view.cx + x * view.r).toFixed(1)}px,${(view.cy - y * view.r).toFixed(1)}px,0)`; p.el.style.opacity = o; p.el.style.visibility = o > .05 ? 'visible' : 'hidden'; if (o < .3 && p.el.classList.contains('open')) open(null);
      p.el.classList.toggle('left', x > .25); if (!p.el.classList.contains('open')) { const py = view.cy - y * view.r, ch = p.card.offsetHeight, top = clamp(py - ch * .42, 100, Math.max(100, H - 20 - ch)); p.card.style.setProperty('--top', (top - py).toFixed(0) + 'px'); } p.el.style.zIndex = p.el.classList.contains('open') ? 9 : Math.round(z * 5) + 1; }
  }
  function size() { W = document.documentElement.clientWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2); for (const c of [canvas, fx]) { c.width = Math.round(W * D); c.height = Math.round(H * D); } x2.setTransform(D, 0, 0, D, 0, 0); }
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - H) < 120) return; lw = innerWidth; size(); });
  size(); tell(0); requestAnimationFrame(frame); window.globe = { place: () => (stops[Math.min(stops.length - 1, Math.max(0, now))] || {}).placeId, marks, HOLD, LENGTH, END, at: q => { scrollTo({ top: top() + (IN + q) * H, behavior: 'instant' }); v = was = q; } };
})();
