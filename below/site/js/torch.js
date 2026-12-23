/* The questions: the diver from the top of the page hovers in the dark, kicking slowly, and turns her torch to the question under the mouse,
   or to the open one. swim.js bends her body, torch-art.js is her picture with the torch in her fist. Everything else is drawn here: the soft beam, the dust in it and her bubbles. */
(() => {
  const $ = s => document.querySelector(s), sec = $('#questions'), canvas = $('#fqSea'), body = $('#fqSwim'), list = $('#faq'); if (!sec || !canvas || !body || !window.makeSwimmer) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
  let swim = null, W = 1, H = 1, D = 1, time = 0, last = 0, born = 0, aim = Math.PI, spin = 0, y = null, vy = 0, phase = 0, reach = 500, over = null, mx = null, on = 0;
  const fs = `#version 300 es
  precision highp float;uniform vec2 R,P,U,Q,B;uniform float D,T,S,L,IN,HIT;out vec4 o;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec2 p=vec2(gl_FragCoord.x/D,R.y-gl_FragCoord.y/D); vec3 c=mix(vec3(.006,.056,.106),vec3(.002,.018,.036),smoothstep(0.,1.,p.y/R.y)); c+=vec3(.0,.034,.054)*exp(-pow(length((p-B)/vec2(R.x*.34,R.y*.40)),2.));
    c=mix(vec3(.0078,.0627,.1216),c,smoothstep(0.,180.*S,p.y)); /* starts in the very colour the night dive ends in */
    // the beam. al: along it, ac: across it. it is widest and faintest far away, and has no hard side anywhere
    vec2 d=p-P; float al=dot(d,U), ac=d.x*U.y-d.y*U.x, a=max(al,.001), w=7.*S+a*.185, fan=ac/(a+90.*S);
    float cone=exp(-pow(ac/w,2.)*1.5)*smoothstep(-6.,60.*S,al), far=exp(-a/(L*.85));
    float rays=noise(vec2(fan*15.+T*.05,T*.22))*.6+noise(vec2(fan*34.-T*.07,T*.30+5.))*.4; rays=.62+.76*rays;
    float smoke=.70+.60*noise(d*.007/S+vec2(-T*.10,T*.05))*(.5+noise(d*.019/S+vec2(T*.08,4.))); vec3 warm=mix(vec3(1.,.90,.74),vec3(.56,.78,.82),smoothstep(0.,L*1.1,a));
    float b=cone*far*rays*smoke*IN; c+=warm*b*(.34+.14*HIT); c+=warm*exp(-pow(ac/(w*2.4),2.))*smoothstep(-40.,120.,al)*exp(-a/(L*.7))*.050*IN;
    // dust that drifts through the water and shows up inside the beam
    for(int i=0;i<3;i++){ float s=(26.+float(i)*18.)*S; vec2 g=(p+vec2(T*(6.+float(i)*3.),T*(-4.-float(i)*1.5)))/s, id=floor(g); float r=hash(id+float(i)*13.); if(r>.66){ vec2 f=fract(g)-.5-(vec2(hash(id+3.),hash(id+5.))-.5)*.8; float k=smoothstep(.065,.0,length(f))*(.55+.45*sin(T*1.2+r*60.)); c+=mix(warm,vec3(.5,.8,.9),.4)*k*(b*.95+.010)*(r-.6)*2.2; } }
    // a soft pool of light on the question
    vec2 h=(p-Q)/vec2(330.,84.); c+=vec3(.95,.88,.72)*exp(-dot(h,h)*1.2)*.070*HIT*IN;
    // her breath: a few small bubbles on their way up
    for(int i=0;i<9;i++){ float f=float(i), z=hash(vec2(f,2.)), t=fract(T*(.062+z*.03)+hash(vec2(f,9.))); vec2 q=B+vec2(-6.+sin(t*11.+f*2.)*(4.+t*16.)*S+(z-.5)*30.*t,-18.-t*330.)*vec2(1.,S); float r=(1.3+z*z*4.2)*S*(.6+.7*t), e=length((p-q)*vec2(1.,1.12)); float ring=smoothstep(r+1.4,r-.6,e)*(.22+.34*smoothstep(r*.2,r,e))+smoothstep(r*.42+.6,0.,length(p-q+vec2(r*.3,r*.34)))*.75; c+=vec3(.62,.90,.96)*ring*smoothstep(0.,.08,t)*smoothstep(1.,.55,t)*.42*IN; }
    // the glow of the lens
    float r=length(d)/S; c+=vec3(1.,.95,.84)*(exp(-r*r/34.)*.85+exp(-r/20.)*.20+exp(-r/80.)*.07)*(.97+.03*sin(T*5.))*IN;
    /* the last stretch sinks into the dark of the cave, so there is no line where the next part starts */
    c=mix(c,vec3(.0,.005,.014),smoothstep(R.y-420.*S,R.y-10.,p.y));
    o=vec4(c+(hash(p+fract(T)*61.)-.5)*.012,1.); }`;
  const sh = (k, s) => { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(q)); return q; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); const un = Object.fromEntries(['R', 'P', 'U', 'Q', 'B', 'D', 'T', 'S', 'L', 'IN', 'HIT'].map(n => [n, gl.getUniformLocation(pr, n)]));

  /* which question gets the light */
  const light = d => { if (d === over) return; over = d; [...list.children].forEach(q => q.classList.toggle('lit', q === d)); };
  list.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; light(e.target.closest('details')); mx = e.clientX; }); list.addEventListener('pointerleave', () => { light(null); mx = null; }); list.addEventListener('focusin', e => light(e.target.closest('details'))); list.addEventListener('focusout', () => light(null));
  function size() { const w = sec.clientWidth, h = sec.clientHeight, d = Math.min(devicePixelRatio || 1, 1.5); if (w === W && h === H && d === D) return; W = w; H = h; D = d; canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); gl.viewport(0, 0, canvas.width, canvas.height); swim.size(W, H); }
  function load() { if (load.on) return; load.on = true; const s = document.createElement('script'); s.src = 'js/torch-art.js?v=113'; s.onload = () => { swim = window.makeSwimmer(body); W = 0; }; document.head.append(s); }
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!still) time += dt;
    const b = sec.getBoundingClientRect(); if (b.top < innerHeight * 2.5) load(); if (!swim || b.top > innerHeight || b.bottom < 0) return; size(); if (b.top < innerHeight * .6) born = Math.min(1, born + dt * .8);
    const phone = W < 760, len = phone ? W * .74 : clamp(W * .36, 360, 640), S = len / 640, N = swim.N, hip = .45, row = over || list.querySelector('[open]') || list.firstElementChild, head = row.firstElementChild, r = head.getBoundingClientRect(), range = document.createRange(); range.selectNodeContents(head);
    const tw = range.getBoundingClientRect(), Q = [clamp(mx !== null && over ? mx : tw.left + tw.width * .6, tw.left + 40, tw.right + 20), r.top - b.top + r.height / 2];
    /* she drifts to the height of the question, slowly, and never hangs quite still */
    const home = phone ? H - len * .30 : lerp(Math.min(H * .5, innerHeight * .54), Q[1] + H * .06, .42); if (y === null) y = home; vy += ((home - y) * 5 - vy * 3.6) * dt; y += vy * dt;
    const cx = (phone ? W * .62 : W * .985 - len * .55) + Math.sin(time * .42) * 7 * S, cy = y + Math.sin(time * .8) * 6 * S;
    /* her arms and shoulders point at it, hips and legs come after. the hands move, so the aim is worked out twice */
    const pose = q => { const rest = Math.PI + .10 + (q - Math.PI) * .22, A = Array.from({ length: N + 1 }, (_, i) => { const k = i / N; return lerp(q, rest, smooth((k - .10) / .48)) - .10 * smooth((k - .5) / .5) + swim.wave(k, .055 + Math.min(.05, Math.abs(vy) * .0006), phase); }); return { A, P: swim.lay(cx, cy, A, len, Math.round(hip * N)) }; };
    /* the middle of the lens, measured on her picture */
    const lens = z => { const a = z.A[1], k = len * .0182, [x, y] = z.P[1]; return [x - Math.sin(a) * k, y + Math.cos(a) * k]; };
    let want = aim; for (let i = 0; i < 2; i++) { const p = lens(pose(want)); want = Math.atan2(Q[1] - p[1], Q[0] - p[0]); if (want < 0) want += Math.PI * 2; } want = clamp(want, Math.PI - .62, Math.PI + .62);
    spin += ((want - aim) * 26 - spin * 8.4) * dt; aim += spin * dt; phase += dt * (1.7 + Math.min(3, Math.abs(vy) * .03 + Math.abs(spin) * 2));
    const z = pose(aim + (still ? 0 : Math.sin(time * 1.1) * .008)), U = [Math.cos(z.A[0]), Math.sin(z.A[0])], P = lens(z), far = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    reach += (far - reach) * Math.min(1, dt * 4); on += ((over ? 1 : .45) - on) * Math.min(1, dt * 4); const i = smooth(born), m = z.P[Math.round(N * .19)];
    gl.uniform2f(un.R, W, H); gl.uniform2f(un.P, ...P); gl.uniform2f(un.U, ...U); gl.uniform2f(un.Q, P[0] + U[0] * reach, P[1] + U[1] * reach); gl.uniform2f(un.B, m[0], m[1]); gl.uniform1f(un.D, D); gl.uniform1f(un.T, time); gl.uniform1f(un.S, S); gl.uniform1f(un.L, Math.max(reach, 260)); gl.uniform1f(un.IN, i); gl.uniform1f(un.HIT, on); gl.drawArrays(gl.TRIANGLES, 0, 3);
    swim.draw([{ look: 'torch', ...z, len, roll: null, line: [-1e5, 0, 0], tint: [.012, .105, .165], murk: .12, glow: .07, light: 1.30, alpha: i }], time);
  }
  requestAnimationFrame(frame);
})();
