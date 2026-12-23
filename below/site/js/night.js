/* The full moon scene, alive: the sea mirrors the moon, the three divers sweep their
   torches from side to side and kick, and moonlight plays over them.
   Everything is measured on the photo itself, which is 1345 x 896. */
(() => {
  const img = document.querySelector('.ev-bg'), sec = document.querySelector('#events'); if (!img || !sec) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'ev-bg ev-live'; c.setAttribute('aria-hidden', 'true'); img.after(c);
  const gl = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) { c.remove(); return; }
  const vs = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const fs = `#version 300 es
  precision highp float;uniform vec2 S,F,Z;uniform float T,D,MY,ML,AG;uniform sampler2D P;out vec4 o;
  const vec2 I=vec2(1345.,896.);
  // each diver: shoulder, torch, hip, middle of the legs, size
  const vec2 SH[3]=vec2[3](vec2(1047.,508.),vec2(1152.,426.),vec2(1251.,371.)), TO[3]=vec2[3](vec2(1023.,572.),vec2(1152.,470.),vec2(1243.,399.)),
             HI[3]=vec2[3](vec2(1098.,566.),vec2(1200.,462.),vec2(1281.,397.)), LE[3]=vec2[3](vec2(1190.,655.),vec2(1262.,508.),vec2(1318.,430.)),
             BE[3]=vec2[3](vec2(-.84,.54),vec2(-.80,.60),vec2(-.90,.44));
  const float SZ[3]=float[3](1.,.62,.42);
  float swing(int i){ float f=float(i); return .19*sin(T*.85+f*2.1)+.06*sin(T*1.9+f*4.); }
  float kick(int i){ float f=float(i); return .085*sin(T*1.7+f*1.7); }
  vec2 bob(int i){ float f=float(i); return vec2(sin(T*.5+f*2.)*5.,cos(T*.62+f*1.4)*6.)*SZ[i]; }
  mat2 rot(float a){ float k=cos(a),s=sin(a); return mat2(k,s,-s,k); }
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
  float line(float x){ float y=mix(302.,284.,smoothstep(0.,150.,x)); y=mix(y,320.,smoothstep(170.,520.,x)); y=mix(y,306.,smoothstep(540.,730.,x)); y=mix(y,322.,smoothstep(740.,960.,x)); return mix(y,299.,smoothstep(980.,1345.,x)); }
  // open sea: height of the swell at a point on the water, and the colour of the sky it mirrors
  float sea(vec2 w){ float h=noise(w*vec2(.24,.42)+vec2(T*.10,-T*.16))*2.6+noise(w*vec2(.55,.9)+vec2(T*.16,-T*.22))*1.25; w=mat2(.8,.6,-.6,.8)*w; h+=noise(w*1.5+vec2(-T*.3,T*.2))*.52; w=mat2(.8,.6,-.6,.8)*w; h+=noise(w*3.3+vec2(T*.5,T*.32))*.24; h+=noise(w*7.1-vec2(T*.7,-T*.5))*.13; h+=noise(w*13.+vec2(T*.9,T*.6))*.05; return h; }
  // the sky of the photo without its moon, taken from the quiet left side. MY: how far the moon still has to climb, ML: its light on the water, AG: the last of the sun
  vec3 bare(vec2 q){ float x=mod(q.x,640.); return texture(P,vec2(40.+(x<320.?x:640.-x),q.y)/I).rgb; }
  vec3 after(vec2 s){ return vec3(.40,.19,.10)*AG*exp(-max(236.-s.y,0.)/46.)*exp(-pow((s.x-330.)/620.,2.)); }
  vec3 heaven(vec2 s){ float up=clamp((236.-s.y)/236.,0.,1.); vec3 k=mix(vec3(.115,.215,.345),vec3(.026,.062,.125),smoothstep(0.,.62,up)); k=mix(k*.62,k,ML)+after(s)*.8; float m=length(s-vec2(978.,90.+MY)); k+=(vec3(.16,.21,.27)*exp(-m/95.)+vec3(1.12,1.13,1.04)*smoothstep(74.,30.,m))*mix(vec3(1.),vec3(1.,.70,.42)*.62,smoothstep(6.,190.,MY)); return k; }
  void main(){
    vec2 p=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y), q0=p/Z.x+F, q=q0;
    float ly=mix(line(q0.x),312.,clamp(D/90.,0.,1.))+D, wave=(1.+D/170.)*(sin(q0.x*.0105+T*.95)*4.6+sin(q0.x*.026-T*1.35)*2.1+sin(q0.x*.06+T*2.2)*.7);
    float below=smoothstep(-1.,1.,q0.y-(ly+wave)), near=exp(-abs(q0.y-ly)/70.)*exp(-D/60.);
    q.y-=wave*near;
    // the surface: long swells far away, quicker ones close to us
    float sky=236., depth=clamp((q0.y-sky)/(ly-sky),0.,1.), surf=step(sky,q0.y)*(1.-below);
    q.x+=below*sin(q0.y*.03+T*.9)*1.6; q.y+=below*sin(q0.x*.02-T*.7)*1.1;
    // divers: the whole body drifts, the arm swings from the shoulder, the legs beat from the hip
    for(int i=0;i<3;i++){ float s=SZ[i];
      vec2 m=mix(SH[i],LE[i],.45); float wb=smoothstep(230.*s,110.*s,length(q0-m)); q-=bob(i)*wb;
      vec2 a0=TO[i]+BE[i]*46.*s; float wa=smoothstep(150.*s,62.*s,length(q0-a0-bob(i)*.6)); q+=(rot(-swing(i))*(q-SH[i])-(q-SH[i]))*wa;
      float wl=smoothstep(185.*s,80.*s,length(q0-LE[i]-bob(i)*.6)); q+=(rot(-kick(i))*(q-HI[i])-(q-HI[i]))*wl; }
    if(q.y<0.) q.y*=-.18;
    vec3 col=texture(P,clamp(q/I,.001,.999)).rgb;
    // moonrise: the moon and its glow come up from behind the sea, warm at first, then white
    if(q0.y<sky+2.){ if(MY>.01){ vec2 b=vec2(q.x,clamp(q.y-MY,2.,232.)); vec3 glow=texture(P,clamp(b/I,.001,.999)).rgb-bare(b); col=max(bare(vec2(q.x,max(q.y,2.)))+glow*exp(min(q.y-MY,0.)/64.)*mix(vec3(1.),vec3(1.06,.74,.46),smoothstep(10.,215.,MY)),0.); } col+=after(q0); }
    // how much of this pixel is a diver: they are the dark shapes close to each body line
    float body=0.; for(int i=0;i<3;i++){ float s=SZ[i]; vec2 ax=normalize(LE[i]-SH[i]), d=q0-bob(i)-mix(SH[i],LE[i],.42); body=max(body,smoothstep(1.25,.75,length(vec2(dot(d,ax)/(150.*s),dot(d,vec2(-ax.y,ax.x))/(66.*s))))); } body*=1.-smoothstep(.085,.145,dot(col,vec3(.333)));
    // the surface itself: a flat sea in perspective, mirroring the sky and the moon, broken up by its own ripples
    float path=exp(-pow((q0.x-965.)/(60.+depth*95.),2.));
    if(surf>0.){ float dy=q0.y-sky+1.2, z=250./dy; vec2 w=vec2((q0.x-672.)*z*.0052*1.9,z*2.1); float e=.035+z*.012, h0=sea(w), far=exp(-z*.052);
      vec2 n=vec2(sea(w+vec2(e,0.))-h0,sea(w+vec2(0.,e))-h0)/e*mix(.16,1.,far);
      vec2 r=vec2(q0.x+n.x*(16.+dy*.34),sky-dy*.30-abs(n.y+.25)*(26.+dy*.34)); vec3 mir=heaven(r);
      // tiny facets that catch the moon straight on
      float spark=pow(noise(vec2(w.x*9.+T*1.6,w.y*14.-T*2.2)),7.)*smoothstep(.25,1.1,abs(n.y)+.35), lane=exp(-pow((q0.x-975.-n.x*26.)/(26.+dy*.62),2.)); mir+=vec3(1.,1.,.93)*lane*(spark*2.4+.34*smoothstep(.2,1.25,-n.y+.55)*(.45+.55*far))*ML*mix(vec3(1.),vec3(1.,.70,.42)*.7,smoothstep(6.,190.,MY));
      float fres=mix(.66,1.,exp(-dy/190.)); vec3 wet=mix(vec3(.008,.036,.074),mir,fres)+vec3(.026,.056,.082)*(n.y/(1.+abs(n.y)*1.4))*(.6+.4*far); wet=max(wet,vec3(.012,.040,.078));
      float lipMix=mix(smoothstep(1.,13.,ly+wave-q0.y),1.,clamp(D/60.,0.,1.)); col=mix(col,wet,surf*lipMix*smoothstep(0.,3.5,dy)); }
    // the bright lip where air meets water
    float lip=exp(-pow((q0.y-ly-wave)/1.7,2.)); col+=lip*vec3(.75,.9,.95)*(.05+.5*ML*path*exp(-D/300.)*(.4+.9*noise(vec2(q0.x*.09+T*1.8,T*.7)))+.16*pow(noise(vec2(q0.x*.05-T*.9,2.)),3.));
    // moonlight falling through the surface
    float fall=q0.y-ly; float sx=q0.x-fall*.14; float shaft=pow(noise(vec2(sx*.028+T*.13,T*.16)),2.)*.8+pow(noise(vec2(sx*.07-T*.17,3.+T*.1)),3.)*.6; col+=below*(1.-body*.8)*vec3(.065,.20,.245)*shaft*exp(-max(fall,0.)/210.)*exp(-pow((sx-1030.)/330.,2.));
    // and moving over the divers
    vec2 cw=q0*.052; cw+=vec2(sin(cw.y*1.7+T*.9),cos(cw.x*1.5-T*.7))*.55; float web=pow(1.-abs(sin(cw.x*1.1+cw.y*.4+T*.3)),2.6)*.6+pow(noise(cw*1.3+vec2(T*.5,-T*.35)),2.)*.9; col+=below*body*vec3(.10,.25,.30)*web*.42*(1.15-smoothstep(330.,720.,q0.y)*.6);
    // torches: a warm cone that follows the hand, with dust drifting through it
    for(int i=0;i<3;i++){ float s=SZ[i],a=swing(i); vec2 tip=SH[i]+bob(i)+rot(a)*(TO[i]-SH[i]), dir=rot(a*1.25)*BE[i], d=q0-tip; float al=dot(d,dir), ac=abs(dot(d,vec2(-dir.y,dir.x))), wide=5.*s+max(al,0.)*.27;
      float cone=smoothstep(wide*1.25,wide*.1,ac)*smoothstep(-3.*s,9.*s,al)*exp(-max(al,0.)/(128.*s)); float flick=.86+.14*sin(T*2.6+float(i)*2.); vec2 du=q0/(7.5*s)+vec2(T*.22,-T*.34), ci=floor(du), cf=fract(du)-.5; float hh=hash(ci+float(i)*17.); vec2 jit=vec2(hash(ci+3.1),hash(ci+7.7))-.5; float dust=.82+2.6*step(.72,hh)*smoothstep(.2,.02,length(cf-jit*.6))*(.4+.6*sin(T*1.7+hh*40.));
      float hide=i==0?1.:1.-body; col+=below*vec3(1.,.66,.34)*cone*.6*flick*dust*hide; col+=below*(vec3(1.,.86,.6)*exp(-dot(d,d)/(26.*s*s))*.95+vec3(1.,.6,.28)*exp(-dot(d,d)/(520.*s*s))*.22)*flick; }
    o=vec4(col,1.);
  }`;
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { c.remove(); return; } gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n), uS = u('S'), uF = u('F'), uZ = u('Z'), uT = u('T'), uD = u('D'), uMY = u('MY'), uML = u('ML'), uAG = u('AG'), lead = sec.querySelector('.ev-lead'), track = sec.querySelector('.ev-track'), pin = sec.querySelector('.ev-pin');
  let ready = false, time = 0, last = 0, k = 1, off = [0, 0], dpr = 1, rise = null, vr = 0, moon = 1, vm = 0; const cl = q => Math.min(1, Math.max(0, q)), es = q => q * q * (3 - 2 * q);
  function size() {       // same crop as the photo behind it: cover, held at 74% 30%
    const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; dpr = Math.min(devicePixelRatio || 1, 1.5); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); gl.viewport(0, 0, c.width, c.height);
    const s = Math.max(w / 1345, h / 896); k = s; off = [(1345 - w / s) * (w < 760 ? .82 : .74), (896 - h / s) * .3 - 74 / s]; /* 74 px lower, so the moon hangs clear of the navbar */ gl.uniform2f(uS, c.width, c.height); gl.uniform2f(uF, ...off); gl.uniform2f(uZ, s * dpr, 0);
  }
  function load() { if (load.done) return; load.done = true; const s = document.createElement('script'); s.src = 'js/night-art.js?v=40'; s.onload = async () => { const i = new Image(); i.src = window.BELOW_NIGHT; await i.decode(); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); size(); ready = true; c.classList.add('on'); setTimeout(() => { img.style.visibility = 'hidden'; }, 700); }; document.head.append(s); }
  addEventListener('resize', () => ready && size());
  (function frame(t) { requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; const r = c.getBoundingClientRect(), H = innerHeight; if (r.top > H * 2.5 || r.bottom < -H) { rise = null; return; }
    // it lies over the last of the map and comes up once that has gone dark
    { const g = Math.min(1, Math.max(0, (-track.getBoundingClientRect().top / H - .14) / .18)), k = g * g * (3 - 2 * g); pin.style.opacity = k; pin.style.pointerEvents = k > .5 ? '' : 'none'; }
    load(); if (!ready || r.top > H || r.bottom < 0) { rise = null; return; }
    time += dt;
    // in this order, however fast you scroll: it is dark, the moon climbs out of the sea, then the water comes up and we slip under
    const q = -track.getBoundingClientRect().top / H, toM = cl((q - .18) / .30);
    if (rise === null) { moon = toM; rise = cl((q - .42) / .36); vr = vm = 0; } else { const dx = dt * (1 + 4 * cl((q - .9) / .25)); /* whoever rushes past still sees it finished */
      { const g = moon - toM, x = Math.exp(-5 * dx), p = (vm + 5 * g) * dx; vm = (vm - 5 * p) * x; moon = toM + (g + p) * x; }
      const to = Math.min(cl((q - .42) / .36), cl((moon - .72) / .24)), g = rise - to, x = Math.exp(-6 * dx), p = (vr + 6 * g) * dx; vr = (vr - 6 * p) * x; rise = to + (g + p) * x; }
    const up = es(cl(moon)); gl.uniform1f(uMY, (1 - up) * 226); gl.uniform1f(uML, es(cl((up - .22) / .6))); gl.uniform1f(uAG, 1 - es(cl(moon * 1.5)));
    const dip = 1 - es(cl(rise)); gl.uniform1f(uD, dip * 620); const show = 1 - Math.min(1, Math.max(0, (dip - .02) / .3)); lead.style.opacity = show; lead.style.transform = `translateY(${((1 - show) * 40).toFixed(1)}px)`; lead.style.pointerEvents = show > .5 ? '' : 'none';
    gl.uniform1f(uT, time); gl.drawArrays(gl.TRIANGLES, 0, 3); })(0);
  window.nightScene = { time: v => { time = v; }, get at() { return [moon, rise]; }, snap: () => { rise = null; } };
})();
