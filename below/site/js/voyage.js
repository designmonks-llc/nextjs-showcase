/* The waterline comes down over the globe and we are out in a calm morning. The dive yacht sails in from the right,
   the camera goes along with it, then in through the open side door to the gear wall. gear.js fills the wall.
   t = screens scrolled inside this section. The pictures live in yacht-art.js, all measurements below are pixels in those pictures. */
(() => {
  const $ = s => document.querySelector(s), sec = $('#boat'); if (!sec) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, stage = sec.querySelector('.s-stage'), canvas = $('#daysea'), cabin = $('#cabin'), room = $('#room'), head = $('#cabHead'), say = $('#sail');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t, mixLog = (a, b, t) => Math.exp(lerp(Math.log(a), Math.log(b), t));
  const IN = 1.30, SHELF = 2.45, LENGTH = 3.20, DOOR = { x: 817.5, y: 629.5, w: 265, h: 185 }, LINE = 782, FAR = 560;      // the open door in the side of the yacht, the water along the hull, the horizon
  const WALL = { top: .262, h: .432, w: .90 };                                                             // the gear shelf in the photo of the gear room, in shares of its height
  sec.style.height = (LENGTH + 1) * 100 + 'vh'; $('#gear').style.top = SHELF * 100 + 'vh';
  let W = 1, H = 1, D = 1, side = 1, top = 0, swipe = false, v = 0, vv = 0, last = 0, time = 0, seen = false, inside = null, ready = false, tint = '';

  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); let un = null;
  if (gl) {
    const fs = `#version 300 es
    precision highp float;uniform vec2 R,C;uniform float D,T,S,HZ,BK,SK,PAN,SAIL,YL,DARK;uniform sampler2D Y,E,G;out vec4 o;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    vec4 ship(vec2 q){vec2 u=q/vec2(1536.,1024.);return u.x<0.||u.x>1.||u.y<0.||u.y>1.?vec4(0.):texture(Y,u);}

    void main(){
      vec2 p=vec2(gl_FragCoord.x/D,R.y-gl_FragCoord.y/D); vec4 base=vec4(0.);
      {
        // the empty sea: one photo. every wave keeps its own shape and only trembles, two moments of the same water fade into each other
        float d=p.y-HZ; vec3 c;
        if(d>0.){ float k=.12+d/R.y*1.8; vec2 m=vec2((p.x-R.x*.5-PAN)/BK+768.,d/BK+588.); vec2 n=vec2(noise(m*vec2(.045,.20)+vec2(T*.8,-T*1.1)),noise(m*vec2(.05,.24)+vec2(5.-T*.7,-T*.9)))-.5; m+=n*vec2(6.,3.2)*k; m.y=max(m.y,588.);
          float w=smoothstep(.2,.8,.5+.5*sin(T*1.1+noise(m*vec2(.012,.05))*9.)); c=mix(texture(E,m/vec2(1536.,1024.)).rgb,texture(E,(m+vec2(211.,5.*k))/vec2(1536.,1024.)).rgb,w); }
        else c=texture(E,vec2((p.x-R.x*.5-PAN*.05)/SK+768.,min(d/SK+585.,585.))/vec2(1536.,1024.)).rgb;
        // the yacht: a photo too, taken in the same light, with its own bow wave and reflection. that water streams past the hull
        vec2 q=(p-C)/S+vec2(817.5,629.5); float wet=max(smoothstep(779.,790.,q.y),(1.-smoothstep(150.,270.,q.x))*smoothstep(738.,762.,q.y)); vec4 y=ship(q);
        if(wet>0.){ vec2 n=vec2(noise(q*vec2(.04,.18)+vec2(T*.8,-T*1.2)),noise(q*vec2(.045,.22)+vec2(3.-T*.6,-T)))-.5; n*=vec2(7.,3.2)*smoothstep(775.,840.,q.y); float a=fract(T*.5),b=fract(T*.5+.5),go=30.*SAIL; vec4 y1=ship(q+n-vec2((a-.5)*go,0.)),y2=ship(q+n-vec2((b-.5)*go,0.)); y=mix(y,mix(y1,y2,abs(a*2.-1.)),wet); }
        base=vec4(c*(1.-y.a)+y.rgb,1.);
        // the open door: clear, so the gear room behind shows through, in the shade of the deck
        float e=max(abs(q.x-817.5)-132.,abs(q.y-629.5)-92.)*S, hole=1.-smoothstep(-.8,.8,e), sh=clamp(DARK+.55*exp(min(e,0.)/(13.*S))*step(.001,DARK),0.,1.); base=mix(base,vec4(vec3(.02,.025,.03)*sh,sh),hole);
        base.rgb+=(hash(p+fract(T)*61.)-.5)*.022*base.a;
      }
      // the waterline comes down. under it the canvas is clear, so the globe shows through. it is the photo from the top of the page, its edge already has the right softness
      if(YL<R.y*1.23){ float yl=YL, gs=max(R.x/1920.,.62)*1.04, u=(p.x/gs+(1920.-R.x/gs)*.5)/1920.; float a=mix(.4174,.4146,smoothstep(0.,.18,u)); a=mix(a,.4343,smoothstep(.18,.41,u)); a=mix(a,.4296,smoothstep(.41,.56,u)); a=mix(a,.4184,smoothstep(.56,1.,u));
        float w=sin(p.x*.0052+T*.9)*6.+sin(p.x*.013-T*1.3)*2.6, ly=yl+(a-.42)*1279.*gs, dd=p.y-ly-w, close=exp(-abs(dd)/240.); vec2 m=vec2(u*1920.,(p.y-w*close-yl)/gs+.42*1279.); float deep=clamp(dd/180.,0.,1.); m.x+=step(0.,dd)*sin(p.y*.022+T*1.1)*3.*deep;
        vec3 u3=texture(G,clamp(m/vec2(1920.,1279.),vec2(.002),vec2(.998))).rgb; float under=smoothstep(-1.,1.,dd), top=smoothstep(-74.*gs,-8.*gs,dd)*.92; u3=mix(u3,u3*vec3(.82,.92,1.02),under*.6);
        base=mix(base,vec4(u3,1.),max(under,top))*(1.-under*smoothstep(0.,R.y*.5,dd)); }
      o=base; }`;
    const sh = (k, s) => { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(q)); return q; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    un = Object.fromEntries(['R', 'C', 'D', 'T', 'S', 'HZ', 'BK', 'SK', 'PAN', 'SAIL', 'YL', 'DARK', 'Y', 'E', 'G'].map(n => [n, gl.getUniformLocation(pr, n)])); ['Y', 'E', 'G'].forEach((n, i) => gl.uniform1i(un[n], i));
  }
  function put(unit, img, pre, tile) {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, tile ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE);
  }
  // the photos are fetched only when the visitor gets close
  function load() {
    if (!gl || load.on) return; load.on = true; const s = document.createElement('script'); s.src = 'js/yacht-art.js?v=60';
    s.onload = async () => { const A = window.BELOW_YACHT, pic = async (q, n) => createImageBitmap(await (await fetch(q)).blob(), { premultiplyAlpha: n ? 'none' : 'premultiply', colorSpaceConversion: 'none' }), [y, e, f] = await Promise.all([A.yacht, A.sea, A.line].map(pic)), rest = () => new Promise(requestAnimationFrame); put(0, y, true); await rest(); put(1, e, false, true); await rest(); put(2, f, false); for (const i of cabin.querySelectorAll('img')) { i.loading = 'eager'; i.decode().catch(() => {}); } ready = true; delete window.BELOW_YACHT; }; document.head.append(s);
  }
  function size() {
    W = document.documentElement.clientWidth; H = stage.clientHeight || innerHeight; D = Math.min(devicePixelRatio || 1, 1.5); canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); gl && gl.viewport(0, 0, canvas.width, canvas.height);
    const phone = W < 760, from = phone ? 300 : 178; side = (H - from - (phone ? 124 : 72)) / WALL.h; if (!phone) side = Math.min(side, (W - 48) / WALL.w); side = Math.max(side, H, W / 1.5); swipe = side * WALL.w > W - 8; top = clamp(from - side * WALL.top, H - side, 0); stage.style.setProperty('--side', side + 'px'); inside = null;
  }
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!still) time += dt; const box = sec.getBoundingClientRect(); if (box.top < H * 3 && box.bottom > -H) load(); const on = box.top <= 1 && box.bottom > 0; stage.style.visibility = on ? 'visible' : 'hidden'; if (!on) { seen = false; window.ship.line = box.top > 1 ? -1 : H * 2; return; }
    const target = clamp(-box.top / H, 0, LENGTH + 1); if (still || !seen) { v = target; vv = 0; } else { const j = v - target, x = Math.exp(-8 * dt), p = (vv + 8 * j) * dt; vv = (vv - 8 * p) * x; v = target + (j + p) * x; } /* a soft spring: the camera picks up speed and slows down, a wheel click never shows */ seen = true; const t = v, phone = W < 760, yl = H * lerp(-.55, 1.24, ease(seg(t, 0, .95))), calm = yl >= H * 1.22; window.ship.line = yl;
    const come = ease(seg(t, .20, 1.50)), z = ease(seg(t, IN, SHELF - .08)), s0 = (phone ? W * 1.9 : Math.min(W * .8, H * 1.42)) / 1504, s1 = Math.max(W / DOOR.w, H / DOOR.h) * 1.1, S = mixLog(s0, s1, z), bob = (1 - z) * Math.sin(time * .7) * 3;
    const water = H * (phone ? .68 : .775), x0 = W + (DOOR.x - 10) * s0 + 90, cx = lerp(lerp(x0, W / 2, come), W / 2, z), cy = lerp(water - (LINE - DOOR.y) * s0 + bob, H / 2, z), gone = z >= 1; canvas.style.visibility = gone ? 'hidden' : '';
    stage.style.opacity = 1; stage.style.background = calm ? '' : 'none'; const show = calm || yl > cy + DOOR.h * S * .7;      // the gear room stays hidden until the water is below the door
    const fresh = gone !== inside; if (fresh) { inside = gone; if (!gone) room.scrollLeft = 0; room.classList.toggle('swipe', gone && swipe); }
    const k = gone ? 1 : Math.max(mixLog(DOOR.h * s0 * 1.05 / side, 1, z), Math.min(1, DOOR.h * S * 1.05 / side)), Y = lerp(cy, top + side / 2, z * z); room.style.visibility = show ? 'visible' : 'hidden';
    cabin.style.transform = gone && swipe ? `translate3d(0,${top}px,0)` : `translate3d(${(cx - side * .75 * k).toFixed(2)}px,${(Y - side * .5 * k).toFixed(2)}px,0) scale(${k.toFixed(5)})`; cabin.classList.toggle('ready', z > .94); if (fresh && gone && swipe) room.scrollLeft = (side * 1.5 - W) / 2;
    const labels = ease(seg(t, SHELF - .3, SHELF)); head.style.opacity = labels; head.style.transform = `translateY(${((1 - labels) * 24).toFixed(1)}px)`; head.style.pointerEvents = labels > .6 ? 'auto' : 'none'; stage.classList.toggle('shop', labels > .5);
    const w = ease(seg(t, .72, 1)) * (1 - ease(seg(t, IN + .02, IN + .34))); say.style.opacity = w; say.style.transform = `translateY(${((1 - ease(seg(t, .72, 1))) * 40).toFixed(1)}px)`;
    const nav = z > .62 ? 'dark' : 'light'; if (nav !== tint) { tint = nav; sec.dataset.nav = nav; document.querySelector('#nav').classList.toggle('in-room', nav === 'dark'); dispatchEvent(new Event('scroll')); }
    if (gone || !gl || !ready) return;
    const hz = cy + (FAR - DOOR.y) * S, bk = s0 * 1.04 * Math.pow(S / s0, .55);      // the horizon of the empty sea lies exactly behind the one in the yacht photo
    gl.uniform2f(un.R, W, H); gl.uniform2f(un.C, cx, cy); gl.uniform1f(un.D, D); gl.uniform1f(un.T, time); gl.uniform1f(un.S, S); gl.uniform1f(un.HZ, hz); gl.uniform1f(un.BK, bk); gl.uniform1f(un.SK, Math.max(bk, hz / 575, W / 1536));
    gl.uniform1f(un.PAN, come * W * .7 + time * 12 * (1 - z)); gl.uniform1f(un.SAIL, 1 - .5 * ease(seg(t, IN - .5, IN + .2))); gl.uniform1f(un.YL, yl); gl.uniform1f(un.DARK, .55 * (1 - ease(seg(z, .1, .7)))); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - H) < 120) return; lw = innerWidth; size(); });
  size(); requestAnimationFrame(frame); window.ship = { line: -1, IN, SHELF, LENGTH, at: q => { scrollTo({ top: sec.getBoundingClientRect().top + scrollY + q * H, behavior: 'instant' }); v = q; vv = 0; } };
})();
