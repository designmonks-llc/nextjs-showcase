/* The swimmer: cut-out pictures on a bending strip.
   A pose is a list of points from the hands to the fin tips, with the heading at each point.
   "swim" is the diver stretched out, "hold" is the same diver hanging upright with a hand on the rope. */
window.makeSwimmer = canvas => {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl || !window.BELOW_DIVER) return null;
  const N = 72, HIP = .45, LOOK = { swim: { src: window.BELOW_DIVER, half: 112 / 1333, h: 256 }, hold: { src: window.BELOW_HOLD, half: 205 / 1678, h: 512 }, torch: { src: window.BELOW_TORCH, half: 112 / 1333, h: 256 } };
  const vs = `attribute vec4 a;attribute float b;uniform vec2 R;varying vec2 p,t;varying float r;void main(){p=a.xy;t=a.zw;r=b;gl_Position=vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,0.,1.);}`;
  const fs = `precision highp float;varying vec2 p,t;varying float r;uniform sampler2D S;uniform vec3 C,L;uniform float T,A,O,G,B;
  void main(){
    vec4 c=mix(texture2D(S,t),texture2D(S,vec2(t.x,1.-t.y)),r); float back=mix(t.y,1.-t.y,r);
    float ly=L.x+L.y*p.x+L.z*(sin(p.x*.0052+T*.9)*5.+sin(p.x*.013-T*1.3)*2.4);
    float below=smoothstep(-1.,1.,p.y-ly);
    float web=pow(.5+.5*sin(p.x*.045+sin(p.y*.03+T*.9)*2.2+T*.7),5.)+pow(.5+.5*sin(p.y*.05-p.x*.02+T*1.1),6.)*.6;
    vec3 col=c.rgb*B;
    col+=c.a*vec3(.45,.85,.88)*web*G*below*(1.-smoothstep(.2,.75,back));
    col=mix(col,C*c.a+c.rgb*.25,A*below);
    float d=p.y-ly;col+=c.a*vec3(.75,.93,.93)*exp(-d*d/5.)*.55*step(.01,L.z);
    gl_FragColor=vec4(col,c.a)*O;
  }`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  const un = Object.fromEntries(['R', 'C', 'L', 'T', 'A', 'O', 'G', 'B'].map(n => [n, gl.getUniformLocation(pr, n)]));
  const data = new Float32Array((N + 1) * 10); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  [['a', 4, 0], ['b', 1, 16]].forEach(([n, k, o]) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 20, o); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let W = 1, H = 1, clean = true;
  for (const l of Object.values(LOOK)) { if (!l.src) continue; const img = new Image(); img.src = l.src; img.decode().then(() => {      // power-of-two copy, so it stays clean when it gets small
    const c = document.createElement('canvas'); c.width = 2048; c.height = l.h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, 2048, l.h);
    l.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }); }
  const size = (w, h) => { W = w; H = h; const d = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); gl.viewport(0, 0, canvas.width, canvas.height); };
  const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const wave = (s, kick, phase) => kick * (.1 + .9 * Math.pow(s, 1.5)) * Math.sin(phase - s * 4.4);

  // floating, then ducking under: the hands turn down first and the hips, legs and fins follow. turn runs 0 to 1
  function duck({ x, y, len, turn, kick, phase }) {
    const SPREAD = .62, A = Array.from({ length: N + 1 }, (_, i) => Math.PI - smooth((turn * (1 + SPREAD) - i / N) / SPREAD) * Math.PI / 2 + wave(i / N, kick, phase)), P = []; return { P: lay(x, y, A, len, Math.round(HIP * N), P), A, roll: null, len };
  }
  // lay the body out from one fixed point, following the heading at every joint
  // squeeze (optional) says how much of each joint's length is left: used to fold the arms in
  function lay(x, y, A, len, at = 0, P = [], squeeze = null) {
    const step = len / N; let ds = step; P[at] = [x, y]; for (let i = at; i > 0; i--) { const a = (A[i] + A[i - 1]) / 2; if (squeeze) ds = step * squeeze[i - 1]; P[i - 1] = [P[i][0] + Math.cos(a) * ds, P[i][1] + Math.sin(a) * ds]; }
    for (let i = at; i < N; i++) { const a = (A[i] + A[i + 1]) / 2; if (squeeze) ds = step * squeeze[i]; P[i + 1] = [P[i][0] - Math.cos(a) * ds, P[i][1] - Math.sin(a) * ds]; } return P;
  }
  /* items: { look, P, A, roll (0 back on the left when heading down, 1 mirrored), len, line [y, slope, waves], tint, murk, glow, light, alpha } */
  function draw(items, time) {
    items = items.filter(o => o.alpha > .004 && LOOK[o.look].tex); if (!items.length && clean) return; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); clean = !items.length;
    for (const o of items) { const l = LOOK[o.look], hw = o.len * l.half; gl.bindTexture(gl.TEXTURE_2D, l.tex);
      for (let i = 0; i <= N; i++) { const a = o.A[i], bx = -Math.sin(a) * hw, by = Math.cos(a) * hw, k = i * 10, s = i / N, r = o.roll ? o.roll[i] : 0, [x, y] = o.P[i]; data[k] = x + bx; data[k + 1] = y + by; data[k + 2] = s; data[k + 3] = 0; data[k + 4] = r; data[k + 5] = x - bx; data[k + 6] = y - by; data[k + 7] = s; data[k + 8] = 1; data[k + 9] = r; }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); gl.uniform2f(un.R, W, H); gl.uniform3fv(un.C, o.tint); gl.uniform3fv(un.L, o.line); gl.uniform1f(un.T, time); gl.uniform1f(un.A, o.murk); gl.uniform1f(un.O, o.alpha); gl.uniform1f(un.G, o.glow); gl.uniform1f(un.B, o.light || 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2); }
  }
  return { N, duck, lay, wave, draw, size };
};
