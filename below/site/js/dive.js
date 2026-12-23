/* The dive: one sticky stage driven by scroll.
   u = screens scrolled. p = position on the dial: 0 is the first level, N is Quiet.
   The levels themselves (depth, words) live in data.js. */
window.dive = { depth: 0 };
(() => {
  const $ = s => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dive = $('#dive'), stage = $('#stage'), root = document.documentElement;
  const S = [1, 2, 3, 4].map(i => $('#s' + i)), bg = S.map(s => s.querySelector('.bg'));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (v, a, b) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const soft = t => t * t * t * (t * (t * 6 - 15) + 10);       // gentler start and stop than ease
  const LV = window.BELOW.levels, N = LV.length, HEART = LV.findIndex(l => l.heart), BLUE = HEART - .9, LAST = 2.7;
  // the page scrolls past the water one to one. stop i is where its words sit in the middle of the screen
  const TEXT = [1.7, 3.15, 4.75, 6.55], AT = i => i < N ? TEXT[i] - .5 + 1.3 : AT(N - 1) + LAST, EYES = window.eyes, VIEW = AT(N) + .55, LENGTH = VIEW + (EYES ? EYES.LENGTH : .6), RISE = LENGTH + 9;        // screens of scroll, TEXT as in route.js
  const STOPS = [0, ...Array.from({ length: N + 1 }, (_, i) => AT(i)), VIEW + (EYES ? EYES.OPEN + .25 : 0), LENGTH + window.BELOW.zoomOut + .05]; let covered = false, near = null;      // covered: her mask fills the screen, so the scene behind it can rest
  let W = innerWidth, H = innerHeight, u = 0, target = 0, last = 0, vel = 0, time = 0;
  dive.style.height = (LENGTH + 1) * 100 + 'vh';

  const lift = v => ease(seg(v, .55, 1.5));        // the surface photo starts to rise only once the water below covers its edge
  const posAt = v => { if (v < AT(0)) return -1 + seg(v, 1, AT(0)); for (let i = 0; i < N; i++) if (v < AT(i + 1)) return i + (v - AT(i)) / (AT(i + 1) - AT(i)); return N; };
  const camAt = v => { const e = seg(v, 1, 1.6); if (v < AT(N - 1)) return (v < 1.6 ? .6 * (e ** 3 - e ** 4 / 2) : v - 1.3) * H; const k = seg(v, AT(N - 1), AT(N)); return (TEXT[N - 1] - .5 + 1.2 * (1 - (1 - k) ** (LAST / 1.2))) * H; };
  const depthAt = (v, p) => { if (p < 0) return LV[0].depth * ease(seg(v, .7, AT(0) - .1)); const i = Math.min(N - 1, Math.floor(p)), a = LV[i].depth, b = LV[i + 1] ? LV[i + 1].depth : LV[N - 1].depth; return Math.exp(lerp(Math.log(a), Math.log(b), p - i)); };

  /* ---------- 1. liquid headline (WebGL) ---------- */
  const liquid = (() => {
    const c = $('#liquid'), img = new Image(); img.src = window.BELOW_SURFACE;
    const gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const fs = `precision highp float;
    uniform vec2 R,O,I;uniform float D,T,F;uniform sampler2D P,X;uniform vec3 K[8];
    float line(float x){float a=mix(.4174,.4146,smoothstep(0.,.18,x));a=mix(a,.4343,smoothstep(.18,.41,x));a=mix(a,.4296,smoothstep(.41,.56,x));return mix(a,.4184,smoothstep(.56,1.,x));}
    void main(){
      vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;
      vec2 rip=vec2(0.);
      for(int i=0;i<8;i++){float age=K[i].z;if(age<0.||age>3.)continue;vec2 d=p-K[i].xy;float l=length(d)+.001;float r=l-age*190.;rip+=d/l*sin(r*.06)*exp(-r*r/2600.)*exp(-age*1.5);}
      float lx=(p.x+O.x)/I.x;
      float ly=line(lx)*I.y-O.y;
      float w=sin(p.x*.0052+T*.9)*5.+sin(p.x*.013-T*1.3)*2.4;
      w+=rip.y*10.;
      float near=exp(-abs(p.y-ly)/240.);
      float below=smoothstep(-.8,.8,p.y-(ly+w));
      float deep=clamp((p.y-ly)/180.,0.,1.);
      vec2 q=p-vec2(0.,w*near);
      q+=rip*16.*below;
      q.x+=below*sin(p.y*.022+T*1.1)*3.*deep;
      vec3 col=texture2D(P,(q+O)/I).rgb;
      vec2 t=p-vec2(0.,w*.55);
      t+=below*vec2(sin(p.y*.034-T*1.5+p.x*.006)*F*.085+sin(p.y*.085+T*2.1)*F*.02,sin(p.x*.018+T)*F*.03)*smoothstep(0.,.35,deep+.12);
      t+=rip*(below*30.+4.);
      float a=texture2D(X,t/R).r;
      vec3 foam=mix(vec3(.94,.99,.98),vec3(.52,.85,.89),clamp((p.y-ly)/(F*.5),0.,1.));
      col=mix(col,mix(vec3(.024,.125,.184),foam,below),a);
      gl_FragColor=vec4(col,1.);
    }`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), un = { R: U('R'), O: U('O'), I: U('I'), D: U('D'), T: U('T'), F: U('F'), P: U('P'), X: U('X'), K: U('K') };
    const tex = unit => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return t; };
    tex(0); tex(1); gl.uniform1i(un.P, 0); gl.uniform1i(un.X, 1);
    const words = document.createElement('canvas'), x2 = words.getContext('2d');
    const K = new Float32Array(24).fill(-1); let k = 0, lx = 0, ly = 0, fs2 = 200, ok = false, off = [0, 0], dim = [1, 1], D = 1;
    function size() {
      D = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(W * D); c.height = Math.round(H * D); gl.viewport(0, 0, c.width, c.height);
      const ar = 1920 / 1279; let iw = Math.max(W, H * ar) * 1.02, ih = iw / ar;
      const oy = clamp(ih * .43 - H * .455, 0, ih - H), fx = W < 760 ? .45 : .5, ox = clamp(iw * fx - W * .5, 0, iw - W);
      off = [ox, oy]; dim = [iw, ih];
      const phone = W < 760, pad = $('.hero-foot').offsetLeft;
      const L = ih * .4155 - oy;
      const f1 = phone ? W * .128 : Math.min(W * .082, H * .146); fs2 = phone ? W * .25 : Math.min(W * .122, H * .214);
      words.width = c.width; words.height = c.height; x2.setTransform(D, 0, 0, D, 0, 0); x2.fillStyle = '#000'; x2.fillRect(0, 0, W, H); x2.fillStyle = '#fff'; x2.textBaseline = 'alphabetic';
      const put = (s, px, x, y, ls) => { x2.font = `500 ${px}px "Funnel Display"`; if ('letterSpacing' in x2) x2.letterSpacing = ls * px + 'px'; x2.fillText(s, x, y); };
      put('ONE BREATH', f1, pad - f1 * .045, L - fs2 * .62, -.035);
      put('DOWN', fs2, pad - fs2 * .05, L + fs2 * .35, -.035);
      gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, words);
      gl.uniform2f(un.R, W, H); gl.uniform2f(un.O, ...off); gl.uniform2f(un.I, ...dim); gl.uniform1f(un.D, D); gl.uniform1f(un.F, fs2);
    }
    const ripple = (x, y) => { if (Math.hypot(x - lx, y - ly) < 46) return; lx = x; ly = y; K[k * 3] = x; K[k * 3 + 1] = y; K[k * 3 + 2] = 0; k = (k + 1) % 8; };
    const ready = Promise.all([img.decode().catch(() => {}), document.fonts.load('500 100px "Funnel Display"')]).then(() => {
      gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      size(); ok = true; draw(0); S[0].classList.add('live');
    });
    function draw(dt) { if (!ok) return; for (let i = 0; i < 8; i++) if (K[i * 3 + 2] >= 0) { K[i * 3 + 2] += dt; if (K[i * 3 + 2] > 3) K[i * 3 + 2] = -1; } gl.uniform3fv(un.K, K); gl.uniform1f(un.T, time); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    // where the waterline sits on screen for a given x, before the scene itself moves
    const line = x => { const q = (x + off[0]) / dim[0], s = (a, b) => ease(seg(q, a, b)); return lerp(lerp(lerp(lerp(.4174, .4146, s(0, .18)), .4343, s(.18, .41)), .4296, s(.41, .56)), .4184, s(.56, 1)) * dim[1] - off[1]; };
    return { size: () => ok && size(), draw, ripple, ready, line, photo: () => [...off, ...dim] };
  })();

  /* ---------- the words: they hang in the water and she swims around them ---------- */
  const fmt = d => Math.round(d).toLocaleString('en-US'), split = t => t.split(' ').map(w => `<span class="w"><i>${w}</i></span>`).join(' ');
  $('#levels').innerHTML = LV.map((l, i) => `<section class="lv ${i % 2 ? 'left' : 'right'}"><div class="zone">${l.where}</div><div class="num xl"><span>0</span><span class="unit">m</span></div><h2 aria-label="${l.title}">${split(l.title)}</h2><p aria-label="${l.text}">${split(l.text)}</p></section>`).join('');
  const lvs = [...document.querySelectorAll('.lv')].map(el => ({ el, d: el.querySelector('.num span'), zone: el.querySelector('.zone'), num: el.querySelector('.num'), w: [...el.querySelectorAll('h2 i')], p: [...el.querySelectorAll('p i')], h: 0 }));
  // between them: plain words and numbers in the water, in the same style. a tip opens its full text
  const TIPS = window.BELOW.lessons, more = f => { const say = `<span class="t">${split(f.title || TIPS[f.tip].title)}</span>${f.text ? `<span class="s">${split(f.text)}</span>` : ''}`; return f.tip ? `<button class="f-more" data-lesson="${f.tip}" aria-haspopup="dialog">${say}</button>` : `<div class="f-more">${say}<ul>${f.bars.map(([n, p, c]) => `<li><span>${n}</span><i style="--p:${p / 100};--c:${c}"></i><b>${p}%</b></li>`).join('')}</ul></div>`; };
  $('#levels').insertAdjacentHTML('beforeend', window.BELOW.facts.map(f => `<aside class="f-set${f.nums ? '' : ' solo'}"${f.left ? ` style="left:${f.left * 100}%"` : ''}><div class="zone">${f.label}</div>${f.nums ? `<div class="f-nums">${f.nums.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>` : ''}${more(f)}</aside>`).join(''));
  const sets = [...document.querySelectorAll('.f-set')].map((el, i) => ({ el, at: window.BELOW.facts[i].at, zone: el.querySelector('.zone'), nums: [...el.querySelectorAll('.f-nums>div')], w: [...el.querySelectorAll('.t .w>i')], p: [...el.querySelectorAll('.s .w>i')], bars: el.querySelector('ul'), h: 0 }));
  const names = ['Surface', ...LV.map(l => l.where), 'Quiet', 'Past dives', 'Next dives'];
  $('#steps').innerHTML = names.map((n, i) => `<button data-stop="${i}" aria-label="${n}"><span><b>${n}</b></span></button>`).join('');
  const el = { bpm: $('#bpm'), bpmBox: $('#bpmBox'), ecg: $('#ecg'), steps: [...document.querySelectorAll('#steps button')], nav: $('#nav'), foot: $('.hero-foot') };
  const text = (n, v) => { if (n.textContent !== String(v)) n.textContent = v; };
  function drawLevels(p, depth) {
    const cam = camAt(u), end = 1 - ease(seg(p, N - .62, N - .3));
    lvs.forEach((l, i) => { const y = TEXT[i] * H - cam, on = u > 1.1 && y > -l.h && y < H + l.h && end > 0; l.el.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
      l.el.style.transform = `translate3d(0,${(y - l.h / 2).toFixed(1)}px,0)`; l.el.style.opacity = i === N - 1 ? end : 1;
      const r = seg(y, H * .98, H * .56), wipe = (n, a) => { n.style.transform = `translateY(${(112 * (1 - ease(seg(r, a, a + .45)))).toFixed(1)}%)`; };
      l.zone.style.opacity = l.num.style.opacity = ease(seg(r, 0, .3)); text(l.d, fmt(clamp(depth, i ? LV[i - 1].depth : 0, LV[i].depth))); l.w.forEach((n, j) => wipe(n, .18 + j * .045)); l.p.forEach((n, j) => wipe(n, .36 + j * .016)); });
    sets.forEach(s => { const y = s.at * H - cam, on = u > 1.1 && y > -s.h && y < H + s.h && end > 0; s.el.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; s.el.style.transform = `translate3d(0,${(y - s.h / 2).toFixed(1)}px,0)`;
      const r = seg(y, H * .98, H * .56), wipe = (n, a) => { n.style.transform = `translateY(${(112 * (1 - ease(seg(r, a, a + .45)))).toFixed(1)}%)`; }; s.zone.style.opacity = ease(seg(r, 0, .3)); s.nums.forEach((n, j) => { const o = ease(seg(r, j * .08, .34 + j * .08)); n.style.opacity = o; n.style.transform = `translateY(${((1 - o) * 24).toFixed(1)}px)`; });
      s.w.forEach((n, j) => wipe(n, .18 + j * .045)); s.p.forEach((n, j) => wipe(n, .36 + j * .016)); if (s.bars) { s.bars.style.opacity = ease(seg(r, .3, .6)); s.el.style.setProperty('--r', ease(seg(r, .35, 1)).toFixed(3)); } });
    const drop = ((TEXT[N - 1] - .5) * H - cam).toFixed(1); el.ecg.style.transform = el.bpmBox.style.transform = `translate3d(0,${drop}px,0)`;
    el.bpmBox.style.opacity = ease(clamp(1.25 - Math.abs(p - HEART) * 2.6)) ; text(el.bpm, Math.round(lerp(70, 42, ease(seg(p, HEART - .6, HEART)))));
  }

  /* ---------- heartbeat ---------- */
  const ecg = $('#ecg'), ex = ecg.getContext('2d'); let phase = 0, ecgOn = false;
  function drawEcg(dt, p) {
    const show = ease(clamp(1 - Math.abs(p - HEART) * 2.4)); if (show <= 0) { if (ecgOn) { ex.clearRect(0, 0, W, H); ecgOn = false; } return; } ecgOn = true;
    const w = W, h = ecg.clientHeight, far = ease(seg(p, HEART - .7, HEART)), X0 = w * .84, gap = lerp(.07, .2, far) * Math.max(w, 700), r = .8;
    phase = (phase + dt * lerp(70, 42, far) / 60) % 1; ex.clearRect(0, 0, w, h);
    const beats = []; for (let i = 0; i < 12; i++) { const age = i + phase; beats.push([X0 - gap * (1 - Math.pow(r, age)) / (1 - r), Math.min(1, age * 7), i]); }
    const k = Math.min(1, h / 240), y0 = h * .68, f = x => { let y = 0; for (const [b, a, i] of beats) { const q = x - b; if (q < -60 || q > 80) continue; const A = a * k * (i ? 1 : 1.15); y += A * (-132 * Math.exp(-q * q / 18) + 44 * Math.exp(-((q - 11) ** 2) / 26) + 18 * Math.exp(-((q + 12) ** 2) / 30) - 20 * Math.exp(-((q - 38) ** 2) / 130)); } return y0 + y; };
    const from = W < 760 ? 0 : W * .46; let a = from, b = f(from), acc = 0; const hot = beats[0];
    for (let x = from; x <= w; x += .5) { const y = f(x); acc += Math.hypot(x - a, y - b); a = x; b = y; if (acc >= 8) { acc = 0; const on = Math.abs(x - hot[0]) < 46 && phase < .5; ex.globalAlpha = show * (on ? 1 - phase * .6 : .55 * seg(x, from, from + w * .22)); ex.fillStyle = on ? '#d3f498' : '#bfeef2'; ex.beginPath(); ex.arc(x, y, on ? 3 : 2.2, 0, 7); ex.fill(); } }
    ex.globalAlpha = 1;
  }

  /* ---------- the swimmer: floats, ducks under, winds down past the words and the animals, then stops and holds the rope ---------- */
  const swim = window.makeSwimmer && window.makeSwimmer($('#swim')); let kickPhase = 0, kickSize = .05, splash = 0, route = null, lastS = 0, pace = 0, held = 0, body = { s: 0, len: 1 };
  const mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  // every photo is slid sideways until its rope hangs in the same place, so it is one rope all the way down
  const fit = { rope: 0, sx: [0, 0] };
  function alignRope() {
    const w = Math.max(W, H * 1920 / 1279), slack = w - W, phone = W < 760, x = fit.rope = W * (phone ? .74 : .655), wb = Math.max(W * 1.42, H * 1.502);
    Object.assign(bg[3].style, { width: wb + 'px', left: x - wb * .751 + 'px', objectPosition: '50% 50%', transformOrigin: '75.1% 50%' });
    stage.style.setProperty('--rope', x.toFixed(1) + 'px');
    [[2, .677, 1.22, '50%']].forEach(([i, fx, k, y]) => { const t = (x - W / 2) / k + W / 2, pos = slack > 1 ? clamp((w * fx - t) / slack) : .5; bg[i].style.objectPosition = `${(pos * 100).toFixed(2)}% ${y}`; const lim = W * (k - 1) / 2; fit.sx[1] = clamp((t - (w * fx - slack * pos)) * k, -lim, lim); });
  }
  function drawSwim(dt, p) {
    if (!swim || !liquid || !route) return; if (u > RISE + 1 || covered) { swim.draw([], time); return; }
    const phone = W < 760, G = route, n = swim.N, [ox, , iw] = liquid.photo(), q = clamp(p, 0, N), f = clamp(q - (N - 1)), cam = camAt(u), deep = ease(seg(u, .4, 1.5)), dark = ease(seg(p, N - .65, N - .1)), blue = ease(seg(p, BLUE, BLUE + .85));
    const s = f > 0 ? G.finish(f) : G.along(cam), len = lerp(G.LEN, G.END, ease(seg(f, 0, .7))); pace = lerp(pace, Math.abs(s - lastS) / Math.max(dt, .004) / H, .15); lastS = s; body = { s, len };
    const go = clamp(u < 1.6 ? Math.abs(vel) / 1.1 : pace / 1.3), falling = ease(seg(q, N - 1.25, N - .95)), want = lerp(u < .06 ? .05 : .11 + .2 * go, .015, falling);
    kickSize = lerp(kickSize, want, Math.min(1, dt * 4)); kickPhase += dt * (1.5 + 5 * go) * (1 - falling * .7);
    // at the surface the picture behind moves up and grows a little, so she has to move with it
    const z = 1 + seg(u, 0, 1.6) * .06, X = x => W / 2 + (x - W / 2) * z, Y = y => H / 2 + (y - H / 2) * z - lift(u) * .16 * H, hx = phone ? W * .57 : iw * .66 - ox, L0 = phone ? W * .72 : Math.min(iw * .47, W * .5), L2 = phone ? H * .42 : H * .66;
    const la = Y(liquid.line(hx - 200)), lb = Y(liquid.line(hx + 200)), slope = (lb - la) / 400, edge = lerp(108, -12, ease(seg(u, .5, 1.5))) / 100 * H, line = Math.min(la, lb) < edge ? [la - slope * (X(hx) - 200), slope, 1] : [edge, 0, 0];
    const k = ease(seg(u, 1.1, 1.9)); let pose;
    if (k < 1) { const y0 = Y(liquid.line(hx)) + (phone ? H * .12 : L0 * .028); pose = swim.duck({ x: lerp(X(hx), G.x0, ease(seg(u, .3, 1.4))), y: lerp(lerp(y0, H * .6, ease(seg(u, .15, .85))), H * (phone ? .26 : .56), ease(seg(u, .85, 1.6))) + Math.sin(time * .9) * 3, len: lerp(L0, L2, ease(seg(u, .25, 1.35))), turn: seg(u, .03, 1.02), kick: kickSize, phase: kickPhase }); }
    if (k > 0) {
      // the body lies along her route. near the end she stops and the legs swing down under her
      const swing = soft(seg(f, .36, .88)), fold = soft(seg(f, .66, .9)), A = [], roll = [], squeeze = [], neck = Math.round(n * .17);
      for (let i = 0; i <= n; i++) { const t = i / n, at = s - t * len, up = G.up - lerp(.56, .95, fold) * (1 - ease(seg(t, lerp(.08, .09, fold), lerp(.24, .165, fold)))); squeeze[i] = lerp(1, .4, fold * (1 - ease(seg(t, .13, .2)))); A[i] = lerp(G.a(at), up, swing) + swim.wave(t, kickSize, kickPhase); roll[i] = G.f(at) * (1 - swing); }
      let P = swim.lay(G.x(s), G.y(s) - cam + Math.sin(time * .9) * 3, A, len);
      if (fold > 0) P = swim.lay(lerp(P[neck][0], G.ropeX + .112 * G.HOLD, fold), lerp(P[neck][1], G.headY + .004 * G.HOLD + Math.sin(time * .9) * 2, fold), A, len, neck, [], squeeze);       // her head settles exactly where the holding pose has it
      pose = pose ? { P: P.map((v, i) => [lerp(pose.P[i][0], v[0], k), lerp(pose.P[i][1], v[1], k)]), A: A.map((v, i) => lerp(pose.A[i], v, k)), roll, len: lerp(pose.len, len, k) } : { P, A, roll, len };
    }
    // the hand closes by itself once she is there, so it never stops halfway
    held = near ? 1 : clamp(held + (f > .86 ? dt : -dt) / .7); if (f < .7) held = 0; const grab = soft(held), chest = pose.P[Math.round(n * .3)], lit = dark * Math.exp(-((mx * W - chest[0]) ** 2 + (my * H - chest[1]) ** 2) / (H * .36) ** 2);
    const look = { line, tint: mix3(mix3(mix3([.10, .42, .50], [.035, .24, .35], deep), [.015, .12, .21], blue), [.012, .075, .11], dark), murk: lerp(lerp(lerp(.36, .48, deep), .56, blue), .5 - lit * .35, dark), glow: lerp(lerp(lerp(.10, .2, deep), .05, blue), .03 + lit * .25, dark), light: lerp(1, .62 + lit * 1.1, dark) }, items = [{ ...look, ...pose, look: 'swim', alpha: 1 - ease(seg(grab, .4, 1)) }];
    if (grab > 0) { const A = Array.from({ length: n + 1 }, (_, i) => -Math.PI / 2 + .035 * (i / n) ** 1.6 * Math.sin(time * .9 - i / n * 2.2)); items.push({ ...look, look: 'hold', len: G.HOLD * (near ? near.k : 1), A, P: near ? swim.lay(near.x - .057 * G.HOLD * near.k, near.y - .069 * G.HOLD * near.k, A, G.HOLD * near.k) : swim.lay(G.ropeX + .0775 * G.HOLD, G.headY - .01 * G.HOLD + Math.sin(time * .9) * 2, A, G.HOLD), roll: null, alpha: ease(seg(grab, 0, .6)) }); }
    if (near) items.shift(); swim.draw(items, time);
    if (u > .12 && u < .95 && Math.abs(vel) > .12 && time > splash) { splash = time + .22; liquid.ripple(hx + (Math.random() - .3) * 150, liquid.line(hx)); }
  }
  /* ---------- the bubbles she leaves: they mark the way she came and slowly rise ---------- */
  const trail = $('#trail'), tx2 = trail.getContext('2d'), drop = document.createElement('canvas'); let trailOn = false;
  { drop.width = drop.height = 64; const b = drop.getContext('2d'), g = b.createRadialGradient(25, 23, 3, 32, 32, 29); g.addColorStop(0, 'rgba(235,255,255,.34)'); g.addColorStop(.7, 'rgba(150,225,235,.12)'); g.addColorStop(1, 'rgba(225,252,255,.55)'); b.fillStyle = g; b.beginPath(); b.arc(32, 32, 29, 0, 7); b.fill(); b.strokeStyle = 'rgba(238,255,255,.9)'; b.lineWidth = 2.4; b.beginPath(); b.arc(32, 32, 28.5, 0, 7); b.stroke(); b.fillStyle = '#fff'; b.beginPath(); b.ellipse(22, 20, 6, 3.6, -.7, 0, 7); b.fill(); }
  const rnd = (j, k) => { const v = Math.abs(Math.sin(j * 127.1 + k * 311.7) * 43758.5453); return v - Math.floor(v); };
  function drawTrail(p) {
    const a = route && u > 1.2 && u < RISE ? ease(seg(u, 1.35, 1.9)) * (1 - ease(seg(p, N - .4, N - .05))) : 0; if (a <= 0) { if (trailOn) { tx2.clearRect(0, 0, W, H); trailOn = false; } return; } trailOn = true; tx2.clearRect(0, 0, W, H);
    const G = route, cam = camAt(u), phone = W < 760, tail = body.s - body.len * .94, gap = phone ? 11 : 13, L = H * 3.2;
    for (let j = Math.floor(tail / gap); j > 0; j--) { const d = tail - j * gap; if (d > L) break; const r = rnd(j, 1), r2 = rnd(j, 2), r3 = rnd(j, 3), near = Math.min(1, d / 60), s = j * gap, y = G.y(s) - cam - d * .035 * (1 + r) - (time * 9 * (1 + r)) % 26 + 13; if (y < -20 || y > H + 20 || G.y(s) < H * .3) continue;
      const spread = (5 + Math.min(26, d * .05)) * (phone ? .6 : 1), x = G.x(s) + (r2 - .5) * spread * 2 + Math.sin(time * 1.4 + j) * 2.5, q = (r3 > .86 ? 9 : 2.4 + r3 * 5) * (phone ? .75 : 1) * (.5 + .5 * near); tx2.globalAlpha = a * (.95 - .55 * d / L) * (.55 + .45 * r) * near; tx2.drawImage(drop, x - q, y - q, q * 2, q * 2); }
    tx2.globalAlpha = 1;
  }

  /* ---------- creatures: each waits at its own depth and passes as you sink ---------- */
  const sea = window.makeCreatures && window.makeCreatures($('#sea'));
  //             place in the water (share of width, screens down), then the same for phones, then width
  const CAST = [
    { who: 'turtle', x: .225, y: 1.17, w: .19, px: .28, py: 1.02, pw: .40, tint: [.05, .34, .46], murk: .2, glow: .28, name: 'Green turtle' },
    { who: 'manta',  x: .30, y: 4.48, w: .27, px: .58, py: 4.08, pw: .50, tint: [.04, .30, .43], murk: .24, glow: .2, turn: .06, name: 'Manta ray' }
  ];
  CAST.forEach(c => { if (c.name) { c.tag = document.createElement('span'); c.tag.className = 'sea-name'; c.tag.textContent = c.name; $('#levels').append(c.tag); } });
  function drawSea(p) {
    if (!sea) return; const phone = W < 760, list = [];
    // the reef itself slides up past you as you go down
    const cam = camAt(u);
    if (u > 1) { const w = (phone ? .62 : .37) * W, h = w * sea.RATIO.reef, y = H * (phone ? 2.1 : 1.34) + h * .5 - cam * (phone ? 1 : .94) + (1 - ease(seg(u, 1, 1.7))) * H * .3; if (y > -h * .6 && y < H + h * .6) list.push({ who: 'reef', flip: true, x: w * .5 - 2, y, w, tint: [.035, .27, .40], murk: lerp(.06, .22, seg(p, 0, 1)), glow: .3, light: 1.08, alpha: 1 }); }
    for (const c of CAST) { const w = (phone ? c.pw : c.w) * W, x = (phone ? c.px : c.x) * W - Math.sin(time * .23 + c.y) * W * .01, y = (phone ? c.py : c.y) * H - cam + Math.sin(time * .5 + c.y * 2) * 9, on = u > 1.15 && y > -w * .4 && y < H + w * .4; if (c.tag) c.tag.style.opacity = 0; if (!on) continue;
      list.push({ who: c.who, x, y, w, turn: (c.turn || 0) + Math.sin(time * .4 + c.y) * .03, tint: c.tint, murk: c.murk, glow: c.glow, light: c.light, alpha: 1 });
      if (c.tag) { c.tag.style.opacity = ease(seg(y, H * .92, H * .75)); c.tag.style.transform = `translate3d(${x.toFixed(1)}px,${(y + w * sea.RATIO[c.who] * .5 + 8).toFixed(1)}px,0) translateX(-50%)`; } }
    sea.draw(list, time);
  }

  /* ---------- particles, living light and bubbles ---------- */
  const fx = $('#fx'), px = fx.getContext('2d');
  const dots = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, s: Math.random() * 6.3 }));
  function drawFx(dt, p) {
    px.clearRect(0, 0, W, H); if (u < .9 || covered) return;
    const rise = ease(seg(u, RISE + .1, RISE + .7)), fall = seg(u, 1, 1.6) * (1 - rise), quiet = seg(p, N - .7, N - .2) * (1 - rise), drift = seg(p, BLUE, HEART) * (1 - quiet);
    const flow = Math.max(pace * .4, u < 1.8 || u > RISE ? Math.abs(vel) * .5 : 0);      // specks stream past only while she moves
    for (const d of dots) {
      d.y -= dt * d.z * (.012 + flow + drift * .05 + rise * .12); d.x += Math.sin(time * .6 + d.s) * dt * .006;
      if (d.y < -.03) { d.y = 1.03; d.x = Math.random(); } if (d.y > 1.04) d.y = -.02;
      const x = d.x * W, y = d.y * H, top = 1 - clamp((.25 - d.y) / .25);
      if (fall > .02) { px.globalAlpha = fall * (1 - quiet * .75) * d.z * .5 * top; px.fillStyle = '#d6f3f4'; px.beginPath(); px.ellipse(x, y, 1.5 * d.z, 1.5 * d.z + Math.min(3.5, flow * 7 * d.z), 0, 0, 7); px.fill(); }
      if (rise > .02 && d.s > 3.6) { const q = 2 + (1 - d.y) * 15 * d.z; px.globalAlpha = rise * .5 * d.z * top; px.strokeStyle = '#eefbfa'; px.lineWidth = 1.2; px.beginPath(); px.ellipse(x, y, q, q * .82, 0, 0, 7); px.stroke(); px.globalAlpha *= .7; px.beginPath(); px.arc(x - q * .35, y - q * .3, q * .16, 0, 7); px.fillStyle = '#fff'; px.fill(); }
    }
    px.globalAlpha = 1;
  }

  /* ---------- frame ---------- */
  let mx = .33, my = .46, tx = .33, ty = .46, touched = false;
  const calm = $('#calm');
  const show = (n, o) => { n.style.opacity = o; n.style.visibility = o > .002 ? 'visible' : 'hidden'; };
  function render(dt) {
    const p = posAt(u), depth = depthAt(u, p); window.dive.depth = u > RISE ? depth * (1 - seg(u, RISE, LENGTH - .4)) : depth;
    // surface
    const up = seg(u, 0, 1.6); S[0].style.visibility = u < 1.62 ? 'visible' : 'hidden';
    S[0].style.transform = `translate3d(0,${-lift(u) * 16}vh,0) scale(${1 + up * .06})`; el.foot.style.opacity = 1 - seg(u, .15, .55);
    if (u < 1.62 && liquid) liquid.draw(dt);
    // the water comes up over the screen
    const fill = seg(u, .5, 1.5), on2 = u > .48 && p < BLUE + .75; S[1].style.visibility = on2 ? 'visible' : 'hidden';
    if (on2) {
      if (fill < 1) { const y = lerp(108, -12, ease(fill)); let g = 'polygon('; for (let i = 0; i <= 24; i++) { const x = i / 24; g += `${(x * 100).toFixed(2)}% ${(y + Math.sin(x * 7 + time * 1.6) * 1.8 + Math.sin(x * 15 - time * 2.1) * .7).toFixed(2)}%,`; } S[1].style.clipPath = g + '100% 100%,0% 100%)'; } else S[1].style.clipPath = 'none';
      const out = ease(seg(p, BLUE + .1, BLUE + .7)); S[1].style.opacity = 1 - out;  bg[1].style.transform = `translate3d(0,${(-46 * seg(u, 1, AT(HEART) - .4)).toFixed(2)}vh,0)`;
    }
    // open blue water for the free fall
    const in3 = ease(seg(p, BLUE, BLUE + .6)); show(S[2], in3); if (in3 > 0) bg[2].style.transform = `translate3d(${fit.sx[1].toFixed(1)}px,${lerp(5, -6, seg(p, BLUE, N))}vh,0) scale(1.22)`;
    drawLevels(p, depth); drawEcg(dt, p); drawSwim(dt, p); drawTrail(p); drawSea(p);
    // quiet
    const in4 = ease(seg(p, N - .65, N - .1)), on4 = u < RISE + 1 ? in4 : 0; show(S[3], on4); show(calm, u < RISE + 1 ? ease(seg(p, N - .3, N - .02)) : 0);
    if (on4 > 0) { if (!touched) { tx = .3 + Math.sin(time * .5) * .16; ty = .46 + Math.cos(time * .4) * .05; } mx += (tx - mx) * Math.min(1, dt * 5); my += (ty - my) * Math.min(1, dt * 5); const beat = 1 + .05 * Math.exp(-((time * .7 % 1) * 9)); [S[3], calm].forEach(n => { n.style.setProperty('--mx', mx * W + 'px'); n.style.setProperty('--my', my * H + 'px'); n.style.setProperty('--tr', beat); }); bg[3].style.transform = `scale(1.06) translate3d(0,${((1 - ease(seg(p, N - .75, N))) * 34).toFixed(2)}vh,0)`; }
    // through her eyes: she turns her back to us while we come closer, then we go in. eyes.js works out where her head has to be
    if (EYES && route) { const e = u - VIEW, G = route, hx = G.ropeX + .1345 * G.HOLD, hy = G.headY + .059 * G.HOLD, r = EYES.frame(e, u < LENGTH + .02, dt, time, { x: hx, y: hy, h: .108 * G.HOLD }); covered = r.covered; const on = e > 0 && !covered, sw = $('#swim').style;
      near = on && e > .04 ? r : null; sw.transformOrigin = r.at || '50% 50%'; S[3].style.transformOrigin = `${hx.toFixed(0)}px ${hy.toFixed(0)}px`; sw.transform = on ? r.body : 'none'; sw.opacity = on ? r.bodyFade : 1; S[3].style.transform = on ? r.scene : 'none'; if (e > 0) { show(calm, Math.max(0, 1 - e / .3)); if (covered) show(S[3], 0); } }
    // where we are
    const now = u < 1.3 ? 0 : u < VIEW + 1.1 ? clamp(Math.round(p), 0, N) + 1 : N + 2; el.steps.forEach((b, i) => { b.classList.toggle('now', i === now); b.classList.toggle('past', i < now); });
    const st = $('#steps').style; st.opacity = seg(u, .9, 1.4) * (1 - seg(u, LENGTH - .4, LENGTH - .1)); st.pointerEvents = u > 1 ? 'auto' : 'none';
    drawFx(dt, p);
  }

  let was = 0;
  function tick(t) {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!still) time += dt;
    target = clamp(scrollY / H, 0, LENGTH); u = still ? target : u + (target - u) * Math.min(1, dt * 9);
    if (Math.abs(target - u) < .0005) u = target; vel = lerp(vel, (u - was) / dt, .2); was = u;
    const inside = scrollY < (LENGTH + 1.05) * H, p = posAt(u);
    root.classList.toggle('on-surface', inside && u < .95);
    el.nav.style.opacity = inside && !el.nav.classList.contains('open') ? 1 - .5 * seg(p, N - .5, N - .1) * (1 - seg(u, VIEW, VIEW + .5)) : 1;
    if (inside) render(dt);
    requestAnimationFrame(tick);
  }
  function size() {
    W = document.documentElement.clientWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, 2), phone = W < 760;
    el.steps.forEach(b => b.style.setProperty('--w', b.querySelector('b').offsetWidth + 32 + 'px')); lvs.forEach(l => { l.h = l.el.offsetHeight; }); sets.forEach(s => { s.h = s.el.offsetHeight; });
    [[fx, px], [ecg, ex], [trail, tx2]].forEach(([c, x]) => { c.width = c.clientWidth * d; c.height = c.clientHeight * d; x.setTransform(d, 0, 0, d, 0, 0); }); alignRope(); route = window.makeRoute(W, H, fit.rope); liquid && liquid.size(); swim && swim.size(W, H); EYES && EYES.size(W, H); sea && sea.size(W, H);
  }
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - H) < 120) return; lw = innerWidth; size(); });
  stage.addEventListener('pointermove', e => { liquid && liquid.ripple(e.clientX, e.clientY); tx = e.clientX / W; ty = e.clientY / H; touched = true; });
  const go = i => scrollTo({ top: STOPS[i] * H, behavior: still ? 'auto' : 'smooth' });
  stage.addEventListener('click', e => { const b = e.target.closest('[data-stop],[data-go]'); if (b) go(+(b.dataset.stop || b.dataset.go)); });
  $('#take').addEventListener('click', () => { const b = $('#take'), r = b.getBoundingClientRect(); const f = document.createElement('span'); f.className = 'ltag fly'; f.textContent = 'Yours'; f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; document.body.append(f); b.classList.add('gone');
    const end = () => { f.remove(); root.classList.add('has-tag'); }; if (still) { end(); go(N + 2); return; }
    const n = $('.nav-book').getBoundingClientRect(); f.animate([{ transform: 'none' }, { transform: `translate(${(n.left - r.left) * .5}px,${-H * .3}px) rotate(-10deg)`, offset: .5 }, { transform: `translate(${n.left - r.left - 8}px,${n.top - r.top + 8}px)` }], { duration: 1100, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = end; go(N + 2); });
  size(); document.fonts && document.fonts.ready.then(size); requestAnimationFrame(tick); if (sea) { if (document.readyState === 'complete') sea.load(); else addEventListener('load', sea.load); }
  Object.assign(window.dive, { at: v => { scrollTo({ top: v * H, behavior: 'instant' }); u = v; was = v; }, stops: STOPS, at3: AT, VIEW, RISE });
})();
