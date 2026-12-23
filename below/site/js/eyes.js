/* Through her eyes: the camera swings round behind her, goes in through the hood and looks out of her mask.
   All around hang the photos of past dives, on the inside of a ball. Drag to look around, tap a photo to open it.
   dive.js calls frame(e): e = screens scrolled since she settled on the rope.
   Then globe.js calls leave(): we back out through the wall of photos, see it as a ball from outside, and it turns into the Earth. Photos: gallery-art.js, captions: data.js. */
window.eyes = (() => {
  const $ = s => document.querySelector(s), box = $('#eyes'); if (!box) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, canvas = $('#dome'), head = $('#nape'), cap = $('#eyesCap'), look = $('#look'), PAST = window.BELOW.past, N = PAST.length;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t * t * (3 - 2 * t), soft = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (a, b, t) => a + (b - a) * t, RAD = Math.PI / 180;
  const LENGTH = 3.5, OPEN = 2.4, WALL = 1.45, CW = 30 * RAD, RH = 20.4 * RAD;           // OPEN: the stop where the gallery is fully there. CW, RH: size of one photo, seen from the middle of the ball
  let W = 1, H = 1, D = 1, yaw = 0, pitch = 0, vy = 0, vp = 0, drag = null, hover = null, ready = false, live = false, shown = -1, openAt = 0, e0 = 0, hot = 0, back = 0, away = false; const warm = [];        // warm: the photos the mouse has touched, each fades in and out on its own
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); let un = null; const tan = () => Math.tan((W < 760 ? 33 : 31.5) * RAD);
  if (gl) {
    const fs = `#version 300 es
    precision highp float;precision highp sampler2DArray;uniform vec2 R,O;uniform float D,T,YAW,PIT,K,M,LOD,HOT,Z,F;uniform vec3 HV[6];uniform sampler2DArray P;out vec4 o;
    const float CW=${CW.toFixed(5)},RH=${RH.toFixed(5)};
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    // Z: how far we have backed away from the middle of the ball. past 1 we are outside it and look through it at the far wall
    vec4 see(vec2 p){
      vec2 q=(p-O)/R.y*2.*K; vec3 d=normalize(vec3(q.x,-q.y,1.)); float b=Z*length(d.xy), px=2.*K/(R.y*D), al=1.-smoothstep(1.-max(1.6*px*Z,1e-5),1.,b), far=Z*d.z+sqrt(max(0.,1.-b*b)); vec3 s=d*far-vec3(0.,0.,Z); float cs=clamp(abs(dot(d,s)),.1,1.), aw=.0012*max(1.,far/cs), lod=clamp(LOD+log2(max(far,1.))+.7*log2(1./cs),0.,6.); d=s; float cp=cos(PIT),sp=sin(PIT); d=vec3(d.x,d.y*cp+d.z*sp,d.z*cp-d.y*sp);
      float lon=atan(d.x,d.z)+YAW, lat=asin(clamp(d.y,-1.,1.)); lon+=sin(lat*9.+T*.7)*.0028; lat+=sin(lon*8.+T*.8)*.0030;
      float row=floor(lat/RH+.5), v=lat/RH-row, x=lon/CW+.5*mod(row,2.), col=floor(x+.5), u=x-col; col=mod(col,12.); float cl=cos(row*RH);
      float net=pow(1.-abs(sin(lon*7.+noise(vec2(lon*4.,lat*4.)+T*.2)*5.+T*.4)*sin(lat*9.+noise(vec2(lat*4.,lon*3.)-T*.2)*5.)),7.);
      vec3 sea=mix(vec3(.012,.13,.21),vec3(.05,.40,.52),smoothstep(-.7,.8,lat))+net*vec3(.05,.14,.15);
      vec2 size=vec2(CW*cl,RH)*.5-.0125, z=vec2(u*CW*cl,v*RH); vec2 g=abs(z)-size+.022; float sd=length(max(g,0.))+min(max(g.x,g.y),0.)-.022;
      float me=0.; for(int i=0;i<6;i++) me=max(me,HV[i].z*(1.-step(.5,abs(col-HV[i].x)+abs(row-HV[i].y)))); float on=1.-smoothstep(-aw,aw,sd); vec3 c=sea*(1.-.35*exp(-max(sd,0.)/.02));
      if(on>0.){ float idx=mod(col*5.+(row+9.)*7.,${N}.); vec2 t=vec2(z.x/(size.x*2.),-z.y/(size.y*2.))*(1.-.085*me); float fit=(size.x/size.y)/1.5; t.x*=min(1.,fit); t.y*=min(1.,1./fit); vec3 ph=textureLod(P,vec3(t+.5,idx),lod).rgb; ph*=mix(1.,.84,HOT*(1.-me))*(1.+.07*me); ph+=net*vec3(.05,.09,.09); ph+=vec3(.5,.7,.7)*exp(-abs(sd)/.0022)*(.35+.5*me); c=mix(c,ph,on); }
      c*=mix(1.,.5+.5*cs,smoothstep(1.,1.8,Z)); return vec4(c,al); }
    void main(){
      vec2 p=vec2(gl_FragCoord.x/D,R.y-gl_FragCoord.y/D), c=p-R*.5; float r=length(c/vec2(R.x,max(R.y,R.x*.62))*2.), out1=smoothstep(0.,.5,Z), s=smoothstep(.62,1.12,r)*(1.-out1), al=1.; vec3 col;
      // sharp in the middle, pulled apart into colours at the edge, like looking through thick glass
      if(s<.01){ vec4 w=see(p); col=w.rgb; al=w.a; } else { vec3 sum=vec3(0.),wt=vec3(0.); float j=hash(p)*.5; for(int i=0;i<9;i++){ float k=(float(i)+j)/9.; vec3 w=vec3(smoothstep(.75,0.,k),1.-abs(k-.5)*1.7,smoothstep(.25,1.,k))+.03; sum+=see(R*.5+c*(1.-s*.17*k)).rgb*w; wt+=w; } col=sum/wt; }
      col*=1.-.42*smoothstep(.75,1.35,r)*(1.-out1);
      // the mask: one wide lens with room for the nose, black rubber round it
      vec2 m=c/M, b=vec2(min(R.x*.45,R.y*.86),min(R.y*.40,R.x*.62)); vec2 g=abs(m+vec2(0.,b.y*.06))-b+b.y*.46; float d=length(max(g,0.))+min(max(g.x,g.y),0.)-b.y*.46, nose=length((m-vec2(0.,b.y*1.18))/vec2(.86,1.))-b.y*.52; float h=clamp(.5-.5*(d+nose)/(b.y*.16),0.,1.); d=mix(d,-nose,h)+b.y*.16*h*(1.-h); d*=M;
      float edge=smoothstep(-1.5,1.5,d), inner=exp(-max(-d,0.)/(26.*M)); col*=1.-.55*inner*(1.-edge); col+=vec3(.30,.62,.70)*exp(-pow((d+7.*M)/(1.6*M),2.))*.28*(1.-edge)*smoothstep(.4,-.9,m.y/b.y);
      vec3 rub=vec3(.012,.022,.030)+vec3(.035,.085,.11)*exp(-max(d,0.)/(20.*M))*(.6+.4*noise(p/3.))*smoothstep(1.2,-1.,m.y/b.y); o=vec4(mix(col,rub,edge),1.)*al*F; }`;
    const sh = (k, s) => { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(q)); return q; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); un = Object.fromEntries(['R', 'D', 'T', 'YAW', 'PIT', 'K', 'M', 'LOD', 'HOT', 'Z', 'F', 'O', 'HV', 'P'].map(n => [n, gl.getUniformLocation(pr, n)])); gl.uniform1i(un.P, 0);
  }
  let art = null;
  function load() {
    if (load.on) return; load.on = true; const s = document.createElement('script'); s.src = 'js/gallery-art.js?v=60'; s.onload = async () => { art = window.BELOW_GALLERY; if (!gl) return; const pics = await Promise.all(art.map(async q => { const i = new Image(); i.src = q; await i.decode(); return i; }));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture()); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, 768, 512, N); for (let i = 0; i < N; i++) { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 768, 512, 1, gl.RGBA, gl.UNSIGNED_BYTE, pics[i]); if (i % 4 === 3) await new Promise(requestAnimationFrame); } gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ready = true; }; document.head.append(s);
  }
  // which photo is under this point: the same sums as in the shader
  function hit(x, y) {
    const k = tan(), qx = (x - W / 2) / H * 2 * k, qy = -(y - H / 2) / H * 2 * k, n = Math.hypot(qx, qy, 1), cp = Math.cos(pitch), sp = Math.sin(pitch), dx = qx / n, dy = (qy * cp + sp) / n, dz = (cp - qy * sp) / n, lon = Math.atan2(dx, dz) + yaw, lat = Math.asin(clamp(dy, -1, 1)), row = Math.floor(lat / RH + .5), col = Math.floor(lon / CW + .5 * (((row % 2) + 2) % 2) + .5), c = ((col % 12) + 12) % 12;
    return { col: c, row, i: (((c * 5 + (row + 9) * 7) % N) + N) % N };
  }
  function show(i) {
    shown = (i + N) % N; const p = PAST[shown], big = n => `img/past-${String((n + N) % N).padStart(2, '0')}.jpg`; openAt = e0;
    look.innerHTML = `<button class="lk-side prev" data-go-photo="-1" aria-label="Photo before"><img src="${art[(shown + N - 1) % N]}" alt=""></button><figure class="lk"><img src="${big(shown)}" style="background:url(${art[shown]}) 50%/cover" alt="${p.name}"><span class="fc-date">${p.when}</span><figcaption class="fc-in"><div class="lk-say"><h3>${p.name}</h3><p>${p.text}</p></div><dl><div><dt>${p.where.split(', ')[1]}</dt><dd>${p.where.split(', ')[0]}</dd></div>${p.depth ? `<div><dt>depth</dt><dd>${p.depth} m</dd></div>` : ''}<div><dt>water</dt><dd>${p.water}°</dd></div><div><dt>divers</dt><dd>${p.group}</dd></div><div><dt>photo</dt><dd>${p.by}</dd></div></dl></figcaption><button class="lk-x" data-shut aria-label="Close the photo"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg></button></figure><button class="lk-side next" data-go-photo="1" aria-label="Next photo"><img src="${art[(shown + 1) % N]}" alt=""></button>`;
    [big(shown + 1), big(shown - 1)].forEach(s => { new Image().src = s; });
    look.classList.add('on'); look.setAttribute('aria-hidden', 'false');
  }
  const shut = () => { if (shown < 0) return; shown = -1; look.classList.remove('on'); look.setAttribute('aria-hidden', 'true'); };
  look.addEventListener('click', ev => { const g = ev.target.closest('[data-go-photo]'); if (g) show(shown + +g.dataset.goPhoto); else if (ev.target === look || ev.target.closest('[data-shut]')) shut(); });
  addEventListener('keydown', ev => { if (shown < 0) return; if (ev.key === 'Escape') shut(); if (ev.key === 'ArrowRight') show(shown + 1); if (ev.key === 'ArrowLeft') show(shown - 1); });
  canvas.addEventListener('pointerdown', ev => { if (!live) return; drag = { x: ev.clientX, y: ev.clientY, sx: ev.clientX, sy: ev.clientY, far: 0 }; canvas.setPointerCapture(ev.pointerId); canvas.classList.add('held'); });
  canvas.addEventListener('pointermove', ev => { if (!live) return; if (!drag) { hover = ev.pointerType === 'mouse' ? hit(ev.clientX, ev.clientY) : null; return; } const k = 2 * tan() / H, dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; drag.x = ev.clientX; drag.y = ev.clientY; drag.far = Math.max(drag.far, Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy)); yaw -= dx * k; vy = -dx * k * 60; if (ev.pointerType === 'mouse') { pitch = clamp(pitch + dy * k, -.42, .42); vp = dy * k * 60; } });
  const let2 = ev => { if (!drag) return; const f = drag.far; drag = null; canvas.classList.remove('held'); if (ev.type === 'pointerup' && f < 6 && ready) show(hit(ev.clientX, ev.clientY).i); };
  canvas.addEventListener('pointerup', let2); canvas.addEventListener('pointercancel', let2); canvas.addEventListener('pointerleave', () => { hover = null; });

  function size(w, h) { W = w; H = h; D = Math.min(devicePixelRatio || 1, 1.5); canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); gl && gl.viewport(0, 0, canvas.width, canvas.height); }
  // she: where her head is in the picture and how tall it is. Her body turns away while the view from behind turns in, both at the same size and place
  const NAPE = .305, turn = (she, w, hw) => { const o = soft(seg(w, 0, .9)), a = 90 * ease(seg(w, .22, .98)), h = Math.exp(lerp(Math.log(she.h), Math.log(NAPE * hw), o)), x = lerp(she.x, W / 2, o), y = lerp(she.y, H - .435 * hw, o), z = 1 + 1.7 * o;
    return { o, a, k: h / she.h, x, y, body: `scaleX(${Math.max(.02, Math.cos(a * RAD)).toFixed(4)})`, at: `${x.toFixed(1)}px ${y.toFixed(1)}px`, cut: `linear-gradient(#000 ${(46 + 54 * ease(seg(h / (NAPE * hw), .55, 1))).toFixed(1)}%,transparent ${(84 + 40 * ease(seg(h / (NAPE * hw), .55, 1))).toFixed(1)}%)`, bodyFade: 1 - ease(seg(a, 50, 60)), scene: `translate3d(${(x - she.x).toFixed(1)}px,${(y - she.y).toFixed(1)}px,0) scale(${(h / she.h).toFixed(4)})`, nape: g => `translate3d(${(x - hw / 2).toFixed(1)}px,${(y - .159 * hw).toFixed(1)}px,0) perspective(1500px) rotateY(${(90 - a).toFixed(2)}deg) scale(${(h / (NAPE * hw) * g).toFixed(4)})`, napeFade: ease(seg(a, 48, 58)) }; };
  // one picture of the ball. m: how wide the mask is open, k: lens, z: how far back we are, (cx, cy): the middle of the ball on screen, f: how solid it is
  function paint(dt, time, m, k, z, cx, cy, f) {
    if (!drag) { yaw += vy * dt; pitch = clamp(pitch + vp * dt, -.42, .42); const g = Math.exp(-dt * 3.2); vy *= g; vp *= g; if (!still && shown < 0) yaw += dt * .022; pitch += (0 - pitch) * Math.min(1, dt * (z > .02 ? 2 : .35)); }
    const h = live && hover && !drag ? hover : null; hot += ((h ? 1 : 0) - hot) * (1 - Math.exp(-dt * 4));
    if (h && !warm.some(w => w.c === h.col && w.r === h.row)) { if (warm.length > 5) warm.sort((a, b) => b.z - a.z).pop(); warm.push({ c: h.col, r: h.row, z: 0 }); } for (const w of warm) w.z += ((h && w.c === h.col && w.r === h.row ? 1 : 0) - w.z) * (1 - Math.exp(-dt * 5)); for (let i = warm.length; i--;) if (warm[i].z < .004 && !(h && warm[i].c === h.col && warm[i].r === h.row)) warm.splice(i, 1);
    const q = new Float32Array(18); warm.forEach((w, i) => q.set([w.c, w.r, w.z * w.z * (3 - 2 * w.z)], i * 3)); gl.uniform3fv(un.HV, q);
    gl.uniform2f(un.R, W, H); gl.uniform2f(un.O, cx, cy); gl.uniform1f(un.D, D); gl.uniform1f(un.T, time); gl.uniform1f(un.YAW, yaw); gl.uniform1f(un.PIT, pitch); gl.uniform1f(un.K, k); gl.uniform1f(un.M, m); gl.uniform1f(un.HOT, hot); gl.uniform1f(un.Z, z); gl.uniform1f(un.F, f);
    gl.uniform1f(un.LOD, clamp(Math.log2(768 / (CW / (2 * tan()) * H * D)) + .1, 0, 4)); gl.drawArrays(gl.TRIANGLES, 0, 3); if (h) canvas.style.cursor = 'pointer';
  }
  // returns what the old scene has to do and whether it is fully covered
  function frame(e, on, dt, time, she) {
    if (e > -3) load(); if (!on || e <= 0) { if (box.style.visibility !== 'hidden') { box.style.visibility = canvas.style.visibility = head.style.visibility = 'hidden'; canvas.style.pointerEvents = 'none'; cap.style.opacity = 0; shut(); } live = false; return { covered: e > 1.4, body: 'none', bodyFade: 1, scene: 'none' }; }
    box.style.visibility = 'visible'; const push = seg(e, .95, 1.5), black = ease(seg(e, 1.2, 1.45)), hw = Math.max(W * .92, H * 1.2), T = turn(she, seg(e, 0, 1.08), hw), out = { ...T, covered: e > 1.46 };
    if (Math.abs(e - openAt) > .12) shut(); yaw += (Math.max(e, WALL) - Math.max(e0, WALL)) * .3; e0 = e;
    head.style.visibility = e < 1.5 ? 'visible' : 'hidden'; head.style.width = hw + 'px'; head.style.transform = T.nape(Math.exp(Math.log(9) * push * push)); head.style.opacity = T.napeFade; head.style.webkitMaskImage = head.style.maskImage = T.cut;
    box.style.backgroundColor = `rgba(3,8,12,${black})`;
    const c = ease(seg(e, OPEN - .35, OPEN)) * (1 - ease(seg(e, LENGTH - .45, LENGTH - .1))); cap.style.opacity = c; cap.style.transform = `translateY(${((1 - c) * 24).toFixed(1)}px)`;
    if (away) { live = false; return out; }
    const dome = e > 1.42 && ready; canvas.style.visibility = dome ? 'visible' : 'hidden'; live = dome && e > 2.1; canvas.style.pointerEvents = live ? 'auto' : 'none'; if (!dome) return out;
    back = back < .003 ? 0 : back * Math.exp(-dt * 12); paint(dt, time, e < 1.95 ? lerp(.06, 1, ease(seg(e, 1.45, 1.95))) : Math.exp(Math.log(2.9) * ease(seg(e, 1.95, 2.4))), tan() * lerp(1.5, 1, ease(seg(e, WALL, OPEN))), back, W / 2, H / 2, 1);
    return out;
  }
  // the way out: the picture moves over to the globe's stage so nothing jumps. z: 0 in the gallery, 1 a ball exactly as big as the globe. gives back how big the ball looks now
  function leave(stage, before, z, g, f, dt, time) {
    if (!away) { away = true; live = false; hover = drag = null; shut(); canvas.classList.remove('held'); canvas.style.pointerEvents = 'none'; stage.insertBefore(canvas, before); }
    const k = tan(), full = Math.hypot(1, H / 2 / (k * g.r)); back = full * z; const on = ready && f > 0; canvas.style.visibility = on ? 'visible' : 'hidden'; if (on) paint(dt, time, 2.9 + back * 8, k, back, lerp(W / 2, g.cx, z), lerp(H / 2, g.cy, z), f);
    return back > 1.02 ? H / 2 / (k * Math.sqrt(back * back - 1)) : W * 4;
  }
  function home() { if (!away) return; away = false; box.insertBefore(canvas, cap); }
  return { frame, leave, home, size, LENGTH, OPEN, hit, show, shut };
})();
